import Link from "next/link";
import CountUp from "@/components/CountUp";
import { HostRibbon, TournamentPill, WorldCupMark } from "@/components/WorldCupTheme";

// Types
interface MatchEvent {
  id: string;
  type: "goal" | "red_card";
  minute: string;
  player: string;
  teamId?: number;
}

interface Match {
  id: number;
  homeTeam: { id?: number; name: string; tla: string; crest: string };
  awayTeam: { id?: number; name: string; tla: string; crest: string };
  score: { fullTime: { home: number | null; away: number | null } };
  utcDate: string;
  status: string;
  statusText?: string;
  clock?: string;
  stage: string;
  group: string | null;
  matchday: number;
  venue: string;
  winner: string;
  goals?: MatchEvent[];
  redCards?: MatchEvent[];
}

// Country code mapping (ISO 3166-1 alpha-2 for flag-icons)
const FLAG_CODES: Record<string, string> = {
  MEX: "mx", RSA: "za", KOR: "kr", CZE: "cz", CAN: "ca", BIH: "ba",
  USA: "us", PAR: "py", QAT: "qa", SUI: "ch", BRA: "br", MAR: "ma",
  HAI: "ht", SCO: "gb-sct", AUS: "au", TUR: "tr", GER: "de", CUW: "cw",
  NED: "nl", JPN: "jp", CIV: "ci", ECU: "ec", SWE: "se", TUN: "tn",
  ESP: "es", CPV: "cv", BEL: "be", EGY: "eg", KSA: "sa", URU: "uy",
  IRN: "ir", NZL: "nz", FRA: "fr", SEN: "sn", IRQ: "iq", NOR: "no",
  ARG: "ar", ALG: "dz", AUT: "at", JOR: "jo", POR: "pt", COD: "cd",
  ENG: "gb-eng", CRO: "hr", GHA: "gh", PAN: "pa", UZB: "uz", COL: "co",
  TBD: "",
};

function Flag({ tla, size = "sm" }: { tla: string; size?: "sm" | "lg" }) {
  const code = FLAG_CODES[tla];
  if (!code) return <span className="inline-block w-6 h-4 rounded-sm bg-slate-700" />;
  return (
    <span
      className={`fi fi-${code} ${size === "lg" ? "wc-flag-lg" : "wc-flag"}`}
      title={tla}
    />
  );
}

function LiveBadge({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/20">
      {label}
    </span>
  );
}

