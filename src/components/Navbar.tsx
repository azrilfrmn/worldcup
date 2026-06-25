"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Calendar, Globe, Trophy, BarChart3, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/matches", label: "Fixtures", icon: Calendar },
  { href: "/standings", label: "Groups", icon: Globe },
  { href: "/bracket", label: "Road to Final", icon: Trophy },
  { href: "/stats", label: "Stats", icon: BarChart3 },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="wc-nav sticky top-0 z-50" role="navigation" aria-label="Main navigation">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex h-14 items-center justify-between gap-2 sm:h-16">
          <Link href="/" onClick={() => setMobileOpen(false)} className="flex min-w-0 items-center gap-2">
            <span className="wc-mark flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black">26</span>
            <span className="wc-display min-w-0 truncate text-lg font-black uppercase leading-none text-white sm:text-2xl">
              World Cup <span className="gradient-text">26</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                    isActive ? "wc-nav-link-active" : "wc-nav-link"
                  }`}
                >
                  <Icon size={16} strokeWidth={2.5} />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 active:bg-white/15 md:hidden"
          >
            {mobileOpen ? <X size={22} strokeWidth={2.5} /> : <Menu size={22} strokeWidth={2.5} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 top-14 z-40 bg-black/45 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="mx-3 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#0f1424]/98 p-2 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="grid gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors ${
                      isActive ? "wc-nav-link-active bg-white/[0.06]" : "text-slate-300 active:bg-white/[0.08]"
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                      <Icon size={17} strokeWidth={2.5} />
                    </span>
                    <span className="min-w-0 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
