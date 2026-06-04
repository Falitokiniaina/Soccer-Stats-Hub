import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const associationsTable = pgTable("associations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sport: text("sport").notNull(),
  region: text("region").notNull(),
  country: text("country").notNull(),
  description: text("description").notNull(),
  contactEmail: text("contact_email"),
  website: text("website"),
  logoUrl: text("logo_url"),
  memberCount: integer("member_count"),
  status: text("status").notNull().default("approved"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAssociationSchema = createInsertSchema(associationsTable).omit({ id: true, createdAt: true, status: true, logoUrl: true });
export type InsertAssociation = z.infer<typeof insertAssociationSchema>;
export type Association = typeof associationsTable.$inferSelect;
