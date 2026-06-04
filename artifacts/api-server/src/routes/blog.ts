import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { blogArticlesTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

router.get("/blog", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, limit = "20" } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [sql`${blogArticlesTable.publishedAt} IS NOT NULL` as any];
    if (sport) conditions.push(eq(blogArticlesTable.sport, sport));
    const articles = await db.select().from(blogArticlesTable)
      .where(and(...conditions))
      .orderBy(desc(blogArticlesTable.publishedAt))
      .limit(parseInt(limit));
    res.json(articles.map(formatArticle));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch blog articles" });
  }
});

router.post("/blog", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, excerpt, content, sport, imageUrl, authorName, tags } = req.body;
    if (!title || !excerpt || !content || !authorName) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now();
    const [article] = await db.insert(blogArticlesTable).values({
      title, slug, excerpt, content,
      sport: sport || null,
      imageUrl: imageUrl || null,
      authorName,
      tags: tags || [],
      publishedAt: new Date(),
    }).returning();
    res.status(201).json(formatArticle(article));
  } catch (e) {
    res.status(500).json({ error: "Failed to create article" });
  }
});

router.get("/blog/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    const [article] = await db.select().from(blogArticlesTable).where(eq(blogArticlesTable.id, id));
    if (!article) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    res.json(formatArticle(article));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch article" });
  }
});

router.patch("/blog/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    const { title, excerpt, content, sport, imageUrl, tags, publishedAt } = req.body;
    const updates: Record<string, unknown> = {};
    if (title !== undefined) updates.title = title;
    if (excerpt !== undefined) updates.excerpt = excerpt;
    if (content !== undefined) updates.content = content;
    if (sport !== undefined) updates.sport = sport;
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;
    if (tags !== undefined) updates.tags = tags;
    if (publishedAt !== undefined) updates.publishedAt = publishedAt ? new Date(publishedAt) : null;
    const [article] = await db.update(blogArticlesTable)
      .set(updates as any)
      .where(eq(blogArticlesTable.id, id))
      .returning();
    if (!article) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    res.json(formatArticle(article));
  } catch (e) {
    res.status(500).json({ error: "Failed to update article" });
  }
});

function formatArticle(a: typeof blogArticlesTable.$inferSelect) {
  return {
    id: a.id, title: a.title, slug: a.slug, excerpt: a.excerpt, content: a.content,
    sport: a.sport, imageUrl: a.imageUrl, authorName: a.authorName,
    tags: a.tags || [],
    publishedAt: a.publishedAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
  };
}

export default router;
