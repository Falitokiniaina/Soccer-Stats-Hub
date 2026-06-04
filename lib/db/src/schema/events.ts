import { pgTable, serial, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const eventsTable = pgTable("sport_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sport: text("sport").notNull(),
  surface: text("surface").notNull().default("land"), // land | water | river | air | indoor
  location: text("location").notNull(),
  country: text("country").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  organizerName: text("organizer_name"),
  contactEmail: text("contact_email"),
  website: text("website"),
  isPinned: boolean("is_pinned").notNull().default(false),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ id: true, createdAt: true, isPinned: true, status: true });
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type SportEvent = typeof eventsTable.$inferSelect;
