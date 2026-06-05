import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { matchesTable } from "@workspace/db";
import { eq, and, gte, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import { finalizeMatch } from "../lib/matchFinalization";

const router = Router();

// ── API-Football live score sync ──────────────────────────────────────────────
// Syncs FIFA World Cup 2026 live scores from api-sports.io every 60 seconds.
// Only runs when API_FOOTBALL_KEY env var is set.

const API_FOOTBALL_BASE = "https://v3.football.api-sports.io";
const FIFA_WC_LEAGUE_ID = 1;
const FIFA_WC_SEASON = 2026;
let syncTimer: ReturnType<typeof setInterval> | null = null;

async function fetchLiveFixtures(): Promise<any[]> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return [];
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      `${API_FOOTBALL_BASE}/fixtures?league=${FIFA_WC_LEAGUE_ID}&season=${FIFA_WC_SEASON}&live=all`,
      {
        signal: controller.signal,
        headers: { "x-apisports-key": key },
      },
    );
    clearTimeout(tid);
    if (!res.ok) return [];
    const json = (await res.json()) as { response?: any[] };
    return json.response ?? [];
  } catch {
    return [];
  }
}

async function fetchTodayFixtures(): Promise<any[]> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return [];
  try {
    const today = new Date().toISOString().slice(0, 10);
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      `${API_FOOTBALL_BASE}/fixtures?league=${FIFA_WC_LEAGUE_ID}&season=${FIFA_WC_SEASON}&date=${today}`,
      {
        signal: controller.signal,
        headers: { "x-apisports-key": key },
      },
    );
    clearTimeout(tid);
    if (!res.ok) return [];
    const json = (await res.json()) as { response?: any[] };
    return json.response ?? [];
  } catch {
    return [];
  }
}

function mapApiStatus(shortStatus: string): string {
  switch (shortStatus) {
    case "1H":
    case "2H":
    case "HT":
    case "ET":
    case "BT":
    case "P":
      return "live";
    case "FT":
    case "AET":
    case "PEN":
      return "finished";
    case "PST":
    case "CANC":
    case "ABD":
      return "postponed";
    default:
      return "scheduled";
  }
}

async function syncLiveScores(): Promise<void> {
  if (!process.env.API_FOOTBALL_KEY) return;

  const [live, today] = await Promise.all([fetchLiveFixtures(), fetchTodayFixtures()]);
  const fixtures = [...live];
  const liveIds = new Set(live.map((f: any) => f.fixture?.id));
  for (const f of today) {
    if (!liveIds.has(f.fixture?.id)) fixtures.push(f);
  }

  if (fixtures.length === 0) return;

  const dbMatches = await db.select().from(matchesTable);

  for (const fixture of fixtures) {
    const homeTeamName: string = fixture.teams?.home?.name ?? "";
    const awayTeamName: string = fixture.teams?.away?.name ?? "";
    const homeScore: number | null = fixture.goals?.home ?? null;
    const awayScore: number | null = fixture.goals?.away ?? null;
    const shortStatus: string = fixture.fixture?.status?.short ?? "NS";
    const status = mapApiStatus(shortStatus);

    // Parse the fixture date so we can constrain to a ±2 hour kickoff window
    const fixtureDateStr: string = fixture.fixture?.date ?? "";
    const fixtureDate = fixtureDateStr ? new Date(fixtureDateStr) : null;

    // Normalize a team name for comparison: lowercase, strip accents, keep alphanum
    const normalize = (s: string) =>
      s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]/g, "");

    const normHome = normalize(homeTeamName);
    const normAway = normalize(awayTeamName);

    // Require both home AND away teams to match (4-char prefix overlap in either direction)
    // AND kickoff within ±2 hours of the fixture date (if available)
    const candidates = dbMatches.filter((m) => {
      const mHome = normalize(m.homeTeam);
      const mAway = normalize(m.awayTeam);
      const homeMatch =
        (normHome.length >= 4 && mHome.includes(normHome.slice(0, 4))) ||
        (mHome.length >= 4 && normHome.includes(mHome.slice(0, 4)));
      const awayMatch =
        (normAway.length >= 4 && mAway.includes(normAway.slice(0, 4))) ||
        (mAway.length >= 4 && normAway.includes(mAway.slice(0, 4)));
      if (!homeMatch || !awayMatch) return false;
      if (!fixtureDate) return true;
      const diff = Math.abs(m.kickoffUtc.getTime() - fixtureDate.getTime());
      return diff <= 2 * 60 * 60 * 1000;
    });

    if (candidates.length === 1) {
      const dbMatch = candidates[0];
      const wasFinished = dbMatch.status === "finished";
      const becomesFinished = status === "finished" && homeScore !== null && awayScore !== null;

      await db
        .update(matchesTable)
        .set({ homeScore, awayScore, status })
        .where(eq(matchesTable.id, dbMatch.id));

      if (!wasFinished && becomesFinished) {
        finalizeMatch({
          id: dbMatch.id,
          homeTeam: dbMatch.homeTeam,
          awayTeam: dbMatch.awayTeam,
          homeScore: homeScore as number,
          awayScore: awayScore as number,
        }).catch((err) =>
          logger.error({ err, matchId: dbMatch.id }, "syncLiveScores: finalizeMatch failed"),
        );
      }
    } else if (candidates.length > 1) {
      logger.warn(
        { homeTeamName, awayTeamName, candidates: candidates.map((c) => c.id) },
        "syncLiveScores: ambiguous match — skipping update to avoid wrong-row overwrite",
      );
    }
  }
}

