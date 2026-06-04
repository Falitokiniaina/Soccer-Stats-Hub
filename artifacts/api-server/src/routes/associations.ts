import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { associationsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/associations", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, region, search } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [eq(associationsTable.status, "approved")];
    if (sport) conditions.push(eq(associationsTable.sport, sport));
    if (region) conditions.push(eq(associationsTable.region, region));
    if (search) {
      conditions.push(sql`(${associationsTable.name} ILIKE ${`%${search}%`} OR ${associationsTable.description} ILIKE ${`%${search}%`})` as any);
    }
    const list = await db.select().from(associationsTable).where(and(...conditions));
    res.json(list.map(a => ({
      id: a.id, name: a.name, sport: a.sport, region: a.region, country: a.country,
      description: a.description, contactEmail: a.contactEmail, website: a.website,
      logoUrl: a.logoUrl, memberCount: a.memberCount, status: a.status,
      createdAt: a.createdAt.toISOString(),
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch associations" });
  }
});

router.post("/associations", requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, sport, region, country, description, contactEmail, website, memberCount } = req.body;
    if (!name || !sport || !region || !country || !description) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const [assoc] = await db.insert(associationsTable).values({
      name, sport, region, country, description,
      contactEmail: contactEmail || null,
      website: website || null,
      memberCount: memberCount ? parseInt(memberCount) : null,
      status: "pending",
    }).returning();
    res.status(201).json({ ...assoc, createdAt: assoc.createdAt.toISOString() });
  } catch (e) {
    res.status(500).json({ error: "Failed to create association" });
  }
});

export default router;
