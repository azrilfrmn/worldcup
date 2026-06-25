import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

const FOTMOB_WORLD_CUP_URL = "https://www.fotmob.com/leagues/77/overview/world-cup";

function getFlagCode(teamName: string, ccode: string): string | null {
  const byTeam: Record<string, string> = {
    "Mexico": "mx", "South Africa": "za", "Korea Republic": "kr", "Czech Republic": "cz", "Czechia": "cz",
    "Canada": "ca", "Bosnia and Herzegovina": "ba", "USA": "us", "United States": "us", "Paraguay": "py",
    "Qatar": "qa", "Switzerland": "ch", "Brazil": "br", "Morocco": "ma", "Haiti": "ht", "Scotland": "gb-sct",
    "Australia": "au", "Türkiye": "tr", "Turkey": "tr", "Germany": "de", "Curaçao": "cw", "Netherlands": "nl",
    "Japan": "jp", "Côte d'Ivoire": "ci", "Ivory Coast": "ci", "Ecuador": "ec", "Sweden": "se", "Tunisia": "tn",
    "Spain": "es", "Cabo Verde": "cv", "Belgium": "be", "Egypt": "eg", "Saudi Arabia": "sa", "Uruguay": "uy",
    "IR Iran": "ir", "Iran": "ir", "New Zealand": "nz", "France": "fr", "Senegal": "sn", "Iraq": "iq", "Norway": "no",
    "Argentina": "ar", "Algeria": "dz", "Austria": "at", "Jordan": "jo", "Portugal": "pt", "Congo DR": "cd",
    "England": "gb-eng", "Croatia": "hr", "Ghana": "gh", "Panama": "pa", "Uzbekistan": "uz", "Colombia": "co",
  };
  const byCode: Record<string, string> = {
    USA: "us", MEX: "mx", CAN: "ca", RSA: "za", KOR: "kr", CZE: "cz", BIH: "ba", PAR: "py", QAT: "qa",
    SUI: "ch", BRA: "br", MAR: "ma", HAI: "ht", SCO: "gb-sct", AUS: "au", TUR: "tr", GER: "de", CUW: "cw",
    NED: "nl", JPN: "jp", CIV: "ci", ECU: "ec", SWE: "se", TUN: "tn", ESP: "es", CPV: "cv", BEL: "be",
    EGY: "eg", KSA: "sa", URU: "uy", IRN: "ir", NZL: "nz", FRA: "fr", SEN: "sn", IRQ: "iq", NOR: "no",
    ARG: "ar", ALG: "dz", AUT: "at", JOR: "jo", POR: "pt", COD: "cd", ENG: "gb-eng", CRO: "hr", GHA: "gh",
    PAN: "pa", UZB: "uz", COL: "co",
  };
  return byTeam[teamName] || byCode[ccode.toUpperCase()] || null;
}

export async function GET() {
  try {
    const res = await fetch(FOTMOB_WORLD_CUP_URL, {
      cache: "no-store",
      headers: {
        "user-agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "accept-language": "en-US,en;q=0.9,id;q=0.8",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { topScorers: [], source: "fotmob", error: `FotMob HTTP ${res.status}` },
        { status: 200 }
      );
    }

    const html = await res.text();
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!match?.[1]) {
      return NextResponse.json(
        { topScorers: [], source: "fotmob", error: "NEXT_DATA not found" },
        { status: 200 }
      );
    }

    const data = JSON.parse(match[1]);
    const players = data?.props?.pageProps?.overview?.topPlayers?.byGoals?.players || [];

    const topScorers: TopScorer[] = players.slice(0, 10).map((p: any, idx: number) => ({
      id: Number(p.id) || idx + 1,
      name: String(p.name || "Unknown"),
      teamName: String(p.teamName || "Unknown"),
      ccode: p.ccode ? String(p.ccode) : null,
      flag: getFlagCode(String(p.teamName || ""), p.ccode ? String(p.ccode) : ""),
      goals: Number(p.goals ?? p.value ?? p.stat?.value ?? 0),
      assists: typeof p.assists === "number" ? p.assists : null,
      rank: idx + 1,
      teamColor: p.teamColors?.darkMode || p.teamColors?.lightMode || null,
    }));

    return NextResponse.json({
      topScorers,
      source: "fotmob",
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        topScorers: [],
        source: "fotmob",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 200 }
    );
  }
}
