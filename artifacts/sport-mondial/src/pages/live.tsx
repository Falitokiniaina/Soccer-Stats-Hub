import { useTranslation } from "react-i18next";
import { useEffect, useState, useRef } from "react";
import { useGetChatMessages } from "@workspace/api-client-react";
import { Send, Tv, Globe } from "lucide-react";
import { useAuth, useUser } from "@clerk/react";
import { io, type Socket } from "socket.io-client";

interface ChatMessage {
  id: number | string;
  room: string;
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
  content: string;
  emoji?: string | null;
  createdAt: string;
}

let _socket: Socket | null = null;
let _socketToken: string | null = null;

async function getOrCreateSocket(token: string | null): Promise<Socket> {
  if (_socket && _socketToken === token && _socket.connected) return _socket;

  if (_socket) {
    _socket.disconnect();
    _socket = null;
  }

  _socketToken = token;
  _socket = io("/", {
    path: "/ws/socket.io",
    transports: ["websocket", "polling"],
    auth: { token: token ?? "" },
  });
  return _socket;
}

export default function Live() {
  const { t } = useTranslation();
  const { user } = useUser();
  const { isSignedIn, getToken } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [input, setInput] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  const { data: initialMessages } = useGetChatMessages({ room: "live", limit: 50 });

  useEffect(() => {
    if (initialMessages && messages.length === 0) {
      setMessages(initialMessages as ChatMessage[]);
    }
  }, [initialMessages]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const token = isSignedIn ? await getToken() : null;
      if (cancelled) return;

      const sock = await getOrCreateSocket(token);
      if (cancelled) { sock.disconnect(); return; }

      setSocket(sock);
      sock.emit("join_room", "live");

      sock.on("new_message", (msg: ChatMessage) => {
        setMessages((prev) => [...prev, msg]);
      });

      sock.on("presence_update", ({ count }: { count: number }) => {
        setOnlineCount(count);
      });
    })();

    return () => {
      cancelled = true;
      if (_socket) {
        _socket.off("new_message");
        _socket.off("presence_update");
      }
    };
  }, [isSignedIn, getToken]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    socket.emit("chat_message", {
      room: "live",
      content: input.trim(),
    });
    setInput("");
  };

  const broadcasters = [
    { country: "France", channel: "TF1, beIN Sports" },
    { country: "USA", channel: "FOX, Telemundo" },
    { country: "Madagascar", channel: "ORTM" },
    { country: "Global", channel: "FIFA+" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 min-h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-3 h-3 rounded-full bg-secondary animate-pulse" />
        <h1 className="text-4xl font-display text-foreground">{t("nav.live")}</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 flex-1">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="aspect-video bg-black rounded-xl border border-border flex items-center justify-center flex-col shadow-2xl relative overflow-hidden group">
            <Tv className="w-16 h-16 text-foreground/20 mb-4 group-hover:scale-110 transition-transform" />
            <p className="text-muted-foreground font-medium z-10 text-center px-8">
              {t("live.stream_placeholder")}
            </p>
            <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-xl font-display text-foreground mb-4 flex items-center gap-2">
              <Globe className="text-primary" /> {t("live.where_to_watch")}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {broadcasters.map((b) => (
                <div key={b.country} className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                  <span className="text-muted-foreground">{b.country}</span>
                  <span className="font-bold text-foreground">{b.channel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl flex flex-col h-[600px] lg:h-auto">
          <div className="p-4 border-b border-border bg-sidebar rounded-t-xl font-display text-lg flex justify-between items-center">
            <span>{t("live.chat_title")}</span>
            {onlineCount > 0 && (
              <div className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                {onlineCount} {t("live.online")}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" ref={chatRef}>
            {messages.map((msg) => (
              <div key={msg.id} className="flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-sm text-accent">{msg.displayName}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="text-sm bg-white/5 p-2 rounded-lg rounded-tl-none w-fit max-w-[85%] text-foreground/90">
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-border bg-sidebar/50 rounded-b-xl">
            <div className="flex gap-2 mb-2">
              {["🔥", "🏆", "⚽", "❤️"].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setInput((prev) => prev + emoji)}
                  className="hover:bg-white/10 p-1 rounded transition-colors text-lg"
                >
                  {emoji}
                </button>
              ))}
            </div>
            {isSignedIn ? (
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("live.message_placeholder")}
                  maxLength={500}
                  className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-foreground"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || !socket}
                  className="bg-primary text-primary-foreground p-2 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">
                {t("common.login_required")} — <a href="/sign-in" className="text-primary hover:underline">{t("nav.signin")}</a>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
