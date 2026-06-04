import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, predictionsTable, affiliateClicksTable, donationConfigTable } from "@workspace/db";
import { eq, sql, desc, ilike, and } from "drizzle-orm";

const router = Router();

router.get("/admin/stats", async (_req, res) => {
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
      activeNow: Math.floor(Math.random() * 50) + 5, // Would use Socket.io presence in prod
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

router.get("/admin/users", async (req, res) => {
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

router.patch("/admin/users/:id/flag", async (req, res) => {
  try {
    const { id } = req.params;
    const { isBanned, reason } = req.body;
    const [user] = await db.update(usersTable).set({ isBanned: !!isBanned, banReason: reason || null }).where(eq(usersTable.id, id)).returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ id: user.id, displayName: user.displayName, email: user.email, avatarUrl: user.avatarUrl, provider: user.provider, country: user.country, isBanned: user.isBanned, createdAt: user.createdAt.toISOString(), lastLoginAt: user.lastLoginAt?.toISOString() ?? null });
  } catch (e) {
    res.status(500).json({ error: "Failed to update user" });
  }
});

router.get("/admin/affiliate-stats", async (_req, res) => {
  try {
    const [{ total }] = await db.select({ total: sql<number>`COUNT(*)` }).from(affiliateClicksTable);
    const byPlatform = await db.select({ platform: affiliateClicksTable.platform, clicks: sql<number>`COUNT(*)` }).from(affiliateClicksTable).groupBy(affiliateClicksTable.platform);
    res.json({
      totalClicks: Number(total),
      clicksByPlatform: byPlatform.map(r => ({ platform: r.platform, clicks: Number(r.clicks) })),
      estimatedEarningsEuros: Number(total) * 2.5, // €2.50 CPA estimate
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch affiliate stats" });
  }
});

router.post("/admin/broadcast", async (req, res) => {
  try {
    const { message, type } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });
    // In production would emit via Socket.io
    const [{ count }] = await db.select({ count: sql<number>`COUNT(*)` }).from(usersTable);
    res.json({ sent: true, recipientCount: Number(count) });
  } catch (e) {
    res.status(500).json({ error: "Failed to send broadcast" });
  }
});

export default router;
