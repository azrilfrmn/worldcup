import { NextResponse } from "next/server";

const ESPN_SCOREBOARD_URL =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard?dates=20260611-20260719&limit=200";

type ESPNCompetitor = {
  id?: string;
  homeAway?: "home" | "away";
  score?: string;
  winner?: boolean;
  team?: {
    id?: string;
    displayName?: string;
    shortDisplayName?: string;
    abbreviation?: string;
    logo?: string;
  };
};

type ESPNDetail = {
  type?: { id?: string; text?: string };
  clock?: { displayValue?: string };
  team?: { id?: string };
  scoringPlay?: boolean;
  redCard?: boolean;
  athletesInvolved?: Array<{
    displayName?: string;
    shortName?: string;
    fullName?: string;
    team?: { id?: string };
  }>;
};

type ESPNEvent = {
  id: string;
  date: string;
  season?: { type?: number; slug?: string };
  competitions?: Array<{
    status?: {
      displayClock?: string;
      type?: {
        state?: string;
        completed?: boolean;
        description?: string;
        detail?: string;
        shortDetail?: string;
      };
    };
    venue?: { fullName?: string; displayName?: string };
    competitors?: ESPNCompetitor[];
    details?: ESPNDetail[];
    altGameNote?: string;
  }>;
  status?: {
    displayClock?: string;
    type?: {
      state?: string;
      completed?: boolean;
      description?: string;
      detail?: string;
      shortDetail?: string;
    };
  };
  venue?: { displayName?: string };
};

