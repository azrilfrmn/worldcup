"use client";
import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { TableSkeleton } from "@/components/Skeleton";

const FLAG_MAP: Record<string, string> = {
  "Mexico": "mx", "Saudi Arabia": "sa", "South Korea": "kr", "Czechia": "cz",
  "Korea Republic": "kr", "South Africa": "za",
  "Canada": "ca", "Bosnia and Herzegovina": "ba", "Morocco": "ma", "Argentina": "ar",
  "United States": "us", "USA": "us", "Paraguay": "py", "Colombia": "co", "New Zealand": "nz",
  "Japan": "jp", "Germany": "de", "Spain": "es", "Brazil": "br",
  "England": "gb-eng", "France": "fr", "Portugal": "pt", "Netherlands": "nl",
  "Belgium": "be", "Italy": "it", "Uruguay": "uy", "Croatia": "hr",
  "Australia": "au", "Senegal": "sn", "Ecuador": "ec", "IR Iran": "ir",
  "Türkiye": "tr", "Curaçao": "cw", "Côte d'Ivoire": "ci", "Cabo Verde": "cv",
  "Congo DR": "cd", "Haiti": "ht", "Scotland": "gb-sct", "Iraq": "iq",
  "Sweden": "se", "Tunisia": "tn", "Egypt": "eg", "Algeria": "dz",
  "Austria": "at", "Jordan": "jo", "Panama": "pa", "Ghana": "gh",
  "Uzbekistan": "uz", "Norway": "no", "Qatar": "qa", "Switzerland": "ch",
};

function Flag({ team }: { team: string }) {
  const code = FLAG_MAP[team] || "";
  if (!code) return null;
  return <span className={`fi fi-${code} mr-2`} style={{ fontSize: "1.1em" }} />;
}

type TeamStanding = {
  team: string;
  gp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  group: string;
  eliminated?: boolean;
  qualified?: boolean;
};

export default function StandingsPage() {
  const [groups, setGroups] = useState<Record<string, TeamStanding[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/standings")
      .then((r) => r.json())
      .then((d) => {
        setGroups(d.groups || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const sortedGroups = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div>
      <section className="wc-panel mb-5 rounded-[1.75rem] p-5 animate-rise sm:p-6">
        <div className="relative z-10">
          <div className="text-[10px] font-black uppercase tracking-[0.28em] text-sky-300">12 Groups • 48 Nations</div>
          <h1
className="wc-display mt-1 flex items-center gap-2 text-2xl sm:text-3xl md:text-4xl font-black uppercase"
          >
            <Trophy className="text-yellow-300" /> Group Standings
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Top 2 plus 8 best third-place teams punch their ticket to the Round of 32.
          </p>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 stagger-list">
          {Array.from({ length: 6 }).map((_, i) => <TableSkeleton key={i} rows={4} />)}
        </div>
      ) : sortedGroups.length === 0 ? (
        <div className="text-center py-20 text-neutral-400">
          No finished matches yet
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {sortedGroups.map(([group, teams]) => (
            <div
              key={group}
              className="wc-card overflow-hidden rounded-2xl card-hover"
            >
              <div className="wc-card-header px-4 py-3">
                <h2 className="wc-display text-xl font-black uppercase gradient-text">{group}</h2>
              </div>
              <div className="overflow-x-auto scroll-fade-right scrollable">
                <table className="w-full min-w-[520px] text-xs sm:text-sm">
                  <thead>
                    <tr className="text-xs text-neutral-500 border-b border-neutral-800">
                      <th className="text-left py-2 px-3 font-medium">#</th>
                      <th className="text-left py-2 px-3 font-medium">Team</th>
                      <th className="text-center py-2 px-2 font-medium">M</th>
                      <th className="text-center py-2 px-2 font-medium">M</th>
                      <th className="text-center py-2 px-2 font-medium">S</th>
                      <th className="text-center py-2 px-2 font-medium">K</th>
                      <th className="text-center py-2 px-2 font-medium">GM</th>
                      <th className="text-center py-2 px-2 font-medium">GK</th>
                      <th className="text-center py-2 px-2 font-medium">SG</th>
                      <th className="text-center py-2 px-2 font-bold">P</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((t, idx) => {
                      const isGuaranteedQualified = t.qualified;
                      const isEliminated = t.eliminated;
                      const isThird = idx === 2 && !isGuaranteedQualified && !isEliminated;
                      return (
                        <tr
                          key={t.team}
                          className={`border-b border-neutral-800/50 transition-colors hover:bg-neutral-800/30 ${
                            isEliminated
                              ? "border-l-2 border-l-red-500 opacity-70"
                              : isGuaranteedQualified
                              ? "border-l-2 border-l-emerald-500"
                              : isThird
                              ? "border-l-2 border-l-yellow-500"
                              : ""
                          }`}
                        >
                          <td className={`py-2.5 px-3 ${isEliminated ? "text-red-400" : isGuaranteedQualified ? "text-emerald-400" : "text-neutral-500"}`}>{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center">
                              <Flag team={t.team} />
                              <span className={`font-medium truncate ${isEliminated ? "text-red-400" : isGuaranteedQualified ? "text-emerald-400" : ""}`}>{t.team}</span>
                            </div>
                          </td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.gp}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.w}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.d}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.l}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.gf}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>{t.ga}</td>
                          <td className={`py-2.5 px-2 text-center ${isEliminated ? "text-red-400/70" : isGuaranteedQualified ? "text-emerald-400/70" : "text-neutral-400"}`}>
                            {t.gd > 0 ? "+" : ""}{t.gd}
                          </td>
                          <td className={`py-2.5 px-2 text-center font-bold ${isEliminated ? "text-red-400" : isGuaranteedQualified ? "text-emerald-400" : "text-emerald-400"}`}>
                            {t.pts}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-neutral-500 sm:mt-6 sm:gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border-l-2 border-l-emerald-500 bg-neutral-800 rounded-sm" />
          <span>✅ Pasti Lolos</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border-l-2 border-l-yellow-500 bg-neutral-800 rounded-sm" />
          <span>⏳ 3rd place (pending)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border-l-2 border-l-red-500 bg-neutral-800 rounded-sm" />
          <span>❌ Pasti Gugur</span>
        </div>
      </div>
    </div>
  );
}
