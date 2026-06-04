import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { chatMessagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/chat/messages", async (req: Request, res: Response): Promise<void> => {
  try {
    const { room, limit = "50" } = req.query as Record<string, string>;
    if (!room) {
      res.status(400).json({ error: "room required" });
      return;
    }
    const messages = await db.select().from(chatMessagesTable)
      .where(eq(chatMessagesTable.room, room))
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(parseInt(limit));
    res.json(messages.reverse().map(m => ({
      id: m.id, room: m.room, userId: m.userId, displayName: m.displayName,
      avatarUrl: m.avatarUrl, content: m.content, emoji: m.emoji,
      createdAt: m.createdAt.toISOString(),
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch chat messages" });
  }
});

export default router;
