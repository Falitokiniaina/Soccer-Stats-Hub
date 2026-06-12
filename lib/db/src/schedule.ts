import type { InsertMatch } from "./schema/matches";

// ── Real FIFA World Cup 2026 schedule + results source ────────────────────────
// fixturedownload.com publishes the full 104-match schedule with real venues,
// the post-draw group/team assignments, and final scores as matches are played.
// This replaces the API-Football integration, whose free plan has no access to
// the 2026 season (only 2022-2024).

const FEED_URL = "https://fixturedownload.com/feed/json/fifa-world-cup-2026";

interface FeedMatch {
  MatchNumber: number;
  RoundNumber: number;
  DateUtc: string;
  Location: string;
  HomeTeam: string;
  AwayTeam: string;
  Group: string | null;
  HomeTeamScore: number | null;
  AwayTeamScore: number | null;
  Winner: string;
}

// Team name -> flag emoji (post-draw 48 qualified teams, using feed spellings).
const TEAM_FLAGS: Record<string, string> = {
  "Algeria": "🇩🇿", "Argentina": "🇦🇷", "Australia": "🇦🇺", "Austria": "🇦🇹",
  "Belgium": "🇧🇪", "Bosnia and Herzegovina": "🇧🇦", "Brazil": "🇧🇷",
  "Cabo Verde": "🇨🇻", "Canada": "🇨🇦", "Colombia": "🇨🇴", "Congo DR": "🇨🇩",
  "Croatia": "🇭🇷", "Curaçao": "🇨🇼", "Czechia": "🇨🇿", "Côte d'Ivoire": "🇨🇮",
  "Ecuador": "🇪🇨", "Egypt": "🇪🇬", "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "France": "🇫🇷",
  "Germany": "🇩🇪", "Ghana": "🇬🇭", "Haiti": "🇭🇹", "IR Iran": "🇮🇷",
  "Iraq": "🇮🇶", "Japan": "🇯🇵", "Jordan": "🇯🇴", "Korea Republic": "🇰🇷",
  "Mexico": "🇲🇽", "Morocco": "🇲🇦", "Netherlands": "🇳🇱", "New Zealand": "🇳🇿",
  "Norway": "🇳🇴", "Panama": "🇵🇦", "Paraguay": "🇵🇾", "Portugal": "🇵🇹",
  "Qatar": "🇶🇦", "Saudi Arabia": "🇸🇦", "Scotland": "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "Senegal": "🇸🇳",
  "South Africa": "🇿🇦", "Spain": "🇪🇸", "Sweden": "🇸🇪", "Switzerland": "🇨🇭",
  "Tunisia": "🇹🇳", "Türkiye": "🇹🇷", "USA": "🇺🇸", "Uruguay": "🇺🇾",
  "Uzbekistan": "🇺🇿",
};

// Feed location name -> real stadium, city, country.
const VENUES: Record<string, { stadium: string; city: string; country: string }> = {
  "Atlanta Stadium": { stadium: "Mercedes-Benz Stadium", city: "Atlanta", country: "USA" },
  "BC Place Vancouver": { stadium: "BC Place", city: "Vancouver", country: "Canada" },
  "Boston Stadium": { stadium: "Gillette Stadium", city: "Boston", country: "USA" },
  "Dallas Stadium": { stadium: "AT&T Stadium", city: "Dallas", country: "USA" },
  "Guadalajara Stadium": { stadium: "Estadio Akron", city: "Guadalajara", country: "Mexico" },
  "Houston Stadium": { stadium: "NRG Stadium", city: "Houston", country: "USA" },
  "Kansas City Stadium": { stadium: "Arrowhead Stadium", city: "Kansas City", country: "USA" },
  "Los Angeles Stadium": { stadium: "SoFi Stadium", city: "Los Angeles", country: "USA" },
  "Mexico City Stadium": { stadium: "Estadio Azteca", city: "Mexico City", country: "Mexico" },
  "Miami Stadium": { stadium: "Hard Rock Stadium", city: "Miami", country: "USA" },
  "Monterrey Stadium": { stadium: "Estadio BBVA", city: "Monterrey", country: "Mexico" },
  "New York/New Jersey Stadium": { stadium: "MetLife Stadium", city: "New York", country: "USA" },
  "Philadelphia Stadium": { stadium: "Lincoln Financial Field", city: "Philadelphia", country: "USA" },
  "San Francisco Bay Area Stadium": { stadium: "Levi's Stadium", city: "San Francisco", country: "USA" },
  "Seattle Stadium": { stadium: "Lumen Field", city: "Seattle", country: "USA" },
  "Toronto Stadium": { stadium: "BMO Field", city: "Toronto", country: "Canada" },
};