function MatchCard({ match }: { match: Match }) {
  const isLive = ["LIVE", "IN_PLAY", "PAUSED"].includes(match.status);
  const isFinished = match.status === "FINISHED";
  const homeEvents = [...(match.goals || []), ...(match.redCards || [])].filter(
    (event) => event.teamId === match.homeTeam.id
  );
  const awayEvents = [...(match.goals || []), ...(match.redCards || [])].filter(
    (event) => event.teamId === match.awayTeam.id
  );

  return (
    <div className="wc-card rounded-2xl p-3 card-hover sm:p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {match.group || match.stage}
        </span>
        {isLive && <LiveBadge label={match.clock || match.statusText || "LIVE"} />}
        {isFinished && <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">FT</span>}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 sm:flex sm:items-start sm:justify-between">
        <div className="min-w-0 sm:flex-1">
          <div className="flex h-6 min-w-0 items-center gap-2">
            <Flag tla={match.homeTeam.tla} size="lg" />
            <span className="truncate text-xs font-semibold sm:text-sm">{match.homeTeam.name}</span>
          </div>
          {isLive && homeEvents.length > 0 && (
            <div className="mt-1 space-y-0.5 text-[10px] leading-tight">
              {homeEvents.map((event) => (
                <div key={event.id} className={event.type === "red_card" ? "text-red-300" : "text-emerald-300"}>
                  {event.type === "red_card" ? "RC" : "Goal"} {event.minute} {event.player}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex h-6 items-center gap-2 text-lg font-black sm:gap-3 sm:text-xl wc-display">
          <span>{match.score.fullTime.home ?? "-"}</span>
          <span className="text-slate-600">:</span>
          <span>{match.score.fullTime.away ?? "-"}</span>
        </div>
        <div className="min-w-0 sm:flex-1">
          <div className="flex h-6 min-w-0 items-center justify-end gap-2">
            <span className="truncate text-right text-xs font-semibold sm:text-sm">{match.awayTeam.name}</span>
            <Flag tla={match.awayTeam.tla} size="lg" />
          </div>
          {isLive && awayEvents.length > 0 && (
            <div className="mt-1 space-y-0.5 text-right text-[10px] leading-tight">
              {awayEvents.map((event) => (
                <div key={event.id} className={event.type === "red_card" ? "text-red-300" : "text-emerald-300"}>
                  {event.type === "red_card" ? "RC" : "Goal"} {event.minute} {event.player}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {match.status === "SCHEDULED" && (
        <div className="mt-3 text-center text-xs font-medium text-slate-400">
          {new Date(match.utcDate).toLocaleString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Jakarta",
          })}{" "}WIB
        </div>
      )}
      {match.venue && (
        <div className="mt-1.5 text-center text-[11px] font-medium text-slate-500">
          <svg className="inline w-3 h-3 mr-0.5 -mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {match.venue}
        </div>
      )}
    </div>
  );
}

async function getMatches(): Promise<Match[]> {
  try {
    const res = await fetch("http://127.0.0.1:3333/api/matches", {
      next: { revalidate: 60 },
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data.matches || [];
  } catch {
    return [];
  }
}

function getStatus(m: any): string {
  if (m.HomeTeamScore !== null && m.AwayTeamScore !== null) return "FINISHED";
  const diff = (Date.now() - new Date(m.DateUtc).getTime()) / 60000;
  if (diff >= 0 && diff <= 120) return "IN_PLAY";
  return "SCHEDULED";
}

function getStage(rn: number): string {
  if (rn <= 3) return "GROUP_STAGE";
  if (rn === 4) return "ROUND_OF_32";
  if (rn === 5) return "ROUND_OF_16";
  if (rn === 6) return "QUARTER_FINAL";
  if (rn === 7) return "SEMI_FINAL";
  return "FINAL";
}

function getTLA(name: string): string {
  const map: Record<string, string> = {
    "Mexico": "MEX", "South Africa": "RSA", "Korea Republic": "KOR", "Czechia": "CZE",
    "Canada": "CAN", "Bosnia and Herzegovina": "BIH", "USA": "USA", "Paraguay": "PAR",
    "Qatar": "QAT", "Switzerland": "SUI", "Brazil": "BRA", "Morocco": "MAR",
    "Haiti": "HAI", "Scotland": "SCO", "Australia": "AUS", "Türkiye": "TUR",
    "Germany": "GER", "Curaçao": "CUW", "Netherlands": "NED", "Japan": "JPN",
    "Côte d'Ivoire": "CIV", "Ecuador": "ECU", "Sweden": "SWE", "Tunisia": "TUN",
    "Spain": "ESP", "Cabo Verde": "CPV", "Belgium": "BEL", "Egypt": "EGY",
    "Saudi Arabia": "KSA", "Uruguay": "URU", "IR Iran": "IRN", "New Zealand": "NZL",
    "France": "FRA", "Senegal": "SEN", "Iraq": "IRQ", "Norway": "NOR",
    "Argentina": "ARG", "Algeria": "ALG", "Austria": "AUT", "Jordan": "JOR",
    "Portugal": "POR", "Congo DR": "COD", "England": "ENG", "Croatia": "CRO",
    "Ghana": "GHA", "Panama": "PAN", "Uzbekistan": "UZB", "Colombia": "COL",
    "To be announced": "TBD",
  };
  return map[name] || name.substring(0, 3).toUpperCase();
}

export default async function HomePage() {
  const matches = await getMatches();

  const liveMatches = matches.filter((m) => ["LIVE", "IN_PLAY", "PAUSED"].includes(m.status));
  const recentFinished = matches
    .filter((m) => m.status === "FINISHED")
    .sort((a, b) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime())
    .slice(0, 6);
  const upcoming = matches
    .filter((m) => m.status === "SCHEDULED")
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())
    .slice(0, 6);

  const totalFinished = matches.filter((m) => m.status === "FINISHED").length;
  const totalGoals = matches
    .filter((m) => m.status === "FINISHED")
    .reduce((s, m) => s + (m.score.fullTime.home ?? 0) + (m.score.fullTime.away ?? 0), 0);

  const todayMatches = matches.filter((m) => {
    const d = new Date(m.utcDate);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }).length;

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Hero */}
      <section className="wc-panel px-4 py-6 text-center sm:rounded-[2rem] sm:px-8 sm:py-12 animate-rise">
        <div className="relative z-10 flex flex-col items-center gap-4">
          <WorldCupMark size="lg" />
          <TournamentPill>FIFA World Cup 26™ Dashboard</TournamentPill>
          <h1 className="wc-display text-4xl font-black uppercase leading-[0.9] sm:text-6xl sm:leading-[0.86] md:text-8xl">
            World Cup <span className="gradient-text">2026</span>
          </h1>
          <HostRibbon />
          <p className="mx-auto max-w-3xl text-sm text-slate-300 sm:text-lg">
            North America takes the stage. 48 teams, 12 groups, 104 matches, one trophy.
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-xs font-bold text-slate-300 sm:text-sm">
            <span className="rounded-full bg-white/8 px-3 py-1.5 border border-white/5">
              <svg className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              16 host cities
            </span>
            <span className="rounded-full bg-white/8 px-3 py-1.5 border border-white/5">
              <svg className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Jun 11 - Jul 19
            </span>
            <span className="rounded-full bg-white/8 px-3 py-1.5 border border-white/5">
              <svg className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Auto update 5m
            </span>
          </div>
        </div>
      </section>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-red-400 wc-display uppercase tracking-wide">Live Now</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {liveMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-4 md:gap-4 stagger-list">
        {[
          {
            label: "Finished Matches", value: totalFinished,
            icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
          },
          {
            label: "Total Goals", value: totalGoals,
            icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth={2} /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" /></svg>,
          },
          {
            label: "Today's Matches", value: todayMatches,
            icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
          },
          {
            label: "Total Matches", value: matches.length,
            icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
          },
        ].map((stat) => (
          <div key={stat.label} className="wc-stat-card rounded-2xl p-3 text-center card-hover sm:p-5">
            <div className="relative z-10 mb-2 flex justify-center text-amber-400/80">{stat.icon}</div>
            <CountUp value={stat.value} className="relative z-10 wc-display text-3xl font-black gradient-text sm:text-4xl" />
            <div className="relative z-10 mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:text-xs">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Recent & Upcoming */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
        {recentFinished.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="section-icon">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              </span>
              <h2 className="wc-display text-xl sm:text-2xl md:text-3xl font-black uppercase">Latest Results</h2>
            </div>
            <div className="space-y-3 stagger-list">
              {recentFinished.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </section>
        )}

        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="section-icon">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </span>
              <h2 className="wc-display text-xl sm:text-2xl md:text-3xl font-black uppercase">Upcoming Fixtures</h2>
            </div>
            <div className="space-y-3 stagger-list">
              {upcoming.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
            <div className="mt-3 text-center">
              <Link href="/matches" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors">
                View full schedule
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
