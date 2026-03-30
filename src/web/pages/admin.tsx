import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { apiGet, apiPost } from "@/lib/api";
import { authClient } from "@/lib/auth";

export default function Admin() {
  const [, navigate] = useLocation();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    authClient.getSession().then(s => {
      if (!s?.data?.user) { navigate("/masuk"); return; }
      loadPending();
    });
  }, []);

  const loadPending = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/admin/verifikasi");
      setUsers(data);
    } catch {
      navigate("/feed");
    }
    setLoading(false);
  };

  const handleDecision = async (userId: string, status: string, catatan = "") => {
    setActionLoading(userId + status);
    try {
      await apiPost(`/api/admin/verifikasi/${userId}`, { status, catatan });
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch { }
    setActionLoading(null);
  };

  function getYtId(url: string) {
    return url?.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1];
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black">Panel Verifikasi</h1>
            <p className="text-gray-500 text-sm mt-1">{users.length} menunggu review</p>
          </div>
          <div className="bg-primary text-white text-sm font-bold px-4 py-2 rounded-full">Admin</div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse h-48" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-4xl mb-3">✅</div>
            <div className="font-bold text-xl">Semua sudah diproses!</div>
            <p className="text-gray-500 text-sm mt-1">Tidak ada pengajuan verifikasi yang pending</p>
          </div>
        ) : (
          <div className="space-y-5">
            {users.map(user => {
              const ytId = getYtId(user.verifikasiVideoUrl);
              return (
                <div key={user.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* User info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-primary font-black text-lg border-2 border-gray-200">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold">{user.name}</div>
                          <div className="text-xs text-gray-400">@{user.username} · {user.email}</div>
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex gap-2 flex-wrap">
                          {user.instrumen?.split(",").map((i: string) => (
                            <span key={i} className="bg-orange-50 text-primary text-xs px-2 py-0.5 rounded-full font-medium">{i.trim()}</span>
                          ))}
                        </div>
                        {user.kota && <div className="text-gray-500 text-xs">📍 {user.kota}</div>}

                        <div className="space-y-1 mt-3">
                          {user.linkInstagram && (
                            <a href={`https://instagram.com/${user.linkInstagram}`} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                              📸 instagram.com/{user.linkInstagram}
                            </a>
                          )}
                          {user.linkTiktok && (
                            <a href={`https://tiktok.com/@${user.linkTiktok}`} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                              🎵 tiktok.com/@{user.linkTiktok}
                            </a>
                          )}
                          {user.linkYoutube && (
                            <a href={user.linkYoutube} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                              ▶️ {user.linkYoutube}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Video preview */}
                    {ytId && (
                      <div className="md:w-64">
                        <a href={user.verifikasiVideoUrl} target="_blank" rel="noopener noreferrer">
                          <div className="rounded-xl overflow-hidden border border-gray-100 relative group">
                            <img src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`} className="w-full object-cover aspect-video" />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="#0F0F0F">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </a>
                        <p className="text-xs text-gray-400 mt-1 text-center">Klik untuk tonton</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 mt-5 pt-4 border-t border-gray-50">
                    <button
                      onClick={() => handleDecision(user.id, "approved")}
                      disabled={!!actionLoading}
                      className="flex-1 bg-green-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-green-600 transition-colors disabled:opacity-50">
                      {actionLoading === user.id + "approved" ? "Menyetujui..." : "✓ Setujui"}
                    </button>
                    <button
                      onClick={() => handleDecision(user.id, "rejected", "Video tidak memenuhi syarat")}
                      disabled={!!actionLoading}
                      className="flex-1 bg-red-50 text-red-600 border border-red-100 py-2.5 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors disabled:opacity-50">
                      {actionLoading === user.id + "rejected" ? "Menolak..." : "✕ Tolak"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
