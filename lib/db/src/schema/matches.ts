import { pgTable, serial, text, integer, timestamp, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  matchNumber: integer("match_number").unique(),
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeFlag: text("home_flag").notNull().default("🏳"),
  awayFlag: text("away_flag").notNull().default("🏳"),
  group: text("group"),
  stage: text("stage").notNull(),
  stadium: text("stadium").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  kickoffUtc: timestamp("kickoff_utc").notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  status: text("status").notNull().default("scheduled"),
  oddsHome: real("odds_home"),
  oddsDraw: real("odds_draw"),
  oddsAway: real("odds_away"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({ id: true, createdAt: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
