import { Link, useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

export default function Navbar() {
  const [session, setSession] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [location] = useLocation();

  useEffect(() => {
    authClient.getSession().then((s) => {
      setSession(s?.data);
    });
  }, [location]);

  useEffect(() => {
    if (session?.user) {
      apiGet("/api/me").then(setMe).catch(() => {});
    }
  }, [session]);

  const isActive = (path: string) => location === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <span className="font-black text-lg tracking-tight">NgamenHub</span>
        </Link>

        {/* Nav links */}
        {session?.user && (
          <div className="hidden md:flex items-center gap-1">
            <NavLink href="/feed" active={isActive("/feed")}>Feed</NavLink>
            <NavLink href="/explore" active={isActive("/explore")}>Explore</NavLink>
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-3">
          {session?.user ? (
            <div className="flex items-center gap-3">
              {me?.username && (
                <Link href={`/profil/${me.username}`}>
                  <div className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-8 h-8 rounded-full overflow-hidden border-2 ${me.verifikasiStatus === "approved" ? "border-primary" : "border-gray-200"}`}>
                      {me.image ? (
                        <img src={me.image} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-orange-100 flex items-center justify-center text-primary font-bold text-sm">
                          {me.name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-medium hidden sm:block">{me.name?.split(" ")[0]}</span>
                  </div>
                </Link>
              )}
              <button
                onClick={async () => {
                  await authClient.signOut();
                  window.location.href = "/";
                }}
                className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
              >
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/masuk" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 transition-colors">
                Masuk
              </Link>
              <Link href="/daftar" className="text-sm font-semibold bg-primary text-white px-4 py-2 rounded-full hover:bg-orange-600 transition-colors">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${active ? "bg-orange-50 text-primary" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}>
      {children}
    </Link>
  );
}
