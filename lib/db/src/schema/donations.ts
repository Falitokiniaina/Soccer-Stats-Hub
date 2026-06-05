import { pgTable, serial, text, real, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationConfigTable = pgTable("donation_config", {
  id: serial("id").primaryKey(),
  totalCollectedEuros: real("total_collected_euros").notNull().default(0),
  campaignTitle: text("campaign_title").notNull().default("Aidons les enfants malades à Madagascar"),
  campaignDescription: text("campaign_description").notNull().default("Des centaines d'enfants sont hospitalisés chaque année à Madagascar sans ressources suffisantes. Votre don finance des soins, des médicaments et du soutien pour ces enfants."),
  testimonials: text("testimonials").array().notNull().default([]),
  weroPhone: text("wero_phone").notNull().default("+33753334545"),
  iban: text("iban").notNull().default(""),
  bic: text("bic").notNull().default(""),
  showBankTransfer: boolean("show_bank_transfer").notNull().default(false),
  featuredPhotoUrl: text("featured_photo_url"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertDonationConfigSchema = createInsertSchema(donationConfigTable).omit({ id: true, updatedAt: true });
export type InsertDonationConfig = z.infer<typeof insertDonationConfigSchema>;
export type DonationConfig = typeof donationConfigTable.$inferSelect;
