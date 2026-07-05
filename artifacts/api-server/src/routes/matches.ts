import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { matchesTable, fetchWorldCup2026Matches } from "@workspace/db";
import { eq, and, gte, sql, isNull } from "drizzle-orm";
import { logger } from "../lib/logger";
import { finalizeMatch } from "../lib/matchFinalization";

const router = Router();

// ── Real schedule + live results sync ─────────────────────────────────────────
// Pulls the full FIFA World Cup 2026 schedule and results from the public
// fixturedownload.com feed and upserts them into the matches table, keyed by the
// stable feed MatchNumber so match ids (and any user predictions on them) stay
// intact across syncs. Runs at startup and every few minutes.

let syncTimer: ReturnType<typeof setInterval> | null = null;

async function syncSchedule(): Promise<void> {
  let rows;
  try {
    rows = await fetchWorldCup2026Matches();
  } catch (err) {
    logger.error({ err }, "syncSchedule: failed to fetch schedule feed");
    return;
  }

  // Self-heal: remove any legacy rows without a stable matchNumber (e.g. the
  // old fictional fixtures). We only do this once we have real feed data in
  // hand, so a feed outage never wipes existing matches. These legacy rows have
  // no stable identity and cannot be reconciled against the real schedule;
  // leaving them would cause duplicate inserts instead of in-place updates.
  const purged = await db
    .delete(matchesTable)
    .where(isNull(matchesTable.matchNumber))
    .returning({ id: matchesTable.id });
  if (purged.length > 0) {
    logger.info(
      { count: purged.length },
      "syncSchedule: removed legacy matches without matchNumber",
    );
  }

  const existing = await db.select().from(matchesTable);
  const byNumber = new Map<number, (typeof existing)[number]>();
  for (const m of existing) {
    if (m.matchNumber !== null) byNumber.set(m.matchNumber, m);
  }

  for (const row of rows) {
    const prev = byNumber.get(row.matchNumber);
    const becomesFinished =
      row.status === "finished" && row.homeScore !== null && row.awayScore !== null;

    if (!prev) {
      const [inserted] = await db.insert(matchesTable).values(row).returning();
      if (inserted && becomesFinished) {
        finalizeMatch({
          id: inserted.id,
          homeTeam: inserted.homeTeam,
          awayTeam: inserted.awayTeam,
          homeScore: inserted.homeScore as number,
          awayScore: inserted.awayScore as number,
        }).catch((err) =>
          logger.error({ err, matchId: inserted.id }, "syncSchedule: finalizeMatch failed"),
        );
      }
      continue;
    }

    // Update everything except the (decorative) odds, which we keep stable.
    await db
      .update(matchesTable)
      .set({
        homeTeam: row.homeTeam,
        awayTeam: row.awayTeam,
        homeFlag: row.homeFlag,
        awayFlag: row.awayFlag,
        group: row.group,
        stage: row.stage,
        stadium: row.stadium,
        city: row.city,
        country: row.country,
        kickoffUtc: row.kickoffUtc,
        homeScore: row.homeScore,
        awayScore: row.awayScore,
        status: row.status,
      })
      .where(eq(matchesTable.id, prev.id));

    if (prev.status !== "finished" && becomesFinished) {
      finalizeMatch({
        id: prev.id,
        homeTeam: row.homeTeam,
        awayTeam: row.awayTeam,
        homeScore: row.homeScore as number,
        awayScore: row.awayScore as number,
      }).catch((err) =>
        logger.error({ err, matchId: prev.id }, "syncSchedule: finalizeMatch failed"),
      );
    }
  }
}

function startScheduleSync(): void {
  if (syncTimer) return;
  syncSchedule().catch((err) => logger.error({ err }, "syncSchedule initial run failed"));
  syncTimer = setInterval(() => {
    syncSchedule().catch((err) => logger.error({ err }, "syncSchedule interval failed"));
  }, 5 * 60 * 1000);
}

startScheduleSync();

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
