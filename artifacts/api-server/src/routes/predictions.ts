import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { predictionsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, getClerkUserId, getClerkDisplayName } from "../middlewares/requireAuth";

const router = Router();

router.get("/predictions", async (req: Request, res: Response): Promise<void> => {
  try {
    const { matchId, userId } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [];
    if (matchId) conditions.push(eq(predictionsTable.matchId, parseInt(matchId)));
    if (userId) conditions.push(eq(predictionsTable.userId, userId));
    const predictions = conditions.length > 0
      ? await db.select().from(predictionsTable).where(and(...conditions)).orderBy(desc(predictionsTable.createdAt))
      : await db.select().from(predictionsTable).orderBy(desc(predictionsTable.createdAt)).limit(50);
    res.json(predictions.map(formatPrediction));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch predictions" });
  }
});

router.post("/predictions", requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = getClerkUserId(req)!;
    const displayName = getClerkDisplayName(req);
    const { matchId, pick, homeScore, awayScore } = req.body;

    if (!matchId || !pick) {
      res.status(400).json({ error: "matchId and pick are required" });
      return;
    }

    const normalizedPick = String(pick).toLowerCase();
    if (!["home", "draw", "away"].includes(normalizedPick)) {
      res.status(400).json({ error: "pick must be one of: home, draw, away" });
      return;
    }

    const [pred] = await db.insert(predictionsTable).values({
      matchId: parseInt(matchId),
      userId,
      userDisplayName: displayName,
      pick: normalizedPick,
      homeScore: homeScore != null ? parseInt(homeScore) : null,
      awayScore: awayScore != null ? parseInt(awayScore) : null,
    }).returning();

    res.status(201).json(formatPrediction(pred));
  } catch (e) {
    res.status(500).json({ error: "Failed to create prediction" });
  }
});

router.get("/predictions/leaderboard", async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt((req.query.limit as string) || "20");
    const rows = await db.select({
      userId: predictionsTable.userId,
      displayName: predictionsTable.userDisplayName,
      totalPoints: sql<number>`COALESCE(SUM(${predictionsTable.points}), 0)`,
      correctPredictions: sql<number>`COUNT(*) FILTER (WHERE ${predictionsTable.isCorrect} = true)`,
      totalPredictions: sql<number>`COUNT(*)`,
    }).from(predictionsTable)
      .groupBy(predictionsTable.userId, predictionsTable.userDisplayName)
      .orderBy(sql`SUM(${predictionsTable.points}) DESC NULLS LAST`)
      .limit(limit);
    res.json(rows.map((r, i) => ({
      rank: i + 1,
      userId: r.userId,
      displayName: r.displayName,
      avatarUrl: null,
      totalPoints: Number(r.totalPoints),
      correctPredictions: Number(r.correctPredictions),
      totalPredictions: Number(r.totalPredictions),
      accuracy: Number(r.totalPredictions) > 0 ? Number(r.correctPredictions) / Number(r.totalPredictions) : 0,
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

router.get("/predictions/stats", async (req: Request, res: Response): Promise<void> => {
  try {
    const matchId = parseInt(req.query.matchId as string);
    if (!matchId) {
      res.status(400).json({ error: "matchId required" });
      return;
    }
    const rows = await db.select({
      pick: predictionsTable.pick,
      count: sql<number>`COUNT(*)`,
    }).from(predictionsTable).where(eq(predictionsTable.matchId, matchId)).groupBy(predictionsTable.pick);
    const stats = { matchId, homeVotes: 0, drawVotes: 0, awayVotes: 0, total: 0 };
    for (const r of rows) {
      if (r.pick === "home") stats.homeVotes = Number(r.count);
      if (r.pick === "draw") stats.drawVotes = Number(r.count);
      if (r.pick === "away") stats.awayVotes = Number(r.count);
    }
    stats.total = stats.homeVotes + stats.drawVotes + stats.awayVotes;
    res.json(stats);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch prediction stats" });
  }
});

function formatPrediction(p: typeof predictionsTable.$inferSelect) {
  return {
    id: p.id,
    matchId: p.matchId,
    userId: p.userId,
    userDisplayName: p.userDisplayName,
    pick: p.pick,
    homeScore: p.homeScore,
    awayScore: p.awayScore,
    isCorrect: p.isCorrect,
    points: p.points,
    createdAt: p.createdAt.toISOString(),
  };
}

export default router;
