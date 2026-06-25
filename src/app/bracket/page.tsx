"use client";
import { useEffect, useState, useMemo } from "react";
import { Trophy, Swords, Crown, Sparkles } from "lucide-react";
import { TableSkeleton } from "@/components/Skeleton";

const FLAG_MAP: Record<string, string> = {
  "Mexico": "mx", "Saudi Arabia": "sa", "Korea Republic": "kr", "Czechia": "cz",
  "South Africa": "za", "Canada": "ca", "Bosnia and Herzegovina": "ba", "Morocco": "ma",
  "Argentina": "ar", "USA": "us", "Paraguay": "py", "Colombia": "co",
  "New Zealand": "nz", "Japan": "jp", "Germany": "de", "Spain": "es",
  "Brazil": "br", "England": "gb-eng", "France": "fr", "Portugal": "pt",
  "Netherlands": "nl", "Belgium": "be", "Uruguay": "uy", "Croatia": "hr",
  "Australia": "au", "Senegal": "sn", "Ecuador": "ec", "IR Iran": "ir",
  "Türkiye": "tr", "Curaçao": "cw", "Côte d'Ivoire": "ci", "Cabo Verde": "cv",
  "Congo DR": "cd", "Haiti": "ht", "Scotland": "gb-sct", "Iraq": "iq",
  "Sweden": "se", "Tunisia": "tn", "Egypt": "eg", "Algeria": "dz",
  "Austria": "at", "Jordan": "jo", "Panama": "pa", "Ghana": "gh",
  "Uzbekistan": "uz", "Norway": "no", "Qatar": "qa", "Switzerland": "ch",
};

type TeamStanding = {
  team: string; gp: number; w: number; d: number; l: number;
  gf: number; ga: number; gd: number; pts: number; group: string;
};

type MatchSlot = { home: string; away: string; label: string; round: string; homeLabel?: string; awayLabel?: string };

function MatchCard({ home, away, round, label, homeLabel, awayLabel, small }: {
  home: string; away: string; round: string; label?: string; homeLabel?: string; awayLabel?: string; small?: boolean;
}) {
  const homeFlag = FLAG_MAP[home] || "";
  const awayFlag = FLAG_MAP[away] || "";
  const isFinal = round === "F";
  const isTBD = home === "TBD" && away === "TBD";
  const size = small ? "min-w-[130px] sm:min-w-[150px]" : "min-w-[150px] sm:min-w-[170px]";

  return (
    <div className={`group w-full overflow-hidden rounded-lg border transition-all duration-300 ${
      isFinal
        ? "border-yellow-500/40 bg-gradient-to-br from-yellow-950/60 via-amber-950/40 to-slate-950/80 shadow-lg shadow-yellow-500/20"
        : "border-white/[0.08] bg-gradient-to-br from-slate-900/90 to-slate-950/90 hover:border-amber-500/30 hover:shadow-md hover:shadow-amber-500/10"
    } ${size}`}>
      <TeamRow team={home} flag={homeFlag} slotLabel={homeLabel} isTop isFinal={isFinal} isTBD={isTBD} small={small} />
      <div className="mx-2 border-t border-white/[0.04]" />
      <TeamRow team={away} flag={awayFlag} slotLabel={awayLabel} isTop={false} isFinal={isFinal} isTBD={isTBD} small={small} />
    </div>
  );
}

