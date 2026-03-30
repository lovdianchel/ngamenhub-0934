import { useState } from "react";
import { Link, useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { apiPost } from "@/lib/api";

const STEP_LABELS = ["Akun", "Profil Musisi", "Verifikasi Skill"];

const instrumenOptions = ["Gitar", "Bass", "Drum", "Piano", "Keyboard", "Vokal", "Biola", "Saxophone", "Flute", "Ukulele", "Harmonika", "DJ", "Mandolin", "Oud", "Lainnya"];
const genreOptions = ["Jazz", "Blues", "Rock", "Pop", "Indie", "Folk", "R&B", "Soul", "Metal", "Punk", "Klasik", "Dangdut", "Keroncong", "Hip-hop", "Elektronik", "Fusion", "Lainnya"];

function getYoutubeVideoId(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function Daftar() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Step 2
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [instrumen, setInstrumen] = useState<string[]>([]);
  const [genre, setGenre] = useState<string[]>([]);
  const [kota, setKota] = useState("");

  // Step 3
  const [linkInstagram, setLinkInstagram] = useState("");
  const [linkTiktok, setLinkTiktok] = useState("");
  const [linkYoutube, setLinkYoutube] = useState("");
  const [verifikasiVideoUrl, setVerifikasiVideoUrl] = useState("");

  const toggleArr = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    if (arr.includes(val)) setArr(arr.filter((x) => x !== val));
    else setArr([...arr, val]);
  };

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authClient.signUp.email({ name: nama, email, password });
      if (res.error) {
        setError(res.error.message ?? "Pendaftaran gagal");
      } else {
        setStep(1);
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) { setError("Username wajib diisi"); return; }
    if (instrumen.length === 0) { setError("Pilih minimal 1 instrumen"); return; }
    setError("");
    setStep(2);
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    const sosmedCount = [linkInstagram, linkTiktok, linkYoutube].filter(Boolean).length;
    if (sosmedCount === 0) {
      setError("Wajib isi minimal 1 link sosmed (Instagram, TikTok, atau YouTube Channel)");
      return;
    }
    if (!verifikasiVideoUrl.trim()) {
      setError("Wajib isi link video YouTube penampilan kamu");
      return;
    }
    const ytId = getYoutubeVideoId(verifikasiVideoUrl);
    if (!ytId) {
      setError("Link YouTube tidak valid. Gunakan format: https://youtube.com/watch?v=...");
      return;
    }

    setLoading(true);
    try {
      const res = await apiPost("/api/profile/setup", {
        username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""),
        bio: bio.trim(),
        instrumen: instrumen.join(", "),
        genre: genre.join(", "),
        kota: kota.trim(),
        linkInstagram: linkInstagram.trim() || null,
        linkTiktok: linkTiktok.trim() || null,
        linkYoutube: linkYoutube.trim() || null,
        verifikasiVideoUrl: verifikasiVideoUrl.trim(),
      });
      if (res.ok) {
        navigate("/feed");
      } else {
        const data = await res.json();
        setError(data.error ?? "Terjadi kesalahan");
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const ytPreviewId = getYoutubeVideoId(verifikasiVideoUrl);

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-2/5 bg-[#0F0F0F] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: `radial-gradient(circle at 70% 30%, #FF6B35 0%, transparent 50%)` }}
        />
        <Link href="/" className="flex items-center gap-2 relative">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <span className="font-black text-lg text-white">NgamenHub</span>
        </Link>

        {/* Steps */}
        <div className="relative space-y-6">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className={`flex items-center gap-4 transition-all ${i === step ? "opacity-100" : i < step ? "opacity-60" : "opacity-30"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${i <= step ? "bg-primary text-white" : "bg-white/10 text-gray-400"}`}>
                {i < step ? "✓" : i + 1}
              </div>
              <div>
                <div className={`font-semibold text-sm ${i === step ? "text-white" : "text-gray-400"}`}>{label}</div>
                {i === step && (
                  <div className="text-xs text-gray-500 mt-0.5">
                    {i === 0 && "Buat akun kamu"}
                    {i === 1 && "Ceritakan tentang kamu sebagai musisi"}
                    {i === 2 && "Verifikasi skill untuk dapat badge"}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-gray-600 text-sm relative">Sudah punya akun? <Link href="/masuk" className="text-primary hover:underline">Masuk di sini</Link></p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                </svg>
              </div>
              <span className="font-black text-lg">NgamenHub</span>
            </Link>
            <span className="text-sm text-gray-400">Langkah {step + 1} dari 3</span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-8">
            <div className="bg-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </div>

          {/* Step 1: Akun */}
          {step === 0 && (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <h1 className="text-3xl font-black mb-1">Buat Akun</h1>
                <p className="text-gray-500 text-sm">Mulai perjalanan musikmu di NgamenHub</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Nama Lengkap</label>
                <input value={nama} onChange={e => setNama(e.target.value)} type="text" placeholder="Nama kamu" required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Email</label>
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="kamu@email.com" required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Password</label>
                <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Min. 8 karakter" required minLength={8}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">{error}</div>}
              <button type="submit" disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors disabled:opacity-50">
                {loading ? "Membuat akun..." : "Lanjut →"}
              </button>
            </form>
          )}

          {/* Step 2: Profil */}
          {step === 1 && (
            <form onSubmit={handleStep2} className="space-y-5">
              <div>
                <h1 className="text-3xl font-black mb-1">Profil Musisi</h1>
                <p className="text-gray-500 text-sm">Ceritakan tentang dirimu sebagai musisi</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Username</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
                  <input value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                    type="text" placeholder="username_kamu" required
                    className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Bio <span className="text-gray-400 font-normal">(opsional)</span></label>
                <textarea value={bio} onChange={e => setBio(e.target.value)} rows={2} placeholder="Ceritakan sedikit tentang musikmu..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Instrumen <span className="text-red-400">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {instrumenOptions.map(i => (
                    <button key={i} type="button" onClick={() => toggleArr(instrumen, setInstrumen, i)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${instrumen.includes(i) ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Genre <span className="text-gray-400 font-normal">(opsional)</span></label>
                <div className="flex flex-wrap gap-2">
                  {genreOptions.map(g => (
                    <button key={g} type="button" onClick={() => toggleArr(genre, setGenre, g)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${genre.includes(g) ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Kota <span className="text-gray-400 font-normal">(opsional)</span></label>
                <input value={kota} onChange={e => setKota(e.target.value)} type="text" placeholder="Jakarta, Bandung, ..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">{error}</div>}
              <button type="submit" className="w-full bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors">
                Lanjut →
              </button>
            </form>
          )}

          {/* Step 3: Verifikasi */}
          {step === 2 && (
            <form onSubmit={handleStep3} className="space-y-5">
              <div>
                <h1 className="text-3xl font-black mb-1">Verifikasi Skill</h1>
                <p className="text-gray-500 text-sm">Submit bukti untuk mendapatkan badge terverifikasi</p>
              </div>

              {/* Info box */}
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
                <div className="flex gap-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <div className="text-xs text-orange-700 leading-relaxed">
                    <strong>Mengapa verifikasi?</strong> Kami cek link sosmedmu dengan video YouTube-mu untuk memastikan ini benar-benar kamu yang bermain. Pastikan akun sosmedmu mencantumkan link atau konten yang konsisten.
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                  Link Instagram <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs">instagram.com/</span>
                  <input value={linkInstagram} onChange={e => setLinkInstagram(e.target.value)} type="text" placeholder="username_kamu"
                    className="w-full border border-gray-200 rounded-xl pl-[110px] pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                  Link TikTok <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs">tiktok.com/@</span>
                  <input value={linkTiktok} onChange={e => setLinkTiktok(e.target.value)} type="text" placeholder="username_kamu"
                    className="w-full border border-gray-200 rounded-xl pl-[100px] pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                  Link YouTube Channel <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <input value={linkYoutube} onChange={e => setLinkYoutube(e.target.value)} type="url" placeholder="https://youtube.com/@channelmu"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                  Video Penampilan (YouTube) <span className="text-red-400">*</span>
                </label>
                <input value={verifikasiVideoUrl} onChange={e => setVerifikasiVideoUrl(e.target.value)} type="url"
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
                <p className="text-xs text-gray-400 mt-1">Video dirimu sendiri bermain — bukan cover orang lain yang diupload ulang</p>

                {ytPreviewId && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-gray-100">
                    <img src={`https://img.youtube.com/vi/${ytPreviewId}/hqdefault.jpg`} alt="Video preview"
                      className="w-full object-cover aspect-video" />
                    <div className="px-3 py-2 bg-gray-50 flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF6B35"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" /></svg>
                      <span className="text-xs text-gray-600">Video terdeteksi</span>
                    </div>
                  </div>
                )}
              </div>

              {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">{error}</div>}

              <button type="submit" disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-orange-600 transition-colors disabled:opacity-50">
                {loading ? "Menyimpan..." : "Selesai & Masuk ke Feed →"}
              </button>

              <p className="text-xs text-gray-400 text-center">
                Bisa dilewati nanti — akun tetap aktif, tapi belum mendapat badge verifikasi
              </p>
              <button type="button" onClick={() => navigate("/feed")} className="w-full text-gray-400 text-sm hover:text-gray-600 transition-colors">
                Lewati untuk sekarang
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
