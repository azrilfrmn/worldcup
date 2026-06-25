import { Team, Match, Group, GroupStanding, KnockoutMatch } from "./types";

// World Cup 2026 - 48 teams, 12 groups (A-L)
// Qualified teams (as of June 2026)

export const TEAMS: Team[] = [
  // Group A
  { id: 1, name: "United States", code: "USA", flag: "🇺🇸", group: "A", confederation: "CONCACAF" },
  { id: 2, name: "Colombia", code: "COL", flag: "🇨🇴", group: "A", confederation: "CONMEBOL" },
  { id: 3, name: "New Zealand", code: "NZL", flag: "🇳🇿", group: "A", confederation: "OFC" },
  { id: 4, name: "Paraguay", code: "PAR", flag: "🇵🇾", group: "A", confederation: "CONMEBOL" },
  // Group B
  { id: 5, name: "England", code: "ENG", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", group: "B", confederation: "UEFA" },
  { id: 6, name: "Brazil", code: "BRA", flag: "🇧🇷", group: "B", confederation: "CONMEBOL" },
  { id: 7, name: "Serbia", code: "SRB", flag: "🇷🇸", group: "B", confederation: "UEFA" },
  { id: 8, name: "Australia", code: "AUS", flag: "🇦🇺", group: "B", confederation: "AFC" },
  // Group C
  { id: 9, name: "France", code: "FRA", flag: "🇫🇷", group: "C", confederation: "UEFA" },
  { id: 10, name: "Mexico", code: "MEX", flag: "🇲🇽", group: "C", confederation: "CONCACAF" },
  { id: 11, name: "Senegal", code: "SEN", flag: "🇸🇳", group: "C", confederation: "CAF" },
  { id: 12, name: "Saudi Arabia", code: "KSA", flag: "🇸🇦", group: "C", confederation: "AFC" },
  // Group D
  { id: 13, name: "Argentina", code: "ARG", flag: "🇦🇷", group: "D", confederation: "CONMEBOL" },
  { id: 14, name: "Netherlands", code: "NED", flag: "🇳🇱", group: "D", confederation: "UEFA" },
  { id: 15, name: "Japan", code: "JPN", flag: "🇯🇵", group: "D", confederation: "AFC" },
  { id: 16, name: "Costa Rica", code: "CRC", flag: "🇨🇷", group: "D", confederation: "CONCACAF" },
  // Group E
  { id: 17, name: "Spain", code: "ESP", flag: "🇪🇸", group: "E", confederation: "UEFA" },
  { id: 18, name: "Morocco", code: "MAR", flag: "🇲🇦", group: "E", confederation: "CAF" },
  { id: 19, name: "Croatia", code: "CRO", flag: "🇭🇷", group: "E", confederation: "UEFA" },
  { id: 20, name: "South Korea", code: "KOR", flag: "🇰🇷", group: "E", confederation: "AFC" },
  // Group F
  { id: 21, name: "Germany", code: "GER", flag: "🇩🇪", group: "F", confederation: "UEFA" },
  { id: 22, name: "Portugal", code: "POR", flag: "🇵🇹", group: "F", confederation: "UEFA" },
  { id: 23, name: "Uruguay", code: "URU", flag: "🇺🇾", group: "F", confederation: "CONMEBOL" },
  { id: 24, name: "Canada", code: "CAN", flag: "🇨🇦", group: "F", confederation: "CONCACAF" },
  // Group G
  { id: 25, name: "Belgium", code: "BEL", flag: "🇧🇪", group: "G", confederation: "UEFA" },
  { id: 26, name: "Italy", code: "ITA", flag: "🇮🇹", group: "G", confederation: "UEFA" },
  { id: 27, name: "Ecuador", code: "ECU", flag: "🇪🇨", group: "G", confederation: "CONMEBOL" },
  { id: 28, name: "Tunisia", code: "TUN", flag: "🇹🇳", group: "G", confederation: "CAF" },
  // Group H
  { id: 29, name: "Denmark", code: "DEN", flag: "🇩🇰", group: "H", confederation: "UEFA" },
  { id: 30, name: "Switzerland", code: "SUI", flag: "🇨🇭", group: "H", confederation: "UEFA" },
  { id: 31, name: "Ghana", code: "GHA", flag: "🇬🇭", group: "H", confederation: "CAF" },
  { id: 32, name: "Jamaica", code: "JAM", flag: "🇯🇲", group: "H", confederation: "CONCACAF" },
  // Group I
  { id: 33, name: "Austria", code: "AUT", flag: "🇦🇹", group: "I", confederation: "UEFA" },
  { id: 34, name: "Turkey", code: "TUR", flag: "🇹🇷", group: "I", confederation: "UEFA" },
  { id: 35, name: "Iran", code: "IRN", flag: "🇮🇷", group: "I", confederation: "AFC" },
  { id: 36, name: "Peru", code: "PER", flag: "🇵🇪", group: "I", confederation: "CONMEBOL" },
  // Group J
  { id: 37, name: "Poland", code: "POL", flag: "🇵🇱", group: "J", confederation: "UEFA" },
  { id: 38, name: "Czech Republic", code: "CZE", flag: "🇨🇿", group: "J", confederation: "UEFA" },
  { id: 39, name: "Ivory Coast", code: "CIV", flag: "🇨🇮", group: "J", confederation: "CAF" },
  { id: 40, name: "Qatar", code: "QAT", flag: "🇶🇦", group: "J", confederation: "AFC" },
  // Group K
  { id: 41, name: "Sweden", code: "SWE", flag: "🇸🇪", group: "K", confederation: "UEFA" },
  { id: 42, name: "Egypt", code: "EGY", flag: "🇪🇬", group: "K", confederation: "CAF" },
  { id: 43, name: "Cameroon", code: "CMR", flag: "🇨🇲", group: "K", confederation: "CAF" },
  { id: 44, name: "China PR", code: "CHN", flag: "🇨🇳", group: "K", confederation: "AFC" },
  // Group L
  { id: 45, name: "Ukraine", code: "UKR", flag: "🇺🇦", group: "L", confederation: "UEFA" },
  { id: 46, name: "Wales", code: "WAL", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", group: "L", confederation: "UEFA" },
  { id: 47, name: "Nigeria", code: "NGA", flag: "🇳🇬", group: "L", confederation: "CAF" },
  { id: 48, name: "Bolivia", code: "BOL", flag: "🇧🇴", group: "L", confederation: "CONMEBOL" },
];

// Helper to get team by code
export function getTeamByCode(code: string): Team | undefined {
  return TEAMS.find((t) => t.code === code);
}

// Generate sample group stage matches
function generateGroupMatches(): Match[] {
  const matches: Match[] = [];
  let matchId = 1;

  const groups = "ABCDEFGHIJKL".split("");
  const startDate = new Date("2026-06-11T16:00:00Z"); // June 11, 2026 4PM UTC

  for (const group of groups) {
    const groupTeams = TEAMS.filter((t) => t.group === group);
    // Each group plays 6 matches (round-robin: 4 teams = 6 matches)
    const pairings = [
      [0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2],
    ];

    for (let i = 0; i < pairings.length; i++) {
      const [homeIdx, awayIdx] = pairings[i];
      const matchDate = new Date(startDate);
      matchDate.setDate(matchDate.getDate() + Math.floor((matchId - 1) / 4));
      matchDate.setHours(16 + ((matchId - 1) % 4) * 3, 0, 0, 0);

      // Some matches finished for demo (first 2 matchdays)
      const matchday = i < 2 ? 1 : i < 4 ? 2 : 3;
      const isFinished = matchday <= 2;
      const isLive = matchId === 25; // One match is live

      matches.push({
        id: matchId,
        homeTeam: groupTeams[homeIdx],
        awayTeam: groupTeams[awayIdx],
        homeScore: isFinished ? Math.floor(Math.random() * 4) : isLive ? 1 : null,
        awayScore: isFinished ? Math.floor(Math.random() * 3) : isLive ? 0 : null,
        date: matchDate.toISOString(),
        venue: getVenue(group),
        city: getCity(group),
        group,
        stage: "group",
        status: isFinished ? "finished" : isLive ? "live" : "scheduled",
        matchday,
      });
      matchId++;
    }
  }
  return matches;
}

function getVenue(group: string): string {
  const venues: Record<string, string> = {
    A: "SoFi Stadium", B: "MetLife Stadium", C: "Estadio Azteca",
    D: "AT&T Stadium", E: "Lumen Field", F: "Mercedes-Benz Stadium",
    G: "Hard Rock Stadium", H: "NRG Stadium", I: "Lincoln Financial Field",
    J: "Gillette Stadium", K: "BMO Field", L: "Levi's Stadium",
  };
  return venues[group] || "TBD";
}

function getCity(group: string): string {
  const cities: Record<string, string> = {
    A: "Los Angeles", B: "New York", C: "Mexico City",
    D: "Dallas", E: "Seattle", F: "Atlanta",
    G: "Miami", H: "Houston", I: "Philadelphia",
    J: "Boston", K: "Toronto", L: "San Francisco",
  };
  return cities[group] || "TBD";
}

export const MATCHES: Match[] = generateGroupMatches();

// Generate group standings from match results
export function getGroupStandings(groupName: string): GroupStanding[] {
  const groupTeams = TEAMS.filter((t) => t.group === groupName);
  const groupMatches = MATCHES.filter(
    (m) => m.group === groupName && m.status === "finished"
  );

  const standings: Map<string, GroupStanding> = new Map();

  for (const team of groupTeams) {
    standings.set(team.code, {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    });
  }

  for (const match of groupMatches) {
    if (!match.homeTeam || !match.awayTeam) continue;
    if (match.homeScore === null || match.awayScore === null) continue;

    const home = standings.get(match.homeTeam.code)!;
    const away = standings.get(match.awayTeam.code)!;

    home.played++;
    away.played++;
    home.goalsFor += match.homeScore;
    home.goalsAgainst += match.awayScore;
    away.goalsFor += match.awayScore;
    away.goalsAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) {
      home.won++;
      home.points += 3;
      away.lost++;
    } else if (match.homeScore < match.awayScore) {
      away.won++;
      away.points += 3;
      home.lost++;
    } else {
      home.drawn++;
      away.drawn++;
      home.points += 1;
      away.points += 1;
    }
  }

  const sorted = Array.from(standings.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    return b.goalsFor - a.goalsFor;
  });

  return sorted.map((s) => ({ ...s, goalDifference: s.goalsFor - s.goalsAgainst }));
}

export const GROUPS: Group[] = "ABCDEFGHIJKL".split("").map((name) => ({
  name,
  standings: getGroupStandings(name),
}));