function flagFor(team: string): string {
  return TEAM_FLAGS[team] ?? "🏳";
}

// Map the feed RoundNumber to the app's `stage` value. Rounds 1-3 are the group
// stage matchdays; 4-8 are the knockout rounds. The two round-8 matches are the
// third-place play-off (earlier) and the final (last match of the tournament).
function stageFor(m: FeedMatch, isFinal: boolean): string {
  if (m.Group) return "group";
  switch (m.RoundNumber) {
    case 4: return "round_of_32";
    case 5: return "round_of_16";
    case 6: return "quarter_final";
    case 7: return "semi_final";
    case 8: return isFinal ? "final" : "third_place";
    default: return "group";
  }
}

function statusFor(kickoff: Date, homeScore: number | null, awayScore: number | null): string {
  if (homeScore !== null && awayScore !== null) return "finished";
  const now = Date.now();
  const start = kickoff.getTime();
  // Treat the ~3h window after kickoff as live until a final score appears.
  if (now >= start && now < start + 3 * 60 * 60 * 1000) return "live";
  return "scheduled";
}

function randomOdds(): { oddsHome: number; oddsDraw: number; oddsAway: number } {
  return {
    oddsHome: parseFloat((1.5 + Math.random() * 2).toFixed(2)),
    oddsDraw: parseFloat((2.8 + Math.random() * 1).toFixed(2)),
    oddsAway: parseFloat((1.5 + Math.random() * 2).toFixed(2)),
  };
}

export type ScheduleRow = InsertMatch & { matchNumber: number };

/**
 * Fetches the real FIFA World Cup 2026 schedule and results, mapped to
 * `matchesTable` insert rows keyed by the stable feed MatchNumber.
 */
export async function fetchWorldCup2026Matches(): Promise<ScheduleRow[]> {
  const res = await fetch(FEED_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch WC2026 schedule: HTTP ${res.status}`);
  }
  const feed = (await res.json()) as FeedMatch[];
  if (!Array.isArray(feed) || feed.length === 0) {
    throw new Error("WC2026 schedule feed returned no matches");
  }

  // The final is the round-8 match with the latest kickoff.
  const finalMatchNumber = feed
    .filter((m) => m.RoundNumber === 8)
    .sort((a, b) => new Date(b.DateUtc).getTime() - new Date(a.DateUtc).getTime())[0]
    ?.MatchNumber;

  return feed.map((m) => {
    const kickoffUtc = new Date(m.DateUtc.replace(" ", "T"));
    const venue = VENUES[m.Location] ?? { stadium: m.Location, city: m.Location, country: "" };
    const homeScore = m.HomeTeamScore ?? null;
    const awayScore = m.AwayTeamScore ?? null;
    return {
      matchNumber: m.MatchNumber,
      homeTeam: m.HomeTeam,
      awayTeam: m.AwayTeam,
      homeFlag: flagFor(m.HomeTeam),
      awayFlag: flagFor(m.AwayTeam),
      group: m.Group ? m.Group.replace("Group ", "") : null,
      stage: stageFor(m, m.MatchNumber === finalMatchNumber),
      stadium: venue.stadium,
      city: venue.city,
      country: venue.country,
      kickoffUtc,
      homeScore,
      awayScore,
      status: statusFor(kickoffUtc, homeScore, awayScore),
      ...randomOdds(),
    };
  });
}
