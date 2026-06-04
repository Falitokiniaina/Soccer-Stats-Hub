import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { usersTable, predictionsTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";
import { requireAuth, getClerkUserId } from "../middlewares/requireAuth";

const router = Router();

const PatchProfileSchema = z.object({
  displayName: z.string().min(2).max(50).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  bio: z.string().max(300).optional().nullable(),
  favoriteSport: z.string().max(100).optional().nullable(),
  nationality: z.string().max(100).optional().nullable(),
});

router.get("/user/profile", requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = getClerkUserId(req)!;
    const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, userId));
    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }

    // Aggregate prediction stats from DB
    const [stats] = await db.select({
      totalPredictions: count(),
      correctPredictions: sql<number>`COUNT(*) FILTER (WHERE ${predictionsTable.isCorrect} = true)`,
      totalPoints: sql<number>`COALESCE(SUM(${predictionsTable.points}), 0)`,
    }).from(predictionsTable).where(eq(predictionsTable.userId, userId));

    const totalPredictions = Number(stats?.totalPredictions ?? 0);
    const correctPredictions = Number(stats?.correctPredictions ?? 0);
    const totalPoints = Number(stats?.totalPoints ?? 0);
    const accuracy = totalPredictions > 0 ? correctPredictions / totalPredictions : 0;

    // Badge system based on accuracy (requires >=5 predictions)
    const badge = computeBadge(accuracy, totalPredictions);

    res.json({
      userId: user.clerkId,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl ?? null,
      bio: (user as any).bio ?? null,
      favoriteSport: (user as any).favoriteSport ?? null,
      nationality: (user as any).nationality ?? null,
      createdAt: user.createdAt.toISOString(),
      stats: {
        totalPredictions,
        correctPredictions,
        totalPoints,
        accuracy,
        badge,
      },
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

router.patch("/user/profile", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const userId = getClerkUserId(req)!;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    const d = parsed.data;
    if (d.displayName !== undefined) updates.displayName = d.displayName;
    if (d.avatarUrl !== undefined) updates.avatarUrl = d.avatarUrl;
    if (d.bio !== undefined) updates["bio"] = d.bio;
    if (d.favoriteSport !== undefined) updates["favoriteSport"] = d.favoriteSport;
    if (d.nationality !== undefined) updates["nationality"] = d.nationality;

    const [user] = await db.update(usersTable)
      .set(updates as any)
      .where(eq(usersTable.clerkId, userId))
      .returning();

    if (!user) {
      res.status(404).json({ error: "User profile not found" });
      return;
    }
    res.json({ userId: user.clerkId, displayName: user.displayName, avatarUrl: user.avatarUrl ?? null });
  } catch {
    res.status(500).json({ error: "Failed to update user profile" });
  }
});

function computeBadge(accuracy: number, total: number): string {
  if (total < 5) return "Recrue";
  if (accuracy >= 0.8) return "Légendaire";
  if (accuracy >= 0.65) return "Expert";
  if (accuracy >= 0.5) return "Analyste";
  if (accuracy >= 0.35) return "Débutant";
  return "Apprenti";
}

export default router;
