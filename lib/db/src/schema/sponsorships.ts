import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sponsorshipsTable = pgTable("sponsorships", {
  id: serial("id").primaryKey(),
  eventOrAssociation: text("event_or_association").notNull(),
  sport: text("sport").notNull(),
  audienceSize: integer("audience_size"),
  packageDetails: text("package_details").notNull(),
  contactEmail: text("contact_email").notNull(),
  website: text("website"),
  logoUrl: text("logo_url"),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSponsorshipSchema = createInsertSchema(sponsorshipsTable).omit({ id: true, createdAt: true, status: true, logoUrl: true });
export type InsertSponsorship = z.infer<typeof insertSponsorshipSchema>;
export type Sponsorship = typeof sponsorshipsTable.$inferSelect;
