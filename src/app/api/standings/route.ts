import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch(
      "https://fixturedownload.com/feed/json/fifa-world-cup-2026",
      { next: { revalidate: 300 } }
    );

    if (!res.ok) {
      return NextResponse.json({ groups: {}, standings: [] }, { status: 500 });
    }

    const data = await res.json();

    // ── Types ──────────────────────────────────────────────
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
      fairPlay: number; // lower is better; 0 if unavailable
    };

    type SimTeam = {
      team: string;
      pts: number;
      gd: number;
      gf: number;
      fairPlay: number;
    };

    // ── Fair-play helpers ──────────────────────────────────
    // Score per FIFA rules: yellow = 1, second-yellow = 3, red = 4,
    // yellow + direct red = 5.  The fixture-download API does not
    // provide card data so fairPlay will be 0 for all teams, but
    // the tiebreaker chain is ready when card data is wired in.
    function getFairPlay(_team: string, _groupMatches: any[]): number {
      // TODO: pull yellow/red cards from a richer API when available
      return 0;
    }

    // ── Pass 1: register every team ────────────────────────
    const standings: Record<string, TeamStanding> = {};

    for (const m of data) {
      const group = (m.Group || "Unknown").replace(/^Group\s+/, "");
      if (!standings[m.HomeTeam]) {
        standings[m.HomeTeam] = {
          team: m.HomeTeam, gp: 0, w: 0, d: 0, l: 0,
          gf: 0, ga: 0, gd: 0, pts: 0, group, fairPlay: 0,
        };
      }
      if (!standings[m.AwayTeam]) {
        standings[m.AwayTeam] = {
          team: m.AwayTeam, gp: 0, w: 0, d: 0, l: 0,
          gf: 0, ga: 0, gd: 0, pts: 0, group, fairPlay: 0,
        };
      }
    }

    // ── Pass 2: tally finished matches ─────────────────────
    for (const m of data) {
      if (m.HomeTeamScore === null || m.AwayTeamScore === null) continue;

      const home = standings[m.HomeTeam];
      const away = standings[m.AwayTeam];
      const hs = m.HomeTeamScore;
      const as = m.AwayTeamScore;

      home.gp++;  home.gf += hs;  home.ga += as;
      away.gp++;  away.gf += as;  away.ga += hs;

      if (hs > as) {
        home.w++; home.pts += 3; away.l++;
      } else if (hs < as) {
        away.w++; away.pts += 3; home.l++;
      } else {
        home.d++; away.d++; home.pts++; away.pts++;
      }

      home.gd = home.gf - home.ga;
      away.gd = away.gf - away.ga;
    }

    // ── Group by group ─────────────────────────────────────
    const groups: Record<string, TeamStanding[]> = {};
    for (const s of Object.values(standings)) {
      const g = s.group;
      if (!groups[g]) groups[g] = [];
      groups[g].push(s);
    }
    delete groups["Unknown"];

    // Compute fair play per team (from all matches in that group)
    for (const g of Object.keys(groups)) {
      const groupMatches = data.filter(
        (m: any) => (m.Group || "").replace(/^Group\s+/, "") === g
      );
      for (const t of groups[g]) {
        t.fairPlay = getFairPlay(t.team, groupMatches);
      }
    }

    // ── FIFA-compliant sort ────────────────────────────────
    //
    // Tiebreaker chain (FIFA Regulations Art. 13):
    //   1. Greatest number of points
    //   2. Superior goal difference (overall)
    //   3. Greatest number of goals scored (overall)
    //   4. Head-to-head points among tied teams
    //   5. Head-to-head goal difference among tied teams
    //   6. Head-to-head goals scored among tied teams
    //   7. Fair play points (lower = better)
    //   8. Drawing of lots (deterministic by team name)

    function h2hMatches(
      teams: string[],
      matchData: any[],
      groupName: string
    ) {
      const teamSet = new Set(teams);
      return matchData.filter((m: any) => {
        const g = (m.Group || "").replace(/^Group\s+/, "");
        return (
          g === groupName &&
          m.HomeTeamScore !== null &&
          teamSet.has(m.HomeTeam) &&
          teamSet.has(m.AwayTeam)
        );
      });
    }

    function h2hStat(
      team: string,
      tiedTeams: string[],
      matches: any[],
      stat: "pts" | "gd" | "gf"
    ): number {
      let pts = 0,
        gf = 0,
        ga = 0;
      for (const m of matches) {
        const isHome = m.HomeTeam === team;
        const isAway = m.AwayTeam === team;
        if (!isHome && !isAway) continue;
        const hs = m.HomeTeamScore as number;
        const as = m.AwayTeamScore as number;
        const myGoals = isHome ? hs : as;
        const oppGoals = isHome ? as : hs;
        gf += myGoals;
        ga += oppGoals;
        if (myGoals > oppGoals) pts += 3;
        else if (myGoals === oppGoals) pts += 1;
      }
      if (stat === "pts") return pts;
      if (stat === "gd") return gf - ga;
      return gf; // "gf"
    }

    function groupByNumber<T>(items: T[], value: (item: T) => number): Map<number, T[]> {
      const map = new Map<number, T[]>();
      for (const item of items) {
        const key = value(item);
        const arr = map.get(key) || [];
        arr.push(item);
        map.set(key, arr);
      }
      return map;
    }

    function fifaSort(
      teams: TeamStanding[],
      matchData: any[]
    ): TeamStanding[] {
      if (teams.length <= 1) return teams;

      // Requested ranking order: points → H2H → overall goal-difference/goals.
      const groupName = teams[0].group;
      const result: TeamStanding[] = [];

      function rankSubset(subset: TeamStanding[]) {
        if (subset.length <= 1) {
          result.push(...subset);
          return;
        }

        // 1. Overall points — highest first
        const ptsMap = groupByNumber(subset, (t) => t.pts);
        for (const pts of [...ptsMap.keys()].sort((a, b) => b - a)) {
          const tied = ptsMap.get(pts)!;
          if (tied.length === 1) {
            result.push(tied[0]);
            continue;
          }

          // 2-4. Head-to-head among tied teams FIRST
          const tiedNames = tied.map((t) => t.team);
          const h2h = h2hMatches(tiedNames, matchData, groupName);

          const h2hPtsMap = groupByNumber(tied, (t) => h2hStat(t.team, tiedNames, h2h, "pts"));
          if (h2hPtsMap.size > 1) {
            for (const hp of [...h2hPtsMap.keys()].sort((a, b) => b - a)) rankSubset(h2hPtsMap.get(hp)!);
            continue;
          }

          const h2hGdMap = groupByNumber(tied, (t) => h2hStat(t.team, tiedNames, h2h, "gd"));
          if (h2hGdMap.size > 1) {
            for (const hgd of [...h2hGdMap.keys()].sort((a, b) => b - a)) rankSubset(h2hGdMap.get(hgd)!);
            continue;
          }

          const h2hGfMap = groupByNumber(tied, (t) => h2hStat(t.team, tiedNames, h2h, "gf"));
          if (h2hGfMap.size > 1) {
            for (const hgf of [...h2hGfMap.keys()].sort((a, b) => b - a)) rankSubset(h2hGfMap.get(hgf)!);
            continue;
          }

          // 5. Overall goal difference
          const gdMap = groupByNumber(tied, (t) => t.gd);
          if (gdMap.size > 1) {
            for (const gd of [...gdMap.keys()].sort((a, b) => b - a)) rankSubset(gdMap.get(gd)!);
            continue;
          }

          // 6. Overall goals scored
          const gfMap = groupByNumber(tied, (t) => t.gf);
          if (gfMap.size > 1) {
            for (const gf of [...gfMap.keys()].sort((a, b) => b - a)) rankSubset(gfMap.get(gf)!);
            continue;
          }

          // 7. Fair play — lower is better
          const fpMap = groupByNumber(tied, (t) => t.fairPlay);
          if (fpMap.size > 1) {
            for (const fp of [...fpMap.keys()].sort((a, b) => a - b)) rankSubset(fpMap.get(fp)!);
            continue;
          }

          // 8. Drawing of lots — deterministic
          result.push(...[...tied].sort((a, b) => a.team.localeCompare(b.team)));
        }
      }

      rankSubset(teams);
      return result;
    }

    // Apply FIFA sort to every group
    for (const g of Object.keys(groups)) {
      groups[g] = fifaSort(groups[g], data);
    }

    // ── Elimination / qualification via brute-force sim ────
    //
    // WC 2026: top 2 per group auto-qualify + 8 best 3rd-place.
    // 3rd-place ranking across groups: pts > GD > GF (FIFA Art. 13.7).
    // We use MARGIN=10 for decisive wins in simulation.
    // Simulation sorting uses full FIFA tiebreakers incl. H2H.

    const MARGIN = 10;

    // FIFA-compliant sort for simulation (works with SimTeam + match history)
    // H2H-first sort for simulation (works with SimTeam + match history)
    function simFifaSort(teams: SimTeam[], matchHistory: any[]): SimTeam[] {
      if (teams.length <= 1) return teams;
      const result: SimTeam[] = [];

      function simH2hStat(
        team: string, tiedNames: string[], matches: any[], stat: "pts" | "gd" | "gf"
      ): number {
        let pts = 0, gf = 0, ga = 0;
        for (const m of matches) {
          const isHome = m._home === team;
          const isAway = m._away === team;
          if (!isHome && !isAway) continue;
          if (!tiedNames.includes(m._home) || !tiedNames.includes(m._away)) continue;
          const myGoals = isHome ? m._hs : m._as;
          const oppGoals = isHome ? m._as : m._hs;
          gf += myGoals; ga += oppGoals;
          if (myGoals > oppGoals) pts += 3;
          else if (myGoals === oppGoals) pts += 1;
        }
        if (stat === "pts") return pts;
        if (stat === "gd") return gf - ga;
        return gf;
      }

      function rankSubset(subset: SimTeam[]) {
        if (subset.length <= 1) { result.push(...subset); return; }

        // 1. Overall points
        const ptsMap = groupByNumber(subset, (t) => t.pts);
        for (const p of [...ptsMap.keys()].sort((a, b) => b - a)) {
          const tied = ptsMap.get(p)!;
          if (tied.length === 1) { result.push(tied[0]); continue; }

          // 2-4. Head-to-head FIRST
          const tiedNames = tied.map(t => t.team);
          const h2hPtsMap = groupByNumber(tied, (t) => simH2hStat(t.team, tiedNames, matchHistory, "pts"));
          if (h2hPtsMap.size > 1) { for (const hp of [...h2hPtsMap.keys()].sort((a,b) => b-a)) rankSubset(h2hPtsMap.get(hp)!); continue; }

          const h2hGdMap = groupByNumber(tied, (t) => simH2hStat(t.team, tiedNames, matchHistory, "gd"));
          if (h2hGdMap.size > 1) { for (const hgd of [...h2hGdMap.keys()].sort((a,b) => b-a)) rankSubset(h2hGdMap.get(hgd)!); continue; }

          const h2hGfMap = groupByNumber(tied, (t) => simH2hStat(t.team, tiedNames, matchHistory, "gf"));
          if (h2hGfMap.size > 1) { for (const hgf of [...h2hGfMap.keys()].sort((a,b) => b-a)) rankSubset(h2hGfMap.get(hgf)!); continue; }

          // 5-6. Overall GD/GF after H2H
          const gdMap = groupByNumber(tied, (t) => t.gd);
          if (gdMap.size > 1) { for (const gd of [...gdMap.keys()].sort((a,b) => b-a)) rankSubset(gdMap.get(gd)!); continue; }

          const gfMap = groupByNumber(tied, (t) => t.gf);
          if (gfMap.size > 1) { for (const gf of [...gfMap.keys()].sort((a,b) => b-a)) rankSubset(gfMap.get(gf)!); continue; }

          // 7-8. Fair play / lots
          result.push(...[...tied].sort((a, b) => a.team.localeCompare(b.team)));
        }
      }

      rankSubset(teams);
      return result;
    }

    function simGroup(
      baseState: SimTeam[],
      rem: any[],
      mi: number,
      matchHistory: any[],
      results: Array<{ sorted: SimTeam[]; thirdIdx: number }>
    ) {
      if (mi === rem.length) {
        const sorted = simFifaSort([...baseState], matchHistory);
        results.push({ sorted, thirdIdx: 2 });
        return;
      }
      const m = rem[mi];
      const hIdx = baseState.findIndex((t) => t.team === m.HomeTeam);
      const aIdx = baseState.findIndex((t) => t.team === m.AwayTeam);
      if (hIdx === -1 || aIdx === -1) {
        simGroup(baseState, rem, mi + 1, matchHistory, results);
        return;
      }
      const outcomes: [number, number, number, number][] = [
        [3, 0, MARGIN, -MARGIN],
        [1, 1, 0, 0],
        [0, 3, -MARGIN, MARGIN],
      ];
      for (const [hPts, aPts, hGD, aGD] of outcomes) {
        const next = baseState.map((t) => ({ ...t }));
        next[hIdx] = {
          ...next[hIdx],
          pts: next[hIdx].pts + hPts,
          gd: next[hIdx].gd + hGD,
          gf: next[hIdx].gf + (hPts === 3 ? MARGIN : hPts),
        };
        next[aIdx] = {
          ...next[aIdx],
          pts: next[aIdx].pts + aPts,
          gd: next[aIdx].gd + aGD,
          gf: next[aIdx].gf + (aPts === 3 ? MARGIN : aPts),
        };
        // Track match for H2H: home win gets MARGIN goals, draw gets 1 each, away win gets MARGIN
        const hs = hPts === 3 ? MARGIN : hPts; // 10 or 1 or 0
        const as = aPts === 3 ? MARGIN : aPts; // 10 or 1 or 0
        const simMatch = { _home: m.HomeTeam, _away: m.AwayTeam, _hs: hs, _as: as };
        simGroup(next, rem, mi + 1, [...matchHistory, simMatch], results);
      }
    }

    // 3rd-place comparison across groups (FIFA Art. 13.7):
    // pts > GD > GF (overall, not H2H)
    function cmp(a: SimTeam, b: SimTeam): number {
      if (a.pts !== b.pts) return a.pts - b.pts;
      if (a.gd !== b.gd) return a.gd - b.gd;
      return a.gf - b.gf;
    }

    const groupThirdPlace: Record<string, SimTeam[]> = {};
    const groupSimResults: Record<
      string,
      { scenarios: Array<{ sorted: SimTeam[]; thirdIdx: number }>; rem: any[] }
    > = {};

    for (const g of Object.keys(groups)) {
      const groupTeams = groups[g];
      const rem: any[] = [];
      for (const m of data) {
        if ((m.Group || "").replace(/^Group\s+/, "") !== g) continue;
        if (m.HomeTeamScore === null || m.AwayTeamScore === null) rem.push(m);
      }
      const base: SimTeam[] = groupTeams.map((t) => ({
        team: t.team,
        pts: t.pts,
        gd: t.gd,
        gf: t.gf,
        fairPlay: t.fairPlay,
      }));
      // Build match history from finished matches for H2H
      const finishedMatches = data
        .filter((m: any) => (m.Group || "").replace(/^Group\s+/, "") === g && m.HomeTeamScore !== null)
        .map((m: any) => ({ _home: m.HomeTeam, _away: m.AwayTeam, _hs: m.HomeTeamScore, _as: m.AwayTeamScore }));

      const results: Array<{ sorted: SimTeam[]; thirdIdx: number }> = [];
      simGroup([...base], rem, 0, [...finishedMatches], results);
      groupSimResults[g] = { scenarios: results, rem };
      groupThirdPlace[g] = results.map((r) => ({ ...r.sorted[2] }));
    }

    // Step 2: for each team, determine qualified / eliminated
    for (const g of Object.keys(groups)) {
      const teams = groups[g];
      const { scenarios } = groupSimResults[g];
      const otherGroups = Object.keys(groups).filter((og) => og !== g);

      for (const tt of teams) {
        // Green means guaranteed to qualify for the knockout stage,
        // either as top-2 OR as one of the 8 best 3rd-place teams.
        let isGuaranteed = true;
        let canQualify = false;

        for (const sc of scenarios) {
          const pos = sc.sorted.findIndex((s) => s.team === tt.team);
          let qualifiesInScenario = false;

          if (pos <= 1) {
            // Top 2 in this scenario — directly qualifies
            qualifiesInScenario = true;
          } else if (pos === 2) {
            // 3rd place: check if this 3rd-place record is guaranteed
            // to survive the best-8 3rd-place comparison, even against
            // the strongest possible 3rd-place outcomes from other groups.
            const thirdStats = sc.sorted[2];

            let groupsBetter = 0;
            for (const og of otherGroups) {
              const othersThird = groupThirdPlace[og];
              const hasBetter = othersThird.some((o) => cmp(o, thirdStats) > 0);
              if (hasBetter) groupsBetter++;
            }

            qualifiesInScenario = groupsBetter < 8;
          }

          if (qualifiesInScenario) {
            canQualify = true;
          } else {
            isGuaranteed = false;
          }
        }

        (tt as any).qualified = isGuaranteed;
        (tt as any).eliminated = !canQualify;
      }
    }

    // ── Response ───────────────────────────────────────────
    return NextResponse.json({
      groups,
      standings: fifaSort(Object.values(standings), data),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
