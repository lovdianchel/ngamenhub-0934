import { Hono } from "hono";
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { eq, desc, and, ne } from "drizzle-orm";
import { createAuth } from "./auth";
import * as schema from "./database/schema";
import { nanoid } from "nanoid";

type Bindings = { DB: D1Database };
type Variables = { user: typeof schema.user.$inferSelect | null };

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use("*", cors({ origin: "*", credentials: true }));

// Helper: get db
const getDb = (d1: D1Database) => drizzle(d1, { schema });

// Helper: get session user
async function getSessionUser(c: any) {
  const baseURL = new URL(c.req.url);
  const auth = createAuth(`${baseURL.protocol}//${baseURL.host}`, c.env.DB);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  return session?.user ?? null;
}

// --- Better Auth routes ---
app.all("/api/auth/*", async (c) => {
  const baseURL = new URL(c.req.url);
  const auth = createAuth(`${baseURL.protocol}//${baseURL.host}`, c.env.DB);
  return auth.handler(c.req.raw);
});

// --- Register extra profile data after signup ---
app.post("/api/profile/setup", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const body = await c.req.json();
  const {
    username, bio, instrumen, genre, kota,
    linkInstagram, linkTiktok, linkYoutube, linkSoundcloud,
    verifikasiVideoUrl,
  } = body;

  // Check username unique
  if (username) {
    const existing = await db.select().from(schema.user).where(eq(schema.user.username, username)).get();
    if (existing && existing.id !== sessionUser.id) {
      return c.json({ error: "Username sudah dipakai" }, 400);
    }
  }

  await db.update(schema.user).set({
    username, bio, instrumen, genre, kota,
    linkInstagram, linkTiktok, linkYoutube, linkSoundcloud,
    verifikasiVideoUrl,
    verifikasiStatus: "pending",
    updatedAt: new Date(),
  }).where(eq(schema.user.id, sessionUser.id));

  return c.json({ ok: true });
});

// --- Get current user profile ---
app.get("/api/me", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const profile = await db.select().from(schema.user).where(eq(schema.user.id, sessionUser.id)).get();
  return c.json(profile);
});

// --- Get user by username ---
app.get("/api/users/:username", async (c) => {
  const db = getDb(c.env.DB);
  const profile = await db.select().from(schema.user).where(eq(schema.user.username, c.req.param("username"))).get();
  if (!profile) return c.json({ error: "Tidak ditemukan" }, 404);
  const { password: _, ...safe } = profile as any;
  return c.json(safe);
});

// --- Explore: list musisi ---
app.get("/api/explore", async (c) => {
  const db = getDb(c.env.DB);
  const sessionUser = await getSessionUser(c);
  const instrumen = c.req.query("instrumen");
  const genre = c.req.query("genre");

  let query = db.select({
    id: schema.user.id,
    name: schema.user.name,
    username: schema.user.username,
    bio: schema.user.bio,
    instrumen: schema.user.instrumen,
    genre: schema.user.genre,
    kota: schema.user.kota,
    image: schema.user.image,
    verifikasiStatus: schema.user.verifikasiStatus,
    followersCount: schema.user.followersCount,
    postCount: schema.user.postCount,
  }).from(schema.user).where(ne(schema.user.id, sessionUser?.id ?? "")).orderBy(desc(schema.user.followersCount)).limit(30);

  const users = await query;
  const filtered = users.filter(u => {
    if (instrumen && !u.instrumen?.toLowerCase().includes(instrumen.toLowerCase())) return false;
    if (genre && !u.genre?.toLowerCase().includes(genre.toLowerCase())) return false;
    return true;
  });
  return c.json(filtered);
});

// --- Feed ---
app.get("/api/feed", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);

  // Get following ids
  const followings = await db.select({ followingId: schema.follow.followingId })
    .from(schema.follow)
    .where(eq(schema.follow.followerId, sessionUser.id));

  const followingIds = followings.map(f => f.followingId);
  followingIds.push(sessionUser.id); // include own posts

  // Get posts
  const posts = await db.select({
    id: schema.post.id,
    konten: schema.post.konten,
    tipe: schema.post.tipe,
    mediaUrl: schema.post.mediaUrl,
    likeCount: schema.post.likeCount,
    komentarCount: schema.post.komentarCount,
    createdAt: schema.post.createdAt,
    userId: schema.post.userId,
    userName: schema.user.name,
    userUsername: schema.user.username,
    userImage: schema.user.image,
    userInstrumen: schema.user.instrumen,
    userVerifikasi: schema.user.verifikasiStatus,
  })
    .from(schema.post)
    .innerJoin(schema.user, eq(schema.post.userId, schema.user.id))
    .orderBy(desc(schema.post.createdAt))
    .limit(50);

  // Check if user liked each post
  const likedPosts = await db.select({ postId: schema.like.postId })
    .from(schema.like)
    .where(eq(schema.like.userId, sessionUser.id));
  const likedSet = new Set(likedPosts.map(l => l.postId));

  return c.json(posts.map(p => ({ ...p, liked: likedSet.has(p.id) })));
});

