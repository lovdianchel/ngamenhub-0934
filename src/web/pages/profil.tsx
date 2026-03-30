import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import Navbar from "@/components/Navbar";
import { apiGet, apiPost } from "@/lib/api";
import { authClient } from "@/lib/auth";

function timeAgo(date: Date | string) {
  const d = new Date(date);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

export default function Profil() {
  const [, params] = useRoute("/profil/:username");
  const username = params?.username;

  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    authClient.getSession().then(s => {
      if (s?.data?.user) apiGet("/api/me").then(setMe).catch(() => {});
    });
    Promise.all([
      apiGet(`/api/users/${username}`),
      apiGet(`/api/users/${username}/posts`),
    ]).then(([p, ps]) => {
      setProfile(p);
      setPosts(ps);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    if (profile && me && profile.id !== me.id) {
      apiGet(`/api/users/${profile.id}/following`).then(d => setFollowing(d.following)).catch(() => {});
    }
  }, [profile, me]);

  const handleFollow = async () => {
    if (!profile) return;
    try {
      const res = await apiPost(`/api/users/${profile.id}/follow`, {});
      const data = await res.json();
      setFollowing(data.following);
      setProfile((p: any) => ({
        ...p,
        followersCount: data.following ? p.followersCount + 1 : p.followersCount - 1,
      }));
    } catch { }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-10 animate-pulse">
        <div className="bg-white rounded-2xl p-8 mb-6">
          <div className="flex gap-5">
            <div className="w-20 h-20 rounded-full bg-gray-100 shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-5 bg-gray-100 rounded w-1/3" />
              <div className="h-3 bg-gray-100 rounded w-1/4" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="text-4xl mb-3">🎵</div>
        <h1 className="text-2xl font-black mb-2">Profil tidak ditemukan</h1>
        <Link href="/explore" className="text-primary hover:underline text-sm">Kembali ke Explore</Link>
      </div>
    </div>
  );

  const isMe = me?.id === profile.id;
  const sosmedLinks = [
    profile.linkInstagram && { icon: "IG", label: "Instagram", href: `https://instagram.com/${profile.linkInstagram}` },
    profile.linkTiktok && { icon: "TT", label: "TikTok", href: `https://tiktok.com/@${profile.linkTiktok}` },
    profile.linkYoutube && { icon: "YT", label: "YouTube", href: profile.linkYoutube },
    profile.linkSoundcloud && { icon: "SC", label: "SoundCloud", href: profile.linkSoundcloud },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-6">
          <div className="flex flex-col sm:flex-row gap-5">
            {/* Avatar */}
            <div className={`w-20 h-20 rounded-full shrink-0 overflow-hidden border-4 ${profile.verifikasiStatus === "approved" ? "border-primary" : "border-gray-200"}`}>
              {profile.image ? (
                <img src={profile.image} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-orange-50 flex items-center justify-center text-primary font-black text-3xl">
                  {profile.name?.charAt(0)?.toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
                <div>
                  <h1 className="text-2xl font-black flex items-center gap-2">
                    {profile.name}
                    {profile.verifikasiStatus === "approved" && (
                      <span className="inline-flex items-center gap-1 bg-orange-50 text-primary text-xs font-bold px-2.5 py-1 rounded-full border border-orange-100">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#FF6B35">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Terverifikasi
                      </span>
                    )}
                    {profile.verifikasiStatus === "pending" && (
                      <span className="inline-flex items-center gap-1 bg-yellow-50 text-yellow-600 text-xs font-bold px-2.5 py-1 rounded-full border border-yellow-100">
                        ⏳ Menunggu Verifikasi
                      </span>
                    )}
                  </h1>
                  <div className="text-gray-400 text-sm">@{profile.username}</div>
                  {profile.kota && <div className="text-gray-400 text-xs mt-0.5">📍 {profile.kota}</div>}
                </div>
                {me && !isMe && (
                  <button onClick={handleFollow}
                    className={`text-sm font-bold px-5 py-2 rounded-full border transition-all ${following
                      ? "bg-gray-50 text-gray-600 border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200"
                      : "bg-primary text-white border-primary hover:bg-orange-600"
                      }`}>
                    {following ? "Mengikuti" : "Ikuti"}
                  </button>
                )}
              </div>

              {profile.bio && <p className="text-gray-600 text-sm leading-relaxed mt-3 mb-3">{profile.bio}</p>}

              {/* Instrumen & genre */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {profile.instrumen?.split(",").map((i: string) => (
                  <span key={i} className="bg-orange-50 text-primary text-xs px-2.5 py-1 rounded-full font-medium">{i.trim()}</span>
                ))}
                {profile.genre?.split(",").map((g: string) => (
                  <span key={g} className="bg-gray-50 text-gray-500 text-xs px-2.5 py-1 rounded-full">{g.trim()}</span>
                ))}
              </div>

              {/* Stats */}
              <div className="flex gap-6">
                {[
                  { label: "Followers", val: profile.followersCount ?? 0 },
                  { label: "Following", val: profile.followingCount ?? 0 },
                  { label: "Post", val: profile.postCount ?? 0 },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className="font-black text-xl">{s.val}</div>
                    <div className="text-xs text-gray-400">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sosmed links */}
          {sosmedLinks.length > 0 && (
            <div className="flex gap-2 mt-5 pt-5 border-t border-gray-50 flex-wrap">
              {sosmedLinks.map((link: any) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-gray-50 hover:bg-orange-50 text-gray-600 hover:text-primary border border-gray-100 px-3 py-1.5 rounded-full text-xs font-semibold transition-all">
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Posts */}
        <div>
          <h2 className="text-xl font-black mb-4">Aktivitas</h2>
          {posts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
              <div className="text-3xl mb-2">🎵</div>
              <p className="text-gray-500 text-sm">Belum ada aktivitas</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map(post => {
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
                const ytId = post.mediaUrl?.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1];
                return (
                  <div key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${tipeColors[post.tipe] ?? "bg-gray-50 text-gray-500"}`}>
                        {tipeLabels[post.tipe] ?? post.tipe}
                      </span>
                      <span className="text-xs text-gray-400">{timeAgo(post.createdAt)}</span>
                    </div>
                    <p className="text-sm leading-relaxed mb-3">{post.konten}</p>
                    {ytId && (
                      <div className="rounded-xl overflow-hidden border border-gray-100">
                        <img src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`} className="w-full object-cover aspect-video" />
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 pt-3 border-t border-gray-50 text-xs text-gray-400">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      {post.likeCount} suka
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
