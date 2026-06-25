"use client";

import { useEffect, useMemo, useState } from "react";
import { StatSkeleton, TableSkeleton } from "@/components/Skeleton";
import CountUp from "@/components/CountUp";

type APITeam = {
  name: string;
  tla: string;
  flag?: string;
  crest?: string;
};

type APIMatch = {
  id: number;
  homeTeam: APITeam;
  awayTeam: APITeam;
  score: { fullTime: { home: number | null; away: number | null } };
  utcDate: string;
  status: string;
  stage: string;
  group: string | null;
  matchday: number;
  venue?: string;
  winner?: string;
};

type TeamStat = {
  team: APITeam;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

type TopScorer = {
  id: number;
  name: string;
  teamName: string;
  ccode?: string | null;
  flag?: string | null;
  goals: number;
  assists?: number | null;
  rank: number;
  teamColor?: string | null;
};

function isLive(status: string) {
  return ["LIVE", "IN_PLAY", "PAUSED"].includes(status);
}

function isFinished(status: string) {
  return status === "FINISHED";
}

function Flag({ team }: { team: APITeam }) {
  if (team.flag) return <span className={`fi fi-${team.flag} shrink-0 text-lg`} />;
  return <span className="shrink-0 text-lg">🏳️</span>;
}

function formatLastUpdated(date: Date | null) {
  if (!date) return "-";
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export default function StatsPage() {
  const [matches, setMatches] = useState<APIMatch[]>([]);
  const [topScorers, setTopScorers] = useState<TopScorer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topScorerError, setTopScorerError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const [matchesRes, topScorersRes] = await Promise.all([
          fetch(`/api/matches?t=${Date.now()}`, { cache: "no-store" }),
          fetch(`/api/top-scorers?t=${Date.now()}`, { cache: "no-store" }),
        ]);

        if (!matchesRes.ok) throw new Error(`Matches HTTP ${matchesRes.status}`);
        const matchesData = await matchesRes.json();
        const topScorersData = topScorersRes.ok ? await topScorersRes.json() : { topScorers: [], error: `TopScorers HTTP ${topScorersRes.status}` };

        if (!alive) return;
        setMatches(matchesData.matches || []);
        setTopScorers(topScorersData.topScorers || []);
        setTopScorerError(topScorersData.error || null);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Failed to fetch data");
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    const timer = window.setInterval(load, 30_000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  const stats = useMemo(() => {
    const finished = matches.filter((m) => isFinished(m.status));
    const live = matches.filter((m) => isLive(m.status));
    const scheduled = matches.filter((m) => m.status === "SCHEDULED");
    const totalGoals = finished.reduce(
      (sum, m) => sum + (m.score.fullTime.home ?? 0) + (m.score.fullTime.away ?? 0),
      0
    );
    const avgGoals = finished.length > 0 ? (totalGoals / finished.length).toFixed(1) : "0";

    const teamMap = new Map<string, TeamStat>();
    function ensure(team: APITeam): TeamStat {
      const key = team.name;
      if (!teamMap.has(key)) {
        teamMap.set(key, {
          team,
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
        });
      }
      return teamMap.get(key)!;
    }

    for (const match of finished) {
      const home = ensure(match.homeTeam);
      const away = ensure(match.awayTeam);
      const hs = match.score.fullTime.home ?? 0;
      const as = match.score.fullTime.away ?? 0;

      home.played++;
      away.played++;
      home.goalsFor += hs;
      home.goalsAgainst += as;
      away.goalsFor += as;
      away.goalsAgainst += hs;

      if (hs > as) {
        home.wins++;
        away.losses++;
        home.points += 3;
      } else if (as > hs) {
        away.wins++;
        home.losses++;
        away.points += 3;
      } else {
        home.draws++;
        away.draws++;
        home.points++;
        away.points++;
      }
    }

    const teams = Array.from(teamMap.values()).sort(
      (a, b) => b.goalsFor - a.goalsFor || b.points - a.points || a.team.name.localeCompare(b.team.name)
    );

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
    const todayMatches = matches.filter((m) =>
      new Date(m.utcDate).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }) === today
    );

    return { finished, live, scheduled, totalGoals, avgGoals, teams, todayMatches };
  }, [matches]);

  return (
    <div className="space-y-5 sm:space-y-8">
      <div
className="flex flex-wrap items-end justify-between gap-2 sm:gap-4 mb-4 sm:mb-6"
      >
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.28em] text-sky-300">World Cup 26 Analytics</div>
          <h1 className="wc-display mt-1 text-2xl font-black uppercase leading-none sm:text-3xl md:text-5xl">🔥 Live Tournament Stats</h1>
          <p className="mt-2 text-xs text-slate-400 sm:text-sm">
            Auto-refresh every 30 seconds • Last updated {formatLastUpdated(lastUpdated)} WIB
          </p>
        </div>
        <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
          {loading ? "Syncing..." : error ? `Error: ${error}` : "Live sync active"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-4 stagger-list">
        {loading ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />) : [
          { label: "Total Goals", value: stats.totalGoals, icon: "⚽" },
          { label: "Average Goals", value: Number(stats.avgGoals), icon: "📊", decimals: 1 },
          { label: "Live Now", value: stats.live.length, icon: "🔴" },
          { label: "Finished Matches", value: stats.finished.length, icon: "✅", suffix: `/${matches.length}` },
        ].map((stat) => (
          <div key={stat.label} className="wc-stat-card rounded-2xl p-3 text-center card-hover sm:p-4">
            <div className="mb-1 text-xl sm:text-2xl">{stat.icon}</div>
            <CountUp
              value={stat.value}
              decimals={"decimals" in stat ? stat.decimals : undefined}
              suffix={"suffix" in stat ? stat.suffix : undefined}
              className="wc-display text-3xl font-black gradient-text sm:text-4xl"
            />
            <div className="mt-1 text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {stats.live.length > 0 && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-3 sm:p-4">
          <h2 className="mb-3 text-sm font-bold text-red-400">🔴 Match Live</h2>
          <div className="grid gap-2 md:grid-cols-2">
            {stats.live.map((m) => (
              <div key={m.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg bg-gray-900 p-3">
                <div className="flex min-w-0 items-center justify-end gap-1.5">
                  <span className="truncate text-right text-xs font-medium sm:text-sm">{m.homeTeam.name}</span>
                  <Flag team={m.homeTeam} />
                </div>
                <div className="font-bold text-white">
                  {m.score.fullTime.home ?? "-"} : {m.score.fullTime.away ?? "-"}
                </div>
                <div className="flex min-w-0 items-center gap-1.5">
                  <Flag team={m.awayTeam} />
                  <span className="truncate text-xs font-medium sm:text-sm">{m.awayTeam.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:items-start">
        <div className="flex flex-col gap-4 flex-1">
          <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 card-hover">
            <div className="border-b border-gray-800 bg-gray-800/50 px-4 py-3">
              <h2 className="text-sm font-bold">🥇 Top Scorers</h2>
            </div>
            <div className="divide-y divide-gray-800/50">
              {loading && topScorers.length === 0 ? <div className="p-4"><TableSkeleton rows={5} /></div> : topScorers.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <span className="w-5 shrink-0 text-sm font-bold text-gray-500 sm:w-6">{p.rank}</span>
                    {p.flag ? (
                      <span className={`fi fi-${p.flag} shrink-0 text-lg`} />
                    ) : (
                      <span className="shrink-0 text-lg">🏳️</span>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{p.name}</div>
                      <div className="truncate text-xs text-gray-500">{p.teamName}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <CountUp value={p.goals} className="font-bold text-emerald-400" />
                    <div className="text-[10px] text-gray-500">goals</div>
                  </div>
                </div>
              ))}
              {!loading && topScorers.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-gray-500">
                  Top scorers are not available yet{topScorerError ? ` (${topScorerError})` : ""}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 card-hover">
            <div className="border-b border-gray-800 bg-gray-800/50 px-4 py-3">
              <h2 className="text-sm font-bold">📅 Match Summary</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3 sm:p-4">
              {[
                ["Today", stats.todayMatches.length],
                ["Scheduled", stats.scheduled.length],
                ["Finished", stats.finished.length],
                ["Total", matches.length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-gray-800 p-3 text-center">
                  <CountUp value={Number(value)} className="text-lg font-bold text-emerald-400" />
                  <div className="text-xs text-gray-500">{label}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-800 px-4 py-3 text-xs text-gray-500">
              Current source is still `/api/matches`; data is real-time as far as the upstream provider updates scores.
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden rounded-xl border border-gray-800 bg-gray-900 card-hover">
          <div className="border-b border-gray-800 bg-gray-800/50 px-4 py-3">
            <h2 className="text-sm font-bold">⚽ Most Productive Teams</h2>
          </div>
          <div className="divide-y divide-gray-800/50">
            {loading && stats.teams.length === 0 ? <div className="p-4"><TableSkeleton rows={5} /></div> : stats.teams.slice(0, 10).map((t, idx) => (
              <div key={t.team.name} className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="w-5 shrink-0 text-sm font-bold text-gray-500 sm:w-6">{idx + 1}</span>
                  <Flag team={t.team} />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{t.team.name}</div>
                    <div className="truncate text-xs text-gray-500">
                      {t.played} played • {t.goalsFor} goals • {t.goalsAgainst} conceded
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <CountUp value={t.goalsFor} className="font-bold text-emerald-400" />
                  <div className="text-[10px] text-gray-500">{t.points} pts</div>
                </div>
              </div>
            ))}
            {!loading && stats.teams.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-gray-500">No finished matches yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
