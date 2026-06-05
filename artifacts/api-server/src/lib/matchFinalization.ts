import { db } from "@workspace/db";
import { predictionsTable, matchesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getIo } from "../socket";
import { logger } from "./logger";

export interface FinalizedMatch {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
}

/**
 * Recalculate all predictions for a finished match, award points,
 * and emit a `match_result` Socket.io event.
 *
 * Safe to call multiple times — predictions that already have the correct
 * points will simply be overwritten with the same values (idempotent).
 *
 * Points:
 *   - 1 pt  — correct outcome (home / draw / away)
 *   - 3 pts — correct outcome AND exact score
 */
export async function finalizeMatch(match: FinalizedMatch): Promise<void> {
  const { id: matchId, homeTeam, awayTeam, homeScore, awayScore } = match;

  const outcome =
    homeScore > awayScore ? "home" : homeScore < awayScore ? "away" : "draw";

  const predictions = await db
    .select()
    .from(predictionsTable)
    .where(eq(predictionsTable.matchId, matchId));

  for (const pred of predictions) {
    const isCorrect = pred.pick === outcome;
    let points = isCorrect ? 1 : 0;
    if (
      isCorrect &&
      pred.homeScore !== null &&
      pred.awayScore !== null &&
      pred.homeScore === homeScore &&
      pred.awayScore === awayScore
    ) {
      points = 3;
    }
    await db
      .update(predictionsTable)
      .set({ isCorrect, points })
      .where(eq(predictionsTable.id, pred.id));
  }

  logger.info(
    { matchId, homeScore, awayScore, predictionsUpdated: predictions.length },
    "matchFinalization: predictions recalculated",
  );

  const io = getIo();
  if (io) {
    const payload = { matchId, homeScore, awayScore, status: "finished", homeTeam, awayTeam };
    io.to(`match:${matchId}`).emit("match_result", payload);
    io.emit("match_result", payload);
  }
}