function startLiveScoreSync(): void {
  if (!process.env.API_FOOTBALL_KEY) return;
  if (syncTimer) return;
  syncLiveScores().catch((err) => logger.error({ err }, "syncLiveScores initial run failed"));
  syncTimer = setInterval(() => {
    syncLiveScores().catch((err) => logger.error({ err }, "syncLiveScores interval failed"));
  }, 60 * 1000);
}

startLiveScoreSync();

router.get("/matches", async (req: Request, res: Response): Promise<void> => {
  try {
    const { group, stage, team, upcoming } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [];
    if (group) conditions.push(eq(matchesTable.group, group));
    if (stage) conditions.push(eq(matchesTable.stage, stage));
    if (team) {
      conditions.push(sql`(${matchesTable.homeTeam} ILIKE ${`%${team}%`} OR ${matchesTable.awayTeam} ILIKE ${`%${team}%`})` as any);
    }
    if (upcoming === "true") {
      conditions.push(gte(matchesTable.kickoffUtc, new Date()));
    }
    const matches = conditions.length > 0
      ? await db.select().from(matchesTable).where(and(...conditions)).orderBy(matchesTable.kickoffUtc)
      : await db.select().from(matchesTable).orderBy(matchesTable.kickoffUtc);
    res.json(matches.map(formatMatch));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

router.get("/matches/today", async (_req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const matches = await db.select().from(matchesTable)
      .where(and(gte(matchesTable.kickoffUtc, now), sql`${matchesTable.kickoffUtc} < ${tomorrow}`))
      .orderBy(matchesTable.kickoffUtc)
      .limit(10);
    res.json(matches.map(formatMatch));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch today matches" });
  }
});

router.get("/matches/groups", async (_req: Request, res: Response): Promise<void> => {
  try {
    const matches = await db.select().from(matchesTable)
      .where(sql`${matchesTable.group} IS NOT NULL`)
      .orderBy(matchesTable.kickoffUtc);
    const groups: Record<string, any[]> = {};
    for (const m of matches) {
      if (!m.group) continue;
      if (!groups[m.group]) groups[m.group] = [];
      groups[m.group].push(m);
    }
    const standings = Object.entries(groups).map(([group, gMatches]) => {
      const teams: Record<string, any> = {};
      for (const m of gMatches) {
        if (!teams[m.homeTeam]) teams[m.homeTeam] = { team: m.homeTeam, flag: m.homeFlag, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0, status: "active" };
        if (!teams[m.awayTeam]) teams[m.awayTeam] = { team: m.awayTeam, flag: m.awayFlag, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0, status: "active" };
        if (m.homeScore !== null && m.awayScore !== null) {
          teams[m.homeTeam].played++; teams[m.awayTeam].played++;
          teams[m.homeTeam].goalsFor += m.homeScore; teams[m.homeTeam].goalsAgainst += m.awayScore;
          teams[m.awayTeam].goalsFor += m.awayScore; teams[m.awayTeam].goalsAgainst += m.homeScore;
          if (m.homeScore > m.awayScore) { teams[m.homeTeam].won++; teams[m.homeTeam].points += 3; teams[m.awayTeam].lost++; }
          else if (m.homeScore < m.awayScore) { teams[m.awayTeam].won++; teams[m.awayTeam].points += 3; teams[m.homeTeam].lost++; }
          else { teams[m.homeTeam].drawn++; teams[m.homeTeam].points++; teams[m.awayTeam].drawn++; teams[m.awayTeam].points++; }
        }
      }
      return { group, teams: Object.values(teams).sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst)) };
    });
    res.json(standings.sort((a, b) => a.group.localeCompare(b.group)));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch group standings" });
  }
});

router.get("/matches/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, id));
    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }
    res.json(formatMatch(match));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch match" });
  }
});

function formatMatch(m: typeof matchesTable.$inferSelect) {
  return {
    id: m.id,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    homeFlag: m.homeFlag,
    awayFlag: m.awayFlag,
    group: m.group,
    stage: m.stage,
    stadium: m.stadium,
    city: m.city,
    country: m.country,
    kickoffUtc: m.kickoffUtc.toISOString(),
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    status: m.status,
    odds: { home: m.oddsHome, draw: m.oddsDraw, away: m.oddsAway },
  };
}

export default router;
