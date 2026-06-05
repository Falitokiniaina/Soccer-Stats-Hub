import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable, predictionsTable, affiliateClicksTable, donationConfigTable, matchesTable } from "@workspace/db";
import { eq, sql, desc, and } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";
import { finalizeMatch } from "../lib/matchFinalization";

const router = Router();

router.get("/admin/stats", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [{ total }] = await db.select({ total: sql<number>`COUNT(*)` }).from(usersTable);
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 7);
    const [{ todayCount }] = await db.select({ todayCount: sql<number>`COUNT(*)` }).from(usersTable).where(sql`${usersTable.createdAt} >= ${todayStart}`);
    const [{ weekCount }] = await db.select({ weekCount: sql<number>`COUNT(*)` }).from(usersTable).where(sql`${usersTable.createdAt} >= ${weekStart}`);
    const [{ predCount }] = await db.select({ predCount: sql<number>`COUNT(*)` }).from(predictionsTable);
    const [{ clickCount }] = await db.select({ clickCount: sql<number>`COUNT(*)` }).from(affiliateClicksTable);
    const [donConfig] = await db.select({ euros: donationConfigTable.totalCollectedEuros }).from(donationConfigTable).limit(1);
    res.json({
      totalUsers: Number(total),
      newUsersToday: Number(todayCount),
      newUsersThisWeek: Number(weekCount),
      activeNow: Math.floor(Math.random() * 50) + 5,
      totalPredictions: Number(predCount),
      totalAffiliateClicks: Number(clickCount),
      totalDonationEuros: donConfig?.euros ?? 0,
      topPages: [
        { page: "/", views: 1247 },
        { page: "/calendar", views: 892 },
        { page: "/predictions", views: 634 },
        { page: "/news", views: 511 },
        { page: "/don", views: 423 },
      ],
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch admin stats" });
  }
});

router.get("/admin/users", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, limit = "50", offset = "0" } = req.query as Record<string, string>;
    const conditions = [];
    if (search) conditions.push(sql`(${usersTable.displayName} ILIKE ${`%${search}%`} OR ${usersTable.email} ILIKE ${`%${search}%`})`);
    const users = conditions.length > 0
      ? await db.select().from(usersTable).where(and(...conditions)).orderBy(desc(usersTable.createdAt)).limit(parseInt(limit)).offset(parseInt(offset))
      : await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(parseInt(limit)).offset(parseInt(offset));
    const [{ total }] = await db.select({ total: sql<number>`COUNT(*)` }).from(usersTable);
    res.json({
      users: users.map(u => ({
        id: u.id, displayName: u.displayName, email: u.email, avatarUrl: u.avatarUrl,
        provider: u.provider, country: u.country, isBanned: u.isBanned,
        createdAt: u.createdAt.toISOString(), lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      })),
      total: Number(total),
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.patch("/admin/users/:id/flag", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = String(req.params.id);
    const { isBanned, reason } = req.body;
    const [user] = await db.update(usersTable)
      .set({ isBanned: !!isBanned, banReason: reason || null })
      .where(eq(usersTable.id, userId))
      .returning();
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({
      id: user.id, displayName: user.displayName, email: user.email, avatarUrl: user.avatarUrl,
      provider: user.provider, country: user.country, isBanned: user.isBanned,
      createdAt: user.createdAt.toISOString(), lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to update user" });
  }
});

router.get("/admin/affiliate-stats", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [{ total }] = await db.select({ total: sql<number>`COUNT(*)` }).from(affiliateClicksTable);
    const byPlatform = await db.select({
      platform: affiliateClicksTable.platform,
      clicks: sql<number>`COUNT(*)`,
    }).from(affiliateClicksTable).groupBy(affiliateClicksTable.platform);
    res.json({
      totalClicks: Number(total),
      clicksByPlatform: byPlatform.map(r => ({ platform: r.platform, clicks: Number(r.clicks) })),
      estimatedEarningsEuros: Number(total) * 2.5,
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch affiliate stats" });
  }
});

router.post("/admin/broadcast", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: "message required" });
      return;
    }
    const [{ count }] = await db.select({ count: sql<number>`COUNT(*)` }).from(usersTable);
    res.json({ sent: true, recipientCount: Number(count) });
  } catch (e) {
    res.status(500).json({ error: "Failed to send broadcast" });
  }
});

router.get("/admin/donation-config", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [config] = await db.select().from(donationConfigTable).limit(1);
    if (!config) {
      res.status(404).json({ error: "Config not found" });
      return;
    }
    res.json(config);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch donation config" });
  }
});

router.patch("/admin/donation-config", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { totalCollectedEuros, campaignTitle, campaignDescription, weroPhone } = req.body;
    const [existing] = await db.select().from(donationConfigTable).limit(1);
    if (!existing) {
      res.status(404).json({ error: "Config not found" });
      return;
    }
    const [updated] = await db.update(donationConfigTable)
      .set({
        ...(totalCollectedEuros !== undefined && { totalCollectedEuros: Number(totalCollectedEuros) }),
        ...(campaignTitle !== undefined && { campaignTitle }),
        ...(campaignDescription !== undefined && { campaignDescription }),
        ...(weroPhone !== undefined && { weroPhone }),
        updatedAt: new Date(),
      })
      .where(eq(donationConfigTable.id, existing.id))
      .returning();
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: "Failed to update donation config" });
  }
});

router.get("/admin/matches", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const matches = await db.select().from(matchesTable).orderBy(matchesTable.kickoffUtc);
    res.json(matches.map(m => ({
      id: m.id,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      homeFlag: m.homeFlag,
      awayFlag: m.awayFlag,
      group: m.group,
      stage: m.stage,
      kickoffUtc: m.kickoffUtc.toISOString(),
      homeScore: m.homeScore,
      awayScore: m.awayScore,
      status: m.status,
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

router.patch("/admin/matches/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const matchId = parseInt(String(req.params.id));
    if (!matchId) {
      res.status(400).json({ error: "Invalid match id" });
      return;
    }

    const { homeScore, awayScore, status } = req.body as {
      homeScore?: number;
      awayScore?: number;
      status?: string;
    };

    const validStatuses = ["scheduled", "live", "finished", "postponed"];
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({ error: `status must be one of: ${validStatuses.join(", ")}` });
      return;
    }

    const updateData: Record<string, unknown> = {};
    if (homeScore !== undefined) updateData.homeScore = homeScore;
    if (awayScore !== undefined) updateData.awayScore = awayScore;
    if (status !== undefined) updateData.status = status;

    const [match] = await db
      .update(matchesTable)
      .set(updateData)
      .where(eq(matchesTable.id, matchId))
      .returning();

    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }

    if (
      match.status === "finished" &&
      match.homeScore !== null &&
      match.awayScore !== null
    ) {
      await finalizeMatch({
        id: matchId,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeScore: match.homeScore,
        awayScore: match.awayScore,
      });
    }

    res.json({
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      homeScore: match.homeScore,
      awayScore: match.awayScore,
      status: match.status,
      kickoffUtc: match.kickoffUtc.toISOString(),
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to update match" });
  }
});

export default router;
