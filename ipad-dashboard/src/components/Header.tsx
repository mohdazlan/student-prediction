"use client";

import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header style={{ backgroundColor: "#007A3D" }} className="text-white shadow-md">
      {/* Top bar */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo placeholder */}
        <div
          className="flex-shrink-0 flex items-center justify-center rounded font-bold text-center leading-tight px-2 py-2"
          style={{
            backgroundColor: "#003F87",
            width: 56,
            height: 56,
            fontSize: 10,
          }}
        >
          <span>POLITEKNIK</span>
        </div>

        {/* Title block */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium opacity-80 uppercase tracking-wide">
            Politeknik Malaysia
          </p>
          <h1 className="text-sm font-bold leading-tight truncate">
            Diploma Teknologi Maklumat (Aplikasi Perisian)
          </h1>
          <p className="text-xs opacity-80 truncate">
            Trek: SAD &nbsp;·&nbsp;{" "}
            <span className="hidden sm:inline">PA: </span>Hj. Mohd Azlan bin Ab. Aziz
          </p>
        </div>

        {/* System label — only on md+ */}
        <div className="hidden md:block text-right flex-shrink-0">
          <p className="text-xs opacity-70">Sistem Pemantauan</p>
          <p className="text-sm font-semibold">iPAD Dashboard</p>
        </div>

        {/* Hamburger button — only on mobile */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="sm:hidden flex-shrink-0 p-2 rounded hover:bg-white/10 transition-colors"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            /* X icon */
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            /* Hamburger icon */
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Desktop navigation bar */}
      <nav style={{ backgroundColor: "#005c2e" }} className="hidden sm:block border-t border-white/20">
        <div className="max-w-screen-xl mx-auto px-4 flex gap-1">
          <NavLink href="/" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
          <NavLink href="/students" onClick={() => setMenuOpen(false)}>Pelajar</NavLink>
          <NavLink href="/students/new" onClick={() => setMenuOpen(false)}>Tambah Pelajar</NavLink>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav style={{ backgroundColor: "#005c2e" }} className="sm:hidden border-t border-white/20">
          <div className="flex flex-col px-2 py-2">
            <NavLink href="/" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
            <NavLink href="/students" onClick={() => setMenuOpen(false)}>Pelajar</NavLink>
            <NavLink href="/students/new" onClick={() => setMenuOpen(false)}>Tambah Pelajar</NavLink>
          </div>
        </nav>
      )}
    </header>
  );
}

function NavLink({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="px-4 py-2 text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors rounded"
    >
      {children}
    </Link>
  );
}
