import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { eventsTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreateEventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(5000),
  sport: z.string().min(1).max(100),
  surface: z.string().min(1).max(100),
  location: z.string().min(1).max(200),
  country: z.string().min(2).max(100),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  endDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).optional().nullable(),
  organizerName: z.string().max(200).optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
  website: z.string().url().optional().nullable(),
});

const PatchEventSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(5000).optional(),
  sport: z.string().min(1).max(100).optional(),
  surface: z.string().min(1).max(100).optional(),
  location: z.string().min(1).max(200).optional(),
  country: z.string().min(2).max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().nullable().optional(),
  organizerName: z.string().max(200).nullable().optional(),
  contactEmail: z.string().email().nullable().optional(),
  website: z.string().url().nullable().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  isPinned: z.boolean().optional(),
});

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
  } catch {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

router.post("/events", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateEventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const { title, description, sport, surface, location, country, startDate, endDate, organizerName, contactEmail, website } = parsed.data;
    const [event] = await db.insert(eventsTable).values({
      title, description, sport, surface, location, country,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      organizerName: organizerName ?? null,
      contactEmail: contactEmail ?? null,
      website: website ?? null,
      status: "pending",
    }).returning();
    res.status(201).json(formatEvent(event));
  } catch {
    res.status(500).json({ error: "Failed to create event" });
  }
});

router.get("/events/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
    if (!event) { res.status(404).json({ error: "Event not found" }); return; }
    res.json(formatEvent(event));
  } catch {
    res.status(500).json({ error: "Failed to fetch event" });
  }
});

router.patch("/events/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchEventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const updates: Record<string, unknown> = {};
    const d = parsed.data;
    if (d.title !== undefined) updates.title = d.title;
    if (d.description !== undefined) updates.description = d.description;
    if (d.sport !== undefined) updates.sport = d.sport;
    if (d.surface !== undefined) updates.surface = d.surface;
    if (d.location !== undefined) updates.location = d.location;
    if (d.country !== undefined) updates.country = d.country;
    if (d.startDate !== undefined) updates.startDate = new Date(d.startDate);
    if (d.endDate !== undefined) updates.endDate = d.endDate ? new Date(d.endDate) : null;
    if (d.organizerName !== undefined) updates.organizerName = d.organizerName;
    if (d.contactEmail !== undefined) updates.contactEmail = d.contactEmail;
    if (d.website !== undefined) updates.website = d.website;
    if (d.status !== undefined) updates.status = d.status;
    if (d.isPinned !== undefined) updates.isPinned = d.isPinned;
    const [event] = await db.update(eventsTable).set(updates as any).where(eq(eventsTable.id, id)).returning();
    if (!event) { res.status(404).json({ error: "Event not found" }); return; }
    res.json(formatEvent(event));
  } catch {
    res.status(500).json({ error: "Failed to update event" });
  }
});

router.delete("/events/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(eventsTable).where(eq(eventsTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Event not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete event" });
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
