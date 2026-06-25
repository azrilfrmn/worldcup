"use client";

import { useState, useEffect } from "react";
import { MatchSkeleton } from "@/components/Skeleton";

interface APITeam {
  id?: number;
  name: string;
  shortName?: string;
  tla: string;
  flag?: string;
  crest: string;
}

interface MatchEvent {
  id: string;
  type: "goal" | "red_card";
  minute: string;
  player: string;
  teamId?: number;
  teamName: string;
  teamTla: string;
  label: string;
}

interface APIMatch {
  id: number;
  homeTeam: APITeam;
  awayTeam: APITeam;
  score: {
    fullTime: { home: number | null; away: number | null };
  };
  utcDate: string;
  status: string;
  statusText?: string;
  clock?: string;
  stage: string;
  group: string | null;
  matchday: number;
  goals?: MatchEvent[];
  redCards?: MatchEvent[];
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<APIMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const loadMatches = () => {
      fetch("/api/matches", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          setMatches(d.matches || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };

    loadMatches();
    const interval = window.setInterval(loadMatches, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const filtered = matches
    .filter((m) => {
      if (filter === "live") return ["LIVE", "IN_PLAY", "PAUSED"].includes(m.status);
      if (filter === "scheduled") return m.status === "SCHEDULED";
      if (filter === "finished") return m.status === "FINISHED";
      return true;
    })
    .sort((a, b) => {
      if (filter === "finished") {
        return new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime();
      }
      return new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime();
    });

  // Group by date
  const byDate: Record<string, APIMatch[]> = {};
  for (const m of filtered) {
    const dateKey = new Date(m.utcDate).toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    if (!byDate[dateKey]) byDate[dateKey] = [];
    byDate[dateKey].push(m);
  }

  const filters = [
    { key: "all", label: "🌎 All" },
    { key: "live", label: "🔴 Live" },
    { key: "scheduled", label: "🎟️ Fixtures" },
    { key: "finished", label: "🏁 Results" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="wc-panel rounded-[1.75rem] p-5 animate-rise sm:p-6">
        <div className="relative z-10">
          <div className="text-[10px] font-black uppercase tracking-[0.28em] text-sky-300">World Cup 26</div>
          <h1 className="wc-display mt-1 text-4xl font-black uppercase leading-none sm:text-5xl">Match Fixtures</h1>
          <p className="mt-2 text-sm text-slate-300">Follow the full road from host-city kickoffs to the final whistle.</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`min-h-9 rounded-xl px-3 py-1.5 text-sm font-black transition-colors ${
              filter === f.key
                ? "wc-nav-link-active"
                : "wc-nav-link border border-white/10 bg-white/5 hover:border-sky-400/40"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3 stagger-list">
          {Array.from({ length: 8 }).map((_, i) => <MatchSkeleton key={i} />)}
        </div>
      ) : Object.entries(byDate).length === 0 ? (
        <div className="text-center py-12 text-gray-500">No matches found</div>
      ) : (
        Object.entries(byDate).map(([date, matches]) => (
          <div key={date}>
            <h2 className="text-sm font-medium text-gray-400 mb-3 border-b border-gray-800 pb-2">
              {date}
            </h2>
            <div className="space-y-2 stagger-list">
              {matches.map((m) => {
                const isLive = ["LIVE", "IN_PLAY", "PAUSED"].includes(m.status);
                const isFinished = m.status === "FINISHED";
                const homeEvents = [...(m.goals || []), ...(m.redCards || [])].filter(
                  (event) => event.teamId === m.homeTeam.id
                );
                const awayEvents = [...(m.goals || []), ...(m.redCards || [])].filter(
                  (event) => event.teamId === m.awayTeam.id
                );
                return (
                  <div
                    key={m.id}
                    className="wc-card grid gap-2 rounded-xl p-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-3 sm:p-4"
                  >
                    <div className="min-w-0 sm:flex-1">
                      <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">
                        {m.group || m.stage}
                      </span>
                    </div>
                    <div
className="grid grid-cols-[1fr_auto_1fr] items-start gap-1.5 sm:flex sm:items-start sm:gap-4 md:gap-6"
                    >
                      <div className="min-w-0 sm:w-32 md:w-40">
                        <div className="flex h-6 min-w-0 items-center justify-end gap-1.5 sm:gap-2">
                          <span className="min-w-0 truncate text-right text-xs font-medium sm:text-sm">{m.homeTeam.name}</span>
                          {m.homeTeam.flag ? (
                            <span className={`fi fi-${m.homeTeam.flag} text-lg shrink-0`} />
                          ) : m.homeTeam.crest ? (
                            <img src={m.homeTeam.crest} alt="" className="w-5 h-5 object-contain" />
                          ) : null}
                        </div>
                        {isLive && homeEvents.length > 0 && (
                          <div className="mt-1 space-y-0.5 text-right text-[10px] leading-tight text-slate-400">
                            {homeEvents.map((event) => (
                              <div key={event.id} className={event.type === "red_card" ? "text-red-300" : "text-emerald-300"}>
                                {event.type === "red_card" ? "RC" : "Goal"} {event.minute} {event.player}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex h-6 min-w-[56px] items-center justify-center gap-1 text-sm sm:min-w-[80px] sm:gap-2">
                        <span className="text-lg font-bold sm:text-xl">{m.score.fullTime.home ?? "-"}</span>
                        <span className="text-gray-600">:</span>
                        <span className="text-lg font-bold sm:text-xl">{m.score.fullTime.away ?? "-"}</span>
                        {isFinished && <span className="text-xs text-gray-500 ml-1">FT</span>}
                      </div>
                      <div className="min-w-0 sm:w-32 md:w-40">
                        <div className="flex h-6 min-w-0 items-center gap-1.5 sm:gap-2">
                          {m.awayTeam.flag ? (
                            <span className={`fi fi-${m.awayTeam.flag} text-lg shrink-0`} />
                          ) : m.awayTeam.crest ? (
                            <img src={m.awayTeam.crest} alt="" className="w-5 h-5 object-contain" />
                          ) : null}
                          <span className="min-w-0 truncate text-xs font-medium sm:text-sm">{m.awayTeam.name}</span>
                        </div>
                        {isLive && awayEvents.length > 0 && (
                          <div className="mt-1 space-y-0.5 text-[10px] leading-tight text-slate-400">
                            {awayEvents.map((event) => (
                              <div key={event.id} className={event.type === "red_card" ? "text-red-300" : "text-emerald-300"}>
                                {event.type === "red_card" ? "RC" : "Goal"} {event.minute} {event.player}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-left sm:flex-1 sm:text-right">
                      {isLive ? (
                        <span className="text-sm font-black text-red-300">
                          {m.clock || m.statusText || "LIVE"}
                        </span>
                      ) : m.status === "SCHEDULED" ? (
                        <span className="text-sm text-gray-500">
                          {new Date(m.utcDate).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "Asia/Jakarta",
                          })}{" "}
                          WIB
                        </span>
                      ) : m.statusText ? (
                        <span className="text-sm text-gray-500">{m.statusText}</span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
