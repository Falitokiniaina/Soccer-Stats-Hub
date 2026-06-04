import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { affiliateClicksTable } from "@workspace/db";

const router = Router();

router.post("/affiliate/click", async (req: Request, res: Response): Promise<void> => {
  try {
    const { platform, matchId, userId } = req.body;
    if (!platform) {
      res.status(400).json({ error: "platform required" });
      return;
    }
    const [click] = await db.insert(affiliateClicksTable).values({
      platform,
      matchId: matchId ? parseInt(matchId) : null,
      userId: userId || null,
    }).returning();
    res.status(201).json({
      id: click.id, platform: click.platform, matchId: click.matchId,
      userId: click.userId, createdAt: click.createdAt.toISOString(),
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to track click" });
  }
});

export default router;
