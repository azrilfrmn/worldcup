import type { Metadata } from "next";
import { Barlow_Condensed, Barlow } from "next/font/google";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";
import Navbar from "@/components/Navbar";

const barlow = Barlow({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-sans" });
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "FIFA World Cup 2026 Dashboard",
  description: "Live scores, standings, brackets & stats for FIFA World Cup 2026. 48 teams, 12 groups, 104 matches across 16 host cities in USA, Mexico, and Canada.",
  keywords: ["FIFA", "World Cup", "2026", "football", "soccer", "live scores", "standings", "bracket"],
  authors: [{ name: "mykisah.id" }],
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "FIFA World Cup 2026 Dashboard",
    description: "Live scores, standings, brackets & stats for FIFA World Cup 2026. 48 teams, 12 groups, 104 matches.",
    url: "https://wc.mykisah.id",
    siteName: "WC 2026 Dashboard",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FIFA World Cup 2026 Dashboard",
    description: "Live scores, standings, brackets & stats for FIFA World Cup 2026.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${barlow.variable} ${display.variable} ${barlow.className} bg-[#0a0e1a] text-white`}>
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="relative z-10 flex-1 px-3 py-4 sm:px-4 sm:py-6 md:py-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
          <footer className="relative z-10 mt-auto border-t border-white/10 bg-[#0a0e1a]/80 px-3 py-4 text-center text-xs text-slate-400 backdrop-blur sm:px-4 sm:py-6 sm:text-sm">
            <p className="font-bold text-white">
              FIFA World Cup 26™
              <span className="mx-2 text-slate-500">|</span>
              <span className="fi fi-us"></span> USA
              <span className="mx-1 text-slate-600">/</span>
              <span className="fi fi-mx"></span> Mexico
              <span className="mx-1 text-slate-600">/</span>
              <span className="fi fi-ca"></span> Canada
            </p>
            <p className="mt-1 text-slate-500">104 matches &bull; 48 teams &bull; Real-time fixture dashboard</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
