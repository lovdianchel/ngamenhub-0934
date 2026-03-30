import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// --- Auth tables (Better Auth compatible) ---
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  // NgamenHub profile fields
  username: text("username").unique(),
  bio: text("bio"),
  instrumen: text("instrumen"), // e.g. "Gitar, Vokal"
  genre: text("genre"),         // e.g. "Jazz, Blues"
  kota: text("kota"),
  // Sosmed links (used for verifikasi)
  linkInstagram: text("link_instagram"),
  linkTiktok: text("link_tiktok"),
  linkYoutube: text("link_youtube"),
  linkSoundcloud: text("link_soundcloud"),
  // Verifikasi
  verifikasiStatus: text("verifikasi_status").notNull().default("pending"), // pending | approved | rejected
  verifikasiVideoUrl: text("verifikasi_video_url"),
  verifikasiCatatan: text("verifikasi_catatan"), // admin notes
  // Stats (denormalized for speed)
  followersCount: integer("followers_count").notNull().default(0),
  followingCount: integer("following_count").notNull().default(0),
  postCount: integer("post_count").notNull().default(0),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// --- Posts / Aktivitas ---
export const post = sqliteTable("post", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  konten: text("konten").notNull(),
  tipe: text("tipe").notNull().default("aktivitas"), // aktivitas | performance | milestone
  mediaUrl: text("media_url"), // optional youtube embed
  likeCount: integer("like_count").notNull().default(0),
  komentarCount: integer("komentar_count").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// --- Likes ---
export const like = sqliteTable("like", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  postId: text("post_id").notNull().references(() => post.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// --- Follows ---
export const follow = sqliteTable("follow", {
  id: text("id").primaryKey(),
  followerId: text("follower_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  followingId: text("following_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
