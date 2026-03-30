import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { apiGet, apiPost } from "@/lib/api";
import { authClient } from "@/lib/auth";

const TIPE_OPTIONS = [
  { value: "aktivitas", label: "🎸 Latihan", desc: "Sesi latihan hari ini" },
  { value: "performance", label: "🎤 Performance", desc: "Penampilan atau gig" },
  { value: "milestone", label: "🏆 Milestone", desc: "Pencapaian spesial" },
];

function timeAgo(date: Date | string) {
  const d = new Date(date);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

function getYoutubeId(url: string) {
  const match = url?.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function Feed() {
  const [, navigate] = useLocation();
  const [me, setMe] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [postText, setPostText] = useState("");
  const [postTipe, setPostTipe] = useState("aktivitas");
  const [postMedia, setPostMedia] = useState("");
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    authClient.getSession().then((s) => {
      if (!s?.data?.user) navigate("/masuk");
    });
    apiGet("/api/me").then(setMe).catch(() => {});
    loadFeed();
  }, []);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/feed");
      setPosts(data);
    } catch { }
    setLoading(false);
  };

  const handlePost = async () => {
    if (!postText.trim()) return;
    setPosting(true);
    try {
      const res = await apiPost("/api/posts", { konten: postText, tipe: postTipe, mediaUrl: postMedia || null });
      if (res.ok) {
        setPostText("");
        setPostMedia("");
        setShowMediaInput(false);
        await loadFeed();
      }
    } catch { }
    setPosting(false);
  };

  const handleLike = async (postId: string) => {
    try {
      const res = await apiPost(`/api/posts/${postId}/like`, {});
      const data = await res.json();
      setPosts(prev => prev.map(p => p.id === postId
        ? { ...p, liked: data.liked, likeCount: data.liked ? p.likeCount + 1 : p.likeCount - 1 }
        : p
      ));
    } catch { }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main feed */}
        <div className="lg:col-span-2 space-y-5">
          {/* Compose */}
          {me && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full shrink-0 border-2 overflow-hidden ${me.verifikasiStatus === "approved" ? "border-primary" : "border-gray-200"}`}>
                  {me.image ? (
                    <img src={me.image} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-orange-50 flex items-center justify-center text-primary font-bold">
                      {me.name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}
                </div>
                <textarea
                  value={postText}
                  onChange={e => setPostText(e.target.value)}
                  placeholder="Bagikan aktivitas musikmu hari ini..."
                  rows={2}
                  className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all border border-transparent focus:border-primary/20"
                />
              </div>

              {/* Tipe selector */}
              <div className="flex gap-2 mb-3 flex-wrap">
                {TIPE_OPTIONS.map(t => (
                  <button key={t.value} onClick={() => setPostTipe(t.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${postTipe === t.value ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/40"}`}>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Media toggle */}
              {showMediaInput && (
                <input
                  value={postMedia}
                  onChange={e => setPostMedia(e.target.value)}
                  type="url"
                  placeholder="Link YouTube (opsional)"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              )}

              <div className="flex items-center justify-between">
                <button onClick={() => setShowMediaInput(!showMediaInput)}
                  className="text-xs text-gray-400 hover:text-primary transition-colors flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  {showMediaInput ? "Sembunyikan" : "Tambah video"}
                </button>
                <button onClick={handlePost} disabled={posting || !postText.trim()}
                  className="bg-primary text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-orange-600 transition-colors disabled:opacity-40">
                  {posting ? "Posting..." : "Post"}
                </button>
              </div>
            </div>
          )}

          {/* Status verifikasi */}
          {me && me.verifikasiStatus === "pending" && me.verifikasiVideoUrl && (
            <div className="bg-orange-50 border border-orange-100 rounded-2xl px-5 py-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <div className="text-sm font-semibold text-orange-800">Verifikasi sedang diproses</div>
                <div className="text-xs text-orange-600">Tim kami sedang mereview video kamu. Biasanya 1–2 hari kerja.</div>
              </div>
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                      <div className="h-2 bg-gray-100 rounded w-1/4" />
                    </div>
                  </div>
                  <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="text-4xl mb-3">🎵</div>
              <div className="font-bold text-lg mb-1">Feed kamu masih kosong</div>
              <p className="text-gray-500 text-sm mb-4">Ikuti musisi lain untuk lihat aktivitas mereka di sini</p>
              <Link href="/explore" className="bg-primary text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-orange-600 transition-colors inline-block">
                Cari Musisi
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map(post => (
                <PostCard key={post.id} post={post} onLike={handleLike} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Profile card */}
          {me && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <Link href={me.username ? `/profil/${me.username}` : "#"} className="block">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-full overflow-hidden border-2 ${me.verifikasiStatus === "approved" ? "border-primary" : "border-gray-200"}`}>
                    {me.image ? (
                      <img src={me.image} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-orange-50 flex items-center justify-center text-primary font-black text-lg">
                        {me.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      {me.name}
                      {me.verifikasiStatus === "approved" && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF6B35">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">@{me.username ?? "—"}</div>
                  </div>
                </div>
                <div className="flex justify-between text-center">
                  {[
                    { label: "Followers", val: me.followersCount ?? 0 },
                    { label: "Following", val: me.followingCount ?? 0 },
                    { label: "Post", val: me.postCount ?? 0 },
                  ].map(s => (
                    <div key={s.label}>
                      <div className="font-black text-lg">{s.val}</div>
                      <div className="text-xs text-gray-400">{s.label}</div>
                    </div>
                  ))}
                </div>
              </Link>
            </div>
          )}

          {/* Explore CTA */}
          <div className="bg-[#0F0F0F] rounded-2xl p-5 text-white">
            <div className="font-bold mb-1">Temukan Musisi Baru</div>
            <p className="text-gray-400 text-xs mb-4">Explore komunitas berdasarkan instrumen & genre</p>
            <Link href="/explore" className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-orange-600 transition-colors inline-block">
              Explore →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, onLike }: { post: any; onLike: (id: string) => void }) {
  const tipeColors: Record<string, string> = {
    aktivitas: "bg-blue-50 text-blue-600",
    performance: "bg-purple-50 text-purple-600",
    milestone: "bg-yellow-50 text-yellow-600",
  };
  const tipeLabels: Record<string, string> = {
    aktivitas: "🎸 Latihan",
    performance: "🎤 Performance",
    milestone: "🏆 Milestone",
  };

  const ytId = post.mediaUrl ? (post.mediaUrl.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/) ?? [])[1] : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-start gap-3 mb-3">
        <Link href={`/profil/${post.userUsername}`}>
          <div className={`w-10 h-10 rounded-full shrink-0 overflow-hidden border-2 ${post.userVerifikasi === "approved" ? "border-primary" : "border-gray-200"}`}>
            {post.userImage ? (
              <img src={post.userImage} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-orange-50 flex items-center justify-center text-primary font-bold">
                {post.userName?.charAt(0)?.toUpperCase()}
              </div>
            )}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link href={`/profil/${post.userUsername}`} className="font-bold text-sm hover:text-primary transition-colors">
              {post.userName}
            </Link>
            {post.userVerifikasi === "approved" && (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#FF6B35">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {post.userInstrumen && (
              <span className="text-xs text-gray-400">· {post.userInstrumen?.split(",")[0]}</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tipeColors[post.tipe] ?? "bg-gray-50 text-gray-500"}`}>
              {tipeLabels[post.tipe] ?? post.tipe}
            </span>
            <span className="text-xs text-gray-400">{timeAgo(post.createdAt)}</span>
          </div>
        </div>
      </div>

      <p className="text-sm leading-relaxed mb-3">{post.konten}</p>

      {ytId && (
        <div className="rounded-xl overflow-hidden mb-3 border border-gray-100">
          <img src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`} alt="Video"
            className="w-full object-cover aspect-video" />
        </div>
      )}

      <div className="flex items-center gap-4 pt-2 border-t border-gray-50">
        <button onClick={() => onLike(post.id)}
          className={`flex items-center gap-1.5 text-sm transition-colors ${post.liked ? "text-primary font-semibold" : "text-gray-400 hover:text-primary"}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={post.liked ? "#FF6B35" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          {post.likeCount}
        </button>
      </div>
    </div>
  );
}
