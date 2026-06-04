import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { matchesTable } from "@workspace/db";
import { eq, and, gte, sql } from "drizzle-orm";

const router = Router();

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
