import { Link } from "wouter";
import Navbar from "@/components/Navbar";

const instruments = ["Gitar", "Bass", "Drum", "Piano", "Vokal", "Biola", "Saxophone", "Flute", "Ukulele", "DJ"];
const genres = ["Jazz", "Blues", "Rock", "Pop", "Folk", "R&B", "Metal", "Klasik", "Dangdut", "Keroncong"];

const stats = [
  { label: "Musisi Aktif", value: "2,400+" },
  { label: "Aktivitas Dibagikan", value: "18K+" },
  { label: "Kota", value: "34+" },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-[#0F0F0F] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, #FF6B35 0%, transparent 50%), radial-gradient(circle at 80% 20%, #FF6B35 0%, transparent 40%)`
          }}
        />
        <div className="max-w-6xl mx-auto px-6 py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 text-orange-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              Komunitas Musisi Indonesia
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-6">
              Tunjukkan<br />
              <span className="text-primary">Skillmu.</span><br />
              Temukan Musisi.
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-xl leading-relaxed mb-10">
              NgamenHub adalah tempat para musisi Indonesia share perjalanan musik mereka — latihan, penampilan, dan milestone. Seperti Strava, tapi untuk musisi.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/daftar" className="bg-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-orange-600 transition-all hover:scale-105 inline-block">
                Gabung Gratis
              </Link>
              <Link href="/explore" className="bg-white/10 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all border border-white/10 inline-block">
                Lihat Musisi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl md:text-4xl font-black text-primary">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Platform untuk Musisi Serius</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Bukan sekadar profil — tapi jejak perjalanan musikmu yang nyata</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                  </svg>
                ),
                title: "Feed Aktivitas",
                desc: "Share setiap sesi latihan, performance, atau pencapaian musikmu. Ikuti musisi lain dan lihat progress mereka.",
              },
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                ),
                title: "Badge Terverifikasi",
                desc: "Upload video penampilan + link sosmed untuk mendapat badge verified. Bukti nyata kemampuanmu.",
              },
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                ),
                title: "Explore Musisi",
                desc: "Temukan musisi berdasarkan instrumen dan genre. Bangun koneksi dengan komunitas yang tepat.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-gray-50 rounded-2xl p-8 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-primary mb-5">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instruments */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-black mb-2 text-center">Semua Instrumen, Semua Genre</h2>
          <p className="text-gray-500 text-center mb-10">Dari gitar folk hingga DJ elektronik</p>
          <div className="flex flex-wrap gap-3 justify-center mb-6">
            {instruments.map((i) => (
              <span key={i} className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium hover:border-primary hover:text-primary transition-colors cursor-pointer">
                {i}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {genres.map((g) => (
              <span key={g} className="bg-orange-50 text-primary px-4 py-2 rounded-full text-sm font-medium">
                {g}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Verifikasi flow */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">Proses Verifikasi</div>
              <h2 className="text-4xl font-black mb-6">Bukan Siapa Saja Bisa Dapat Badge</h2>
              <div className="space-y-5">
                {[
                  { step: "01", title: "Daftar & Isi Profil", desc: "Isi instrumen, genre, kota, dan link sosmed kamu" },
                  { step: "02", title: "Upload Video Penampilan", desc: "Submit link YouTube video permainan kamu yang asli — yang match dengan sosmed kamu" },
                  { step: "03", title: "Review oleh Tim", desc: "Tim NgamenHub review video + cek konsistensi dengan akun sosmedmu" },
                  { step: "04", title: "Dapat Badge ✓", desc: "Profil kamu tampil dengan badge terverifikasi dan lebih dipercaya komunitas" },
                ].map((s) => (
                  <div key={s.step} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {s.step}
                    </div>
                    <div>
                      <div className="font-bold">{s.title}</div>
                      <div className="text-gray-500 text-sm mt-0.5">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#0F0F0F] rounded-3xl p-8 text-white">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center font-black text-lg">A</div>
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    Andi Pratama
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF6B35" className="shrink-0">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-gray-400 text-sm">Gitar • Jazz • Jakarta</div>
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 mb-4 border border-white/10">
                <div className="text-xs text-gray-400 mb-1">Aktivitas terbaru</div>
                <div className="font-medium">Latihan scales 2 jam — akhirnya Lydian mode mulai terasa natural! 🎸</div>
                <div className="text-xs text-gray-500 mt-2">2 jam lalu • 14 suka</div>
              </div>
              <div className="flex gap-3 text-center">
                <div className="flex-1 bg-white/5 rounded-xl p-3">
                  <div className="font-black text-xl text-primary">248</div>
                  <div className="text-xs text-gray-400">Followers</div>
                </div>
                <div className="flex-1 bg-white/5 rounded-xl p-3">
                  <div className="font-black text-xl">67</div>
                  <div className="text-xs text-gray-400">Post</div>
                </div>
                <div className="flex-1 bg-white/5 rounded-xl p-3">
                  <div className="font-black text-xl">12</div>
                  <div className="text-xs text-gray-400">Instrumen</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Siap Tunjukkan Skillmu?</h2>
          <p className="text-orange-100 text-lg mb-8">Gratis selamanya. Mulai hari ini.</p>
          <Link href="/daftar" className="bg-white text-primary px-10 py-4 rounded-full font-black text-lg hover:bg-orange-50 transition-all inline-block hover:scale-105">
            Daftar Sekarang
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <span className="font-black text-sm">NgamenHub</span>
          </div>
          <p className="text-gray-400 text-sm">© 2024 NgamenHub · Komunitas Musisi Indonesia</p>
        </div>
      </footer>
    </div>
  );
}