export async function GET() {
  try {
    const res = await fetch(ESPN_SCOREBOARD_URL, {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 WorldCupDashboard/1.0",
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error("ESPN scoreboard error:", res.status, res.statusText);
      return NextResponse.json({ matches: [], source: "espn", error: "upstream_error" }, { status: 200 });
    }

    const data = await res.json();
    const events: ESPNEvent[] = Array.isArray(data.events) ? data.events : [];

    const matches = events.map((event) => {
      const competition = event.competitions?.[0];
      const competitors = competition?.competitors || [];
      const home = competitors.find((c) => c.homeAway === "home") || competitors[0];
      const away = competitors.find((c) => c.homeAway === "away") || competitors[1];
      const status = mapESPNStatus(competition?.status || event.status);
      const note = competition?.altGameNote || "";
      const matchEvents = mapMatchEvents(competition?.details || [], competitors);

      return {
        id: Number(event.id),
        homeTeam: mapTeam(home),
        awayTeam: mapTeam(away),
        score: {
          fullTime: {
            home: parseScore(home?.score, status),
            away: parseScore(away?.score, status),
          },
        },
        utcDate: event.date,
        status,
        statusText: competition?.status?.type?.shortDetail || competition?.status?.type?.detail || event.status?.type?.shortDetail || "",
        clock: competition?.status?.displayClock || event.status?.displayClock || "",
        stage: mapStage(event.season?.slug, note),
        group: extractGroup(note),
        matchday: Number(event.season?.type || 0),
        venue: competition?.venue?.fullName || event.venue?.displayName || "",
        winner: home?.winner ? home?.team?.displayName : away?.winner ? away?.team?.displayName : null,
        events: matchEvents,
        goals: matchEvents.filter((matchEvent) => matchEvent.type === "goal"),
        redCards: matchEvents.filter((matchEvent) => matchEvent.type === "red_card"),
      };
    });

    return NextResponse.json({
      matches,
      source: "espn",
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("ESPN API error:", error);
    return NextResponse.json({ matches: [], source: "espn", error: "fetch_failed" }, { status: 200 });
  }
}

function mapTeam(competitor?: ESPNCompetitor) {
  const team = competitor?.team;
  const name = team?.displayName || team?.shortDisplayName || "To be announced";

  return {
    id: team?.id ? Number(team.id) : undefined,
    name,
    shortName: team?.shortDisplayName || name,
    tla: team?.abbreviation || getTLA(name),
    flag: getFlagCode(name),
    crest: team?.logo || "",
  };
}

function mapMatchEvents(details: ESPNDetail[], competitors: ESPNCompetitor[]) {
  return details
    .filter((detail) => detail.scoringPlay || detail.redCard)
    .map((detail, index) => {
      const athlete = detail.athletesInvolved?.[0];
      const teamId = detail.team?.id || athlete?.team?.id || "";
      const competitor = competitors.find((c) => c.team?.id === teamId);

      return {
        id: `${teamId || "event"}-${detail.clock?.displayValue || index}-${detail.type?.id || index}`,
        type: detail.redCard ? "red_card" : "goal",
        minute: detail.clock?.displayValue || "",
        player: athlete?.displayName || athlete?.fullName || athlete?.shortName || "Unknown player",
        teamId: teamId ? Number(teamId) : undefined,
        teamName: competitor?.team?.displayName || "",
        teamTla: competitor?.team?.abbreviation || "",
        label: detail.type?.text || (detail.redCard ? "Red Card" : "Goal"),
      };
    });
}

function parseScore(score: string | undefined, status: string): number | null {
  if (status === "SCHEDULED") return null;
  if (score === undefined || score === "") return null;
  const parsed = Number(score);
  return Number.isFinite(parsed) ? parsed : null;
}

function mapESPNStatus(status?: ESPNEvent["status"]): string {
  const state = status?.type?.state;
  const completed = status?.type?.completed;
  const name = status?.type?.description || status?.type?.detail || status?.type?.shortDetail || "";

  if (completed || state === "post") return "FINISHED";
  if (state === "in") return name.toLowerCase().includes("half") ? "PAUSED" : "IN_PLAY";
  if (state === "pre") return "SCHEDULED";
  return "SCHEDULED";
}

function extractGroup(note: string): string | null {
  const match = note.match(/Group\s+([A-L])/i);
  return match ? `Group ${match[1].toUpperCase()}` : null;
}

function mapStage(slug?: string, note = ""): string {
  const text = `${slug || ""} ${note}`.toLowerCase();
  if (text.includes("group")) return "GROUP_STAGE";
  if (text.includes("round-of-32") || text.includes("round of 32")) return "ROUND_OF_32";
  if (text.includes("round-of-16") || text.includes("round of 16")) return "ROUND_OF_16";
  if (text.includes("quarter")) return "QUARTER_FINAL";
  if (text.includes("semi")) return "SEMI_FINAL";
  if (text.includes("third")) return "THIRD_PLACE";
  if (text.includes("final")) return "FINAL";
  return "WORLD_CUP";
}

function getFlagCode(name: string): string {
  const map: Record<string, string> = {
    "Mexico": "mx", "South Africa": "za", "Korea Republic": "kr", "Czechia": "cz",
    "Canada": "ca", "Bosnia and Herzegovina": "ba", "USA": "us", "United States": "us", "Paraguay": "py",
    "Qatar": "qa", "Switzerland": "ch", "Brazil": "br", "Morocco": "ma",
    "Haiti": "ht", "Scotland": "gb-sct", "Australia": "au", "Türkiye": "tr", "Turkey": "tr",
    "Germany": "de", "Curaçao": "cw", "Netherlands": "nl", "Japan": "jp",
    "Côte d'Ivoire": "ci", "Ivory Coast": "ci", "Ecuador": "ec", "Sweden": "se", "Tunisia": "tn",
    "Spain": "es", "Cabo Verde": "cv", "Belgium": "be", "Egypt": "eg",
    "Saudi Arabia": "sa", "Uruguay": "uy", "IR Iran": "ir", "Iran": "ir", "New Zealand": "nz",
    "France": "fr", "Senegal": "sn", "Iraq": "iq", "Norway": "no",
    "Argentina": "ar", "Algeria": "dz", "Austria": "at", "Jordan": "jo",
    "Portugal": "pt", "Congo DR": "cd", "DR Congo": "cd", "England": "gb-eng", "Croatia": "hr",
    "Ghana": "gh", "Panama": "pa", "Uzbekistan": "uz", "Colombia": "co",
  };
  return map[name] || "";
}

function getTLA(name: string): string {
  const map: Record<string, string> = {
    "Mexico": "MEX", "South Africa": "RSA", "Korea Republic": "KOR", "Czechia": "CZE",
    "Canada": "CAN", "Bosnia and Herzegovina": "BIH", "USA": "USA", "United States": "USA", "Paraguay": "PAR",
    "Qatar": "QAT", "Switzerland": "SUI", "Brazil": "BRA", "Morocco": "MAR",
    "Haiti": "HAI", "Scotland": "SCO", "Australia": "AUS", "Türkiye": "TUR", "Turkey": "TUR",
    "Germany": "GER", "Curaçao": "CUW", "Netherlands": "NED", "Japan": "JPN",
    "Côte d'Ivoire": "CIV", "Ivory Coast": "CIV", "Ecuador": "ECU", "Sweden": "SWE", "Tunisia": "TUN",
    "Spain": "ESP", "Cabo Verde": "CPV", "Belgium": "BEL", "Egypt": "EGY",
    "Saudi Arabia": "KSA", "Uruguay": "URU", "IR Iran": "IRN", "Iran": "IRN", "New Zealand": "NZL",
    "France": "FRA", "Senegal": "SEN", "Iraq": "IRQ", "Norway": "NOR",
    "Argentina": "ARG", "Algeria": "ALG", "Austria": "AUT", "Jordan": "JOR",
    "Portugal": "POR", "Congo DR": "COD", "DR Congo": "COD", "England": "ENG", "Croatia": "CRO",
    "Ghana": "GHA", "Panama": "PAN", "Uzbekistan": "UZB", "Colombia": "COL",
    "To be announced": "TBD",
  };
  return map[name] || name.substring(0, 3).toUpperCase();
}
