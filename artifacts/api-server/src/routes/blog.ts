import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { blogArticlesTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreateBlogSchema = z.object({
  title: z.string().min(3).max(300),
  excerpt: z.string().min(10).max(1000),
  content: z.string().min(20),
  sport: z.string().max(100).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  authorName: z.string().min(2).max(200),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

const PatchBlogSchema = z.object({
  title: z.string().min(3).max(300).optional(),
  excerpt: z.string().min(10).max(1000).optional(),
  content: z.string().min(20).optional(),
  sport: z.string().max(100).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  publishedAt: z.string().nullable().optional(),
});

router.get("/blog", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, limit = "20" } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [sql`${blogArticlesTable.publishedAt} IS NOT NULL` as any];
    if (sport) conditions.push(eq(blogArticlesTable.sport, sport));
    const articles = await db.select().from(blogArticlesTable)
      .where(and(...conditions))
      .orderBy(desc(blogArticlesTable.publishedAt))
      .limit(Math.min(parseInt(limit) || 20, 100));
    res.json(articles.map(formatArticle));
  } catch {
    res.status(500).json({ error: "Failed to fetch blog articles" });
  }
});

router.post("/blog", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateBlogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const { title, excerpt, content, sport, imageUrl, authorName, tags } = parsed.data;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now();
    const [article] = await db.insert(blogArticlesTable).values({
      title, slug, excerpt, content,
      sport: sport ?? null,
      imageUrl: imageUrl ?? null,
      authorName,
      tags: tags ?? [],
      publishedAt: new Date(),
    }).returning();
    res.status(201).json(formatArticle(article));
  } catch {
    res.status(500).json({ error: "Failed to create article" });
  }
});

router.get("/blog/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [article] = await db.select().from(blogArticlesTable).where(eq(blogArticlesTable.id, id));
    if (!article) { res.status(404).json({ error: "Article not found" }); return; }
    res.json(formatArticle(article));
  } catch {
    res.status(500).json({ error: "Failed to fetch article" });
  }
});

router.patch("/blog/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchBlogSchema.safeParse(req.body);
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
    if (d.excerpt !== undefined) updates.excerpt = d.excerpt;
    if (d.content !== undefined) updates.content = d.content;
    if (d.sport !== undefined) updates.sport = d.sport;
    if (d.imageUrl !== undefined) updates.imageUrl = d.imageUrl;
    if (d.tags !== undefined) updates.tags = d.tags;
    if (d.publishedAt !== undefined) updates.publishedAt = d.publishedAt ? new Date(d.publishedAt) : null;
    const [article] = await db.update(blogArticlesTable).set(updates as any).where(eq(blogArticlesTable.id, id)).returning();
    if (!article) { res.status(404).json({ error: "Article not found" }); return; }
    res.json(formatArticle(article));
  } catch {
    res.status(500).json({ error: "Failed to update article" });
  }
});

router.delete("/blog/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(blogArticlesTable).where(eq(blogArticlesTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Article not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete article" });
  }
});

function formatArticle(a: typeof blogArticlesTable.$inferSelect) {
  return {
    id: a.id, title: a.title, slug: a.slug, excerpt: a.excerpt, content: a.content,
    sport: a.sport, imageUrl: a.imageUrl, authorName: a.authorName,
    tags: a.tags ?? [],
    publishedAt: a.publishedAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
  };
}

export default router;
