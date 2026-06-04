import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import app from "./app";
import { logger } from "./lib/logger";
import { db } from "@workspace/db";
import { chatMessagesTable } from "@workspace/db";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error("PORT environment variable is required but was not provided.");
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  path: "/ws/socket.io",
});

// Track active connections per room
const roomPresence: Record<string, Set<string>> = {};

io.on("connection", (socket) => {
  logger.info({ socketId: socket.id }, "Socket connected");
  let currentRoom: string | null = null;

  socket.on("join_room", (room: string) => {
    if (currentRoom) {
      socket.leave(currentRoom);
      roomPresence[currentRoom]?.delete(socket.id);
    }
    currentRoom = room;
    socket.join(room);
    if (!roomPresence[room]) roomPresence[room] = new Set();
    roomPresence[room].add(socket.id);
    io.to(room).emit("presence_update", { count: roomPresence[room].size });
  });

  socket.on("chat_message", async (data: { room: string; userId: string; displayName: string; avatarUrl?: string; content: string; emoji?: string }) => {
    try {
      const [msg] = await db.insert(chatMessagesTable).values({
        room: data.room,
        userId: data.userId,
        displayName: data.displayName,
        avatarUrl: data.avatarUrl || null,
        content: data.content.slice(0, 500),
        emoji: data.emoji || null,
      }).returning();
      io.to(data.room).emit("new_message", {
        id: msg.id, room: msg.room, userId: msg.userId, displayName: msg.displayName,
        avatarUrl: msg.avatarUrl, content: msg.content, emoji: msg.emoji,
        createdAt: msg.createdAt.toISOString(),
      });
    } catch (e) {
      logger.error({ err: e }, "Failed to save chat message");
    }
  });

  socket.on("disconnect", () => {
    if (currentRoom && roomPresence[currentRoom]) {
      roomPresence[currentRoom].delete(socket.id);
      io.to(currentRoom).emit("presence_update", { count: roomPresence[currentRoom].size });
    }
    logger.info({ socketId: socket.id }, "Socket disconnected");
  });
});

httpServer.listen(port, (err?: Error) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port }, "Server listening with Socket.io");
});
