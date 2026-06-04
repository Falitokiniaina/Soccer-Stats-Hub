import { pgTable, serial, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  userId: text("user_id").notNull(),
  userDisplayName: text("user_display_name").notNull().default("Anonyme"),
  pick: text("pick").notNull(), // 'home' | 'draw' | 'away'
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  isCorrect: boolean("is_correct"),
  points: integer("points").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({ id: true, createdAt: true, isCorrect: true, points: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
