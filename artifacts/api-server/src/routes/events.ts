import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { eventsTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/events", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, upcoming } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [eq(eventsTable.status, "approved")];
    if (sport) conditions.push(eq(eventsTable.sport, sport));
    if (upcoming === "true") conditions.push(gte(eventsTable.startDate, new Date()));
    const events = await db.select().from(eventsTable)
      .where(and(...conditions))
      .orderBy(eventsTable.startDate);
    res.json(events.map(formatEvent));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

router.post("/events", requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, sport, surface, location, country, startDate, endDate, organizerName, contactEmail, website } = req.body;
    if (!title || !description || !sport || !surface || !location || !country || !startDate) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const [event] = await db.insert(eventsTable).values({
      title, description, sport, surface, location, country,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      organizerName: organizerName || null,
      contactEmail: contactEmail || null,
      website: website || null,
      status: "pending",
    }).returning();
    res.status(201).json(formatEvent(event));
  } catch (e) {
    res.status(500).json({ error: "Failed to create event" });
  }
});

router.get("/events/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.json(formatEvent(event));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch event" });
  }
});

function formatEvent(e: typeof eventsTable.$inferSelect) {
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    sport: e.sport,
    surface: e.surface,
    location: e.location,
    country: e.country,
    startDate: e.startDate.toISOString(),
    endDate: e.endDate?.toISOString() ?? null,
    organizerName: e.organizerName,
    contactEmail: e.contactEmail,
    website: e.website,
    isPinned: e.isPinned,
    status: e.status,
    createdAt: e.createdAt.toISOString(),
  };
}

export default router;
