import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

interface ChatMessage {
  id: number;
  room: string;
  userId: string | null;
  displayName: string;
  avatarUrl: string | null;
  content: string;
  emoji: string | null;
  createdAt: string;
}

interface PresenceData {
  count: number;
}

interface SocketContextValue {
  connected: boolean;
  messages: ChatMessage[];
  presence: number;
  joinRoom: (room: string) => void;
  sendMessage: (room: string, content: string, emoji?: string) => void;
  clearMessages: () => void;
}

const SocketContext = createContext<SocketContextValue>({
  connected: false,
  messages: [],
  presence: 0,
  joinRoom: () => {},
  sendMessage: () => {},
  clearMessages: () => {},
});

export function SocketProvider({
  children,
  token,
  domain,
}: {
  children: React.ReactNode;
  token: string | null;
  domain: string;
}) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [presence, setPresence] = useState(0);

  useEffect(() => {
    if (!domain) return;

    const socket = io(`https://${domain}`, {
      path: "/ws/socket.io",
      auth: token ? { token } : {},
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("new_message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev.slice(-199), msg]);
    });

    socket.on("presence_update", (data: PresenceData) => {
      setPresence(data.count);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [domain, token]);

  const joinRoom = useCallback((room: string) => {
    socketRef.current?.emit("join_room", room);
  }, []);

  const sendMessage = useCallback((room: string, content: string, emoji?: string) => {
    socketRef.current?.emit("chat_message", { room, content, emoji });
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  return (
    <SocketContext.Provider value={{ connected, messages, presence, joinRoom, sendMessage, clearMessages }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