function TeamRow({ team, flag, slotLabel, isTop, isFinal, isTBD, small }: {
  team: string; flag: string; slotLabel?: string; isTop: boolean; isFinal: boolean; isTBD: boolean; small?: boolean;
}) {
  const hasFlag = flag && flag !== "";
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1.5 sm:px-2.5 ${small ? "py-1" : ""} ${
      isTBD ? "opacity-40" : "group-hover:bg-white/[0.02]"
    }`}>
      {hasFlag ? (
        <span className={`fi fi-${flag} wc-flag shrink-0`} />
      ) : (
        <span className="wc-flag shrink-0 bg-white/5 rounded-sm" />
      )}
      <span className={`font-medium truncate flex-1 ${small ? "text-[10px]" : "text-[11px]"} ${
        isFinal ? "text-amber-200" : isTBD ? "text-white/30 italic" : "text-white/80"
      }`}>
        {team || "TBD"}
      </span>
      {slotLabel && (
        <span className="text-[8px] font-mono text-white/20 shrink-0">{slotLabel}</span>
      )}
    </div>
  );
}

export default function BracketPage() {
  const [groups, setGroups] = useState<Record<string, TeamStanding[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/standings")
      .then((r) => r.json())
      .then((d) => { setGroups(d.groups || {}); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const data = useMemo(() => {
    const sortedGroups = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    const groupWinners: { team: string; pos: string }[] = [];
    const runnersUp: { team: string; pos: string }[] = [];
    const thirds: { team: string; pos: string; pts: number; gd: number; gf: number }[] = [];

    for (const [groupName, teams] of sortedGroups) {
      const gLetter = groupName.replace("Group ", "");
      if (teams[0]) groupWinners.push({ team: teams[0].team, pos: `1${gLetter}` });
      if (teams[1]) runnersUp.push({ team: teams[1].team, pos: `2${gLetter}` });
      if (teams[2]) thirds.push({ team: teams[2].team, pos: `3${gLetter}`, pts: teams[2].pts, gd: teams[2].gd, gf: teams[2].gf });
    }

    const bestThirds = thirds.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf).slice(0, 8);
    const bestThirdGroups = new Set(bestThirds.map(t => t.pos.replace("3", "")));

    const qualifiedMap: Record<string, string> = {};
    for (const g of groupWinners) qualifiedMap[g.pos] = g.team;
    for (const g of runnersUp) qualifiedMap[g.pos] = g.team;
    for (const bt of bestThirds) {
      const gLetter = bt.pos.replace("3", "");
      qualifiedMap[`3${gLetter}`] = bt.team;
    }

    // Resolve a simple position like "1A", "2B", "3C"
    function resolveSimple(slot: string): string {
      return qualifiedMap[slot] || "TBD";
    }

    // 3rd-place assignments are TBD — will be determined by draw after group stage
    // Always show TBD with the list of possible groups
    function resolve3rd(possibleGroups: string[]): { team: string; label: string } {
      return { team: "TBD", label: `3rd ${possibleGroups.join("/")}` };
    }

    // ═══ FIFA 2026 Official R32 Pairings ═══
    // Source: FIFA match schedule (Matches 73-88)
    const r32Matches: { homeSlot: string; awaySlot: string; away3rdGroups?: string[]; matchNum: number }[] = [
      // TOP HALF — Quarter 1
      { homeSlot: "2A", awaySlot: "2B", matchNum: 73 },
      { homeSlot: "1F", awaySlot: "2C", matchNum: 75 },
      { homeSlot: "1E", awaySlot: "", away3rdGroups: ["A","B","C","D","F"], matchNum: 74 },
      { homeSlot: "1I", awaySlot: "", away3rdGroups: ["C","D","F","G","H"], matchNum: 77 },
      // TOP HALF — Quarter 2
      { homeSlot: "2K", awaySlot: "2L", matchNum: 83 },
      { homeSlot: "1H", awaySlot: "2J", matchNum: 84 },
      { homeSlot: "1D", awaySlot: "", away3rdGroups: ["B","E","F","I","J"], matchNum: 81 },
      { homeSlot: "1G", awaySlot: "", away3rdGroups: ["A","E","H","I","J"], matchNum: 82 },
      // BOTTOM HALF — Quarter 3
      { homeSlot: "1C", awaySlot: "2F", matchNum: 76 },
      { homeSlot: "2E", awaySlot: "2I", matchNum: 78 },
      { homeSlot: "1A", awaySlot: "", away3rdGroups: ["C","E","F","H","I"], matchNum: 79 },
      { homeSlot: "1L", awaySlot: "", away3rdGroups: ["E","H","I","J","K"], matchNum: 80 },
      // BOTTOM HALF — Quarter 4
      { homeSlot: "1J", awaySlot: "2H", matchNum: 86 },
      { homeSlot: "2D", awaySlot: "2G", matchNum: 88 },
      { homeSlot: "1B", awaySlot: "", away3rdGroups: ["E","F","G","I","J"], matchNum: 85 },
      { homeSlot: "1K", awaySlot: "", away3rdGroups: ["D","E","I","J","L"], matchNum: 87 },
    ];

    function buildMatch(m: typeof r32Matches[0]): MatchSlot {
      const homeTeam = resolveSimple(m.homeSlot);
      let awayTeam: string;
      let awayLabel: string | undefined;
      if (m.away3rdGroups) {
        const r = resolve3rd(m.away3rdGroups);
        awayTeam = r.team;
        awayLabel = r.label;
      } else {
        awayTeam = resolveSimple(m.awaySlot);
      }
      return {
        home: homeTeam,
        away: awayTeam,
        homeLabel: m.homeSlot,
        awayLabel: awayLabel || m.awaySlot || undefined,
        label: `M${m.matchNum}`,
        round: "R32",
      };
    }

    const allR32 = r32Matches.map(buildMatch);
    const top = allR32.slice(0, 8);    // Quarter 1 + Quarter 2
    const bottom = allR32.slice(8, 16); // Quarter 3 + Quarter 4

    const tbd = (label: string): MatchSlot => ({ home: "TBD", away: "TBD", label, round: "" });

    // R16 pairings (based on FIFA match numbers)
    // M89: W73 vs W75, M90: W74 vs W77, M93: W83 vs W84, M94: W81 vs W82
    // M91: W76 vs W78, M92: W79 vs W80, M95: W86 vs W88, M96: W85 vs W87
    const topR16 = [
      { ...tbd("M89"), round: "R16", homeLabel: "W73", awayLabel: "W75" },
      { ...tbd("M90"), round: "R16", homeLabel: "W74", awayLabel: "W77" },
      { ...tbd("M93"), round: "R16", homeLabel: "W83", awayLabel: "W84" },
      { ...tbd("M94"), round: "R16", homeLabel: "W81", awayLabel: "W82" },
    ];
    const botR16 = [
      { ...tbd("M91"), round: "R16", homeLabel: "W76", awayLabel: "W78" },
      { ...tbd("M92"), round: "R16", homeLabel: "W79", awayLabel: "W80" },
      { ...tbd("M95"), round: "R16", homeLabel: "W86", awayLabel: "W88" },
      { ...tbd("M96"), round: "R16", homeLabel: "W85", awayLabel: "W87" },
    ];

    // QF pairings
    // M97: W89 vs W90, M98: W93 vs W94, M99: W91 vs W92, M100: W95 vs W96
    const topQF = [
      { ...tbd("M97"), round: "QF", homeLabel: "W89", awayLabel: "W90" },
      { ...tbd("M98"), round: "QF", homeLabel: "W93", awayLabel: "W94" },
    ];
    const botQF = [
      { ...tbd("M99"), round: "QF", homeLabel: "W91", awayLabel: "W92" },
      { ...tbd("M100"), round: "QF", homeLabel: "W95", awayLabel: "W96" },
    ];

    // SF pairings
    // M101: W97 vs W98, M102: W99 vs W100
    const topSF = [{ ...tbd("M101"), round: "SF", homeLabel: "W97", awayLabel: "W98" }];
    const botSF = [{ ...tbd("M102"), round: "SF", homeLabel: "W99", awayLabel: "W100" }];

    return {
      top, bottom,
      topR16, botR16,
      topQF, botQF,
      topSF, botSF,
      final: { home: "TBD", away: "TBD", label: "19 Jul • MetLife Stadium", homeLabel: "W101", awayLabel: "W102", round: "F" },
      third: { home: "TBD", away: "TBD", label: "18 Jul • Hard Rock Stadium", homeLabel: "L101", awayLabel: "L102", round: "3P" },
      qualified: [...groupWinners, ...runnersUp, ...bestThirds],
    };
  }, [groups]);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="wc-panel rounded-[1.75rem] p-5 animate-rise sm:p-8">
        <div className="relative z-10 flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-3">
            <div className="float-ball"><Swords className="w-8 h-8 text-red-400" /></div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.28em] text-sky-300">Road to the Trophy</div>
              <h1 className="wc-display mt-1 text-2xl font-black uppercase leading-none sm:text-3xl md:text-5xl">
                Knockout <span className="gradient-text">Bracket</span>
              </h1>
            </div>
            <div className="float-ball" style={{ animationDelay: "2s" }}><Crown className="w-8 h-8 text-yellow-400" /></div>
          </div>
          <p className="text-sm text-slate-400 max-w-lg">
            32 teams, single elimination. One champion crowned at MetLife Stadium, New York.
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-xs">
            {["32 Teams", "Single Elimination", "Jul 11 — Jul 19", "🇺🇸 🇲🇽 🇨🇦"].map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-slate-400">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 stagger-list">
          {Array.from({ length: 8 }).map((_, i) => <TableSkeleton key={i} rows={3} />)}
        </div>
      ) : (
        <>
          {/* === BRACKET === */}
          <section
            className="relative overflow-x-auto overscroll-x-contain pb-6 sm:px-8"
            style={{ touchAction: "pan-x pan-y" }}
          >
            <div className="flex w-max min-w-[1200px] items-stretch justify-between gap-3 px-3 sm:px-0">
              {/* ──── LEFT HALF ──── */}
              <div className="flex items-stretch gap-2">
                {/* L: R32 (8 matches) */}
                <div className="flex flex-col items-center">
                  <RoundLabel text="Round of 32" icon="⚔️" />
                  <div className="flex flex-col gap-1.5 mt-3">
                    {data.top.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* L: R16 (4 matches) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Round of 16" icon="🔥" />
                  <div className="flex flex-col gap-4 mt-3">
                    {data.topR16.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* L: QF (2 matches) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Quarter Final" icon="⚡" />
                  <div className="flex flex-col gap-8 mt-3">
                    {data.topQF.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* L: SF (1 match) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Semi Final" icon="🌟" />
                  <div className="flex flex-col gap-16 mt-3">
                    {data.topSF.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
              </div>

              {/* ──── CENTER: FINAL ──── */}
              <div className="flex flex-col items-center justify-center px-2 sm:px-4">
                <div className="mb-2 mt-2 flex items-center gap-1.5 rounded-full border border-yellow-500/30 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 px-3 py-1">
                  <Trophy className="w-3 h-3 text-yellow-400" />
                  <span className="text-[9px] font-black tracking-[0.15em] text-yellow-300/80 uppercase">Final</span>
                </div>
                <MatchCard {...data.final} small />

                <div className="my-4 flex items-center gap-1 text-white/15">
                  <div className="h-px w-4 bg-white/10" />
                  <span className="text-[8px] uppercase tracking-widest">3rd</span>
                  <div className="h-px w-4 bg-white/10" />
                </div>
                <MatchCard {...data.third} round="3P" small />
              </div>

              {/* ──── RIGHT HALF (mirrored) ──── */}
              <div className="flex items-stretch gap-2">
                {/* R: SF (1 match) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Semi Final" icon="🌟" />
                  <div className="flex flex-col gap-16 mt-3">
                    {data.botSF.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* R: QF (2 matches) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Quarter Final" icon="⚡" />
                  <div className="flex flex-col gap-8 mt-3">
                    {data.botQF.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* R: R16 (4 matches) */}
                <div className="flex flex-col items-center justify-center">
                  <RoundLabel text="Round of 16" icon="🔥" />
                  <div className="flex flex-col gap-4 mt-3">
                    {data.botR16.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
                {/* R: R32 (8 matches) */}
                <div className="flex flex-col items-center">
                  <RoundLabel text="Round of 32" icon="⚔️" />
                  <div className="flex flex-col gap-1.5 mt-3">
                    {data.bottom.map((m, i) => <MatchCard key={i} {...m} small />)}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Progress indicator */}
          <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3">
            {[
              { label: "Round of 32", count: 16, icon: "⚔️" },
              { label: "Round of 16", count: 8, icon: "🔥" },
              { label: "Quarter Finals", count: 4, icon: "⚡" },
              { label: "Semi Finals", count: 2, icon: "🌟" },
              { label: "Final", count: 1, icon: "🏆" },
            ].map((r) => (
              <div key={r.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center transition-colors hover:border-white/10">
                <div className="text-lg mb-1">{r.icon}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">{r.label}</div>
                <div className="text-lg font-black text-white/20 mt-0.5">{r.count}</div>
              </div>
            ))}
          </section>

          {/* Qualified teams */}
          <section className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white/80">
                Qualified Teams
                <span className="ml-2 text-xs text-white/30">({data.qualified.length})</span>
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.qualified.map((q) => (
                <span
                  key={q.pos}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-xs transition-all hover:border-amber-500/30 hover:bg-amber-500/10"
                >
                  {FLAG_MAP[q.team] ? (
                    <span className={`fi fi-${FLAG_MAP[q.team]} wc-flag shrink-0`} />
                  ) : (
                    <span className="text-sm">🏳️</span>
                  )}
                  <span className="text-white/70 font-medium">{q.team}</span>
                  <span className="text-white/20 text-[10px] font-mono">{q.pos}</span>
                </span>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function RoundLabel({ text, icon }: { text: string; icon: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
      <span className="text-[10px]">{icon}</span>
      <span className="text-[9px] font-black tracking-[0.15em] text-white/50 uppercase whitespace-nowrap">{text}</span>
    </div>
  );
}