// --- Create post ---
app.post("/api/posts", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const body = await c.req.json();
  const { konten, tipe, mediaUrl } = body;

  if (!konten?.trim()) return c.json({ error: "Konten tidak boleh kosong" }, 400);

  const id = nanoid();
  await db.insert(schema.post).values({
    id,
    userId: sessionUser.id,
    konten: konten.trim(),
    tipe: tipe ?? "aktivitas",
    mediaUrl: mediaUrl ?? null,
    createdAt: new Date(),
  });

  await db.update(schema.user).set({
    postCount: (await db.select({ postCount: schema.user.postCount }).from(schema.user).where(eq(schema.user.id, sessionUser.id)).get())!.postCount + 1,
    updatedAt: new Date(),
  }).where(eq(schema.user.id, sessionUser.id));

  return c.json({ ok: true, id });
});

// --- Like post ---
app.post("/api/posts/:id/like", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const postId = c.req.param("id");

  const existing = await db.select().from(schema.like)
    .where(and(eq(schema.like.userId, sessionUser.id), eq(schema.like.postId, postId))).get();

  if (existing) {
    await db.delete(schema.like).where(eq(schema.like.id, existing.id));
    await db.update(schema.post).set({ likeCount: Math.max(0, (await db.select({ likeCount: schema.post.likeCount }).from(schema.post).where(eq(schema.post.id, postId)).get())!.likeCount - 1) }).where(eq(schema.post.id, postId));
    return c.json({ liked: false });
  } else {
    await db.insert(schema.like).values({ id: nanoid(), userId: sessionUser.id, postId, createdAt: new Date() });
    await db.update(schema.post).set({ likeCount: (await db.select({ likeCount: schema.post.likeCount }).from(schema.post).where(eq(schema.post.id, postId)).get())!.likeCount + 1 }).where(eq(schema.post.id, postId));
    return c.json({ liked: true });
  }
});

// --- Follow user ---
app.post("/api/users/:id/follow", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const targetId = c.req.param("id");
  if (targetId === sessionUser.id) return c.json({ error: "Tidak bisa follow diri sendiri" }, 400);

  const existing = await db.select().from(schema.follow)
    .where(and(eq(schema.follow.followerId, sessionUser.id), eq(schema.follow.followingId, targetId))).get();

  if (existing) {
    await db.delete(schema.follow).where(eq(schema.follow.id, existing.id));
    await db.update(schema.user).set({ followingCount: Math.max(0, sessionUser.followingCount - 1), updatedAt: new Date() }).where(eq(schema.user.id, sessionUser.id));
    await db.update(schema.user).set({ followersCount: Math.max(0, (await db.select({ followersCount: schema.user.followersCount }).from(schema.user).where(eq(schema.user.id, targetId)).get())!.followersCount - 1), updatedAt: new Date() }).where(eq(schema.user.id, targetId));
    return c.json({ following: false });
  } else {
    await db.insert(schema.follow).values({ id: nanoid(), followerId: sessionUser.id, followingId: targetId, createdAt: new Date() });
    await db.update(schema.user).set({ followingCount: sessionUser.followingCount + 1, updatedAt: new Date() }).where(eq(schema.user.id, sessionUser.id));
    const target = await db.select({ followersCount: schema.user.followersCount }).from(schema.user).where(eq(schema.user.id, targetId)).get();
    await db.update(schema.user).set({ followersCount: target!.followersCount + 1, updatedAt: new Date() }).where(eq(schema.user.id, targetId));
    return c.json({ following: true });
  }
});

// --- Check if following ---
app.get("/api/users/:id/following", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) return c.json({ following: false });

  const db = getDb(c.env.DB);
  const targetId = c.req.param("id");
  const existing = await db.select().from(schema.follow)
    .where(and(eq(schema.follow.followerId, sessionUser.id), eq(schema.follow.followingId, targetId))).get();

  return c.json({ following: !!existing });
});

// --- Admin: get pending verifikasi ---
app.get("/api/admin/verifikasi", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser || sessionUser.email !== "admin@ngamenhub.id") {
    return c.json({ error: "Forbidden" }, 403);
  }

  const db = getDb(c.env.DB);
  const pending = await db.select().from(schema.user).where(eq(schema.user.verifikasiStatus, "pending"));
  return c.json(pending);
});

// --- Admin: approve/reject ---
app.post("/api/admin/verifikasi/:id", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser || sessionUser.email !== "admin@ngamenhub.id") {
    return c.json({ error: "Forbidden" }, 403);
  }

  const db = getDb(c.env.DB);
  const { status, catatan } = await c.req.json();
  await db.update(schema.user).set({
    verifikasiStatus: status,
    verifikasiCatatan: catatan ?? null,
    updatedAt: new Date(),
  }).where(eq(schema.user.id, c.req.param("id")));

  return c.json({ ok: true });
});

// --- User's own posts ---
app.get("/api/users/:username/posts", async (c) => {
  const db = getDb(c.env.DB);
  const profile = await db.select().from(schema.user).where(eq(schema.user.username, c.req.param("username"))).get();
  if (!profile) return c.json([]);

  const posts = await db.select().from(schema.post)
    .where(eq(schema.post.userId, profile.id))
    .orderBy(desc(schema.post.createdAt))
    .limit(20);

  return c.json(posts);
});

export default app;
