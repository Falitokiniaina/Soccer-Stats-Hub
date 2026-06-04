import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const blogArticlesTable = pgTable("blog_articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  sport: text("sport"),
  imageUrl: text("image_url"),
  authorName: text("author_name").notNull(),
  tags: text("tags").array().notNull().default([]),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBlogArticleSchema = createInsertSchema(blogArticlesTable).omit({ id: true, createdAt: true, publishedAt: true });
export type InsertBlogArticle = z.infer<typeof insertBlogArticleSchema>;
export type BlogArticle = typeof blogArticlesTable.$inferSelect;
