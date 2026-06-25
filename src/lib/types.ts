export interface Team {
  id: number;
  name: string;
  code: string; // 3-letter code (e.g., "BRA")
  flag: string; // emoji flag
  group: string;
  confederation: string;
}

export interface Match {
  id: number;
  homeTeam: Team | null;
  awayTeam: Team | null;
  homeScore: number | null;
  awayScore: number | null;
  date: string; // ISO date
  venue: string;
  city: string;
  group: string | null; // null for knockout
  stage: "group" | "r32" | "r16" | "qf" | "sf" | "final" | "third";
  status: "scheduled" | "live" | "finished" | "postponed";
  matchday: number;
}

export interface GroupStanding {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface Group {
  name: string; // A-L
  standings: GroupStanding[];
}

export interface KnockoutMatch {
  id: number;
  homeTeam: Team | null;
  awayTeam: Team | null;
  homeScore: number | null;
  awayScore: number | null;
  homePenalties: number | null;
  awayPenalties: number | null;
  date: string;
  venue: string;
  stage: "r32" | "r16" | "qf" | "sf" | "final" | "third";
  status: "scheduled" | "live" | "finished";
  bracketPosition: string; // e.g., "R32-1", "R16-1", etc.
}

export interface PlayerStats {
  name: string;
  team: string;
  teamCode: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  cleanSheets: number;
}
