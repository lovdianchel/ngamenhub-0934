import { useState, useEffect } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import { apiGet, apiPost } from "@/lib/api";
import { authClient } from "@/lib/auth";

const instrumenList = ["Gitar", "Bass", "Drum", "Piano", "Vokal", "Biola", "Saxophone", "Ukulele", "DJ"];
const genreList = ["Jazz", "Blues", "Rock", "Pop", "Indie", "Folk", "R&B", "Klasik", "Dangdut"];

export default function Explore() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<any>(null);
  const [filterInstrumen, setFilterInstrumen] = useState("");
  const [filterGenre, setFilterGenre] = useState("");
  const [followState, setFollowState] = useState<Record<string, boolean>>({});

  useEffect(() => {
    authClient.getSession().then(s => {
      if (s?.data?.user) apiGet("/api/me").then(setMe).catch(() => {});
    });
    loadUsers();
  }, [filterInstrumen, filterGenre]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterInstrumen) params.set("instrumen", filterInstrumen);
      if (filterGenre) params.set("genre", filterGenre);
      const data = await apiGet(`/api/explore?${params.toString()}`);
      setUsers(data);
    } catch { }
    setLoading(false);
  };

  const handleFollow = async (userId: string) => {
    try {
      const res = await apiPost(`/api/users/${userId}/follow`, {});
      const data = await res.json();
      setFollowState(prev => ({ ...prev, [userId]: data.following }));
      setUsers(prev => prev.map(u => u.id === userId
        ? { ...u, followersCount: data.following ? u.followersCount + 1 : u.followersCount - 1 }
        : u
      ));
    } catch { }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">Explore Musisi</h1>
          <p className="text-gray-500">Temukan musisi berdasarkan instrumen dan genre</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Instrumen</div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setFilterInstrumen("")}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterInstrumen === "" ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                  Semua
                </button>
                {instrumenList.map(i => (
                  <button key={i} onClick={() => setFilterInstrumen(filterInstrumen === i ? "" : i)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterInstrumen === i ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                    {i}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Genre</div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setFilterGenre("")}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterGenre === "" ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                  Semua
                </button>
                {genreList.map(g => (
                  <button key={g} onClick={() => setFilterGenre(filterGenre === g ? "" : g)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterGenre === g ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                    <div className="h-2 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-2 bg-gray-100 rounded w-full mb-2" />
                <div className="h-2 bg-gray-100 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🎵</div>
            <div className="font-bold text-lg mb-1">Belum ada musisi</div>
            <p className="text-gray-500 text-sm">Coba filter lain atau undang temanmu bergabung</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {users.map(user => (
              <UserCard key={user.id} user={user} me={me}
                following={followState[user.id]}
                onFollow={handleFollow}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function UserCard({ user, me, following, onFollow }: { user: any; me: any; following?: boolean; onFollow: (id: string) => void }) {
  const isFollowing = following !== undefined ? following : false;
  const isMe = me?.id === user.id;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <Link href={`/profil/${user.username}`} className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full overflow-hidden border-2 shrink-0 ${user.verifikasiStatus === "approved" ? "border-primary" : "border-gray-200"}`}>
            {user.image ? (
              <img src={user.image} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-orange-50 flex items-center justify-center text-primary font-black text-lg">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <div className="font-bold text-sm flex items-center gap-1">
              {user.name}
              {user.verifikasiStatus === "approved" && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#FF6B35">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            <div className="text-xs text-gray-400">@{user.username}</div>
          </div>
        </Link>

        {me && !isMe && (
          <button onClick={() => onFollow(user.id)}
            className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-all ${isFollowing
              ? "bg-gray-50 text-gray-600 border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200"
              : "bg-primary text-white border-primary hover:bg-orange-600"
              }`}>
            {isFollowing ? "Mengikuti" : "Ikuti"}
          </button>
        )}
      </div>

      {user.bio && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2 leading-relaxed">{user.bio}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        {user.instrumen?.split(",").slice(0, 3).map((i: string) => (
          <span key={i} className="bg-orange-50 text-primary text-xs px-2 py-0.5 rounded-full font-medium">{i.trim()}</span>
        ))}
        {user.genre?.split(",").slice(0, 2).map((g: string) => (
          <span key={g} className="bg-gray-50 text-gray-500 text-xs px-2 py-0.5 rounded-full">{g.trim()}</span>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-50">
        <span>{user.followersCount} followers</span>
        <span>{user.postCount} post</span>
        {user.kota && <span>📍 {user.kota}</span>}
      </div>
    </div>
  );
}
