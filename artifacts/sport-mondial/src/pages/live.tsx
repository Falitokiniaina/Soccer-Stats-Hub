import { useTranslation } from "react-i18next";
import { useEffect, useState, useRef } from "react";
import { useGetChatMessages } from "@workspace/api-client-react";
import { Send, Tv, Globe, Flame, Trophy, Heart, Star } from "lucide-react";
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
    <div className="bg-grain min-h-screen">
      <div className="relative pt-32 pb-16 bg-foreground text-background mb-12">
        <div className="absolute inset-0 z-0">
          <img src="/images/photos/fans-flags.jpg" alt="Fans" className="w-full h-full object-cover opacity-30 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent"></div>
        </div>
        <div className="container-responsive relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-4 h-4 rounded-full bg-secondary animate-pulse shadow-[0_0_15px_rgba(230,57,70,0.8)]" />
            <h1 className="text-5xl md:text-7xl font-display text-background text-shadow-md">
              {t("nav.live")}
            </h1>
          </div>
        </div>
      </div>

      <div className="container-responsive pb-24">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          
          <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="aspect-video bg-black flex items-center justify-center flex-col relative overflow-hidden group shadow-2xl border-4 border-foreground">
              <Tv className="w-16 h-16 text-white/20 mb-4 group-hover:scale-110 transition-transform" />
              <p className="text-white/60 font-serif z-10 text-center px-8">
                {t("live.stream_placeholder")}
              </p>
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            <div className="bg-card border border-border p-8 sm:p-10 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none"></div>
              <h3 className="text-3xl font-display text-foreground mb-8 flex items-center gap-3 border-b-2 border-primary pb-4">
                <Globe className="text-primary" size={28} /> {t("live.where_to_watch")}
              </h3>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
                {broadcasters.map((b) => (
                  <div key={b.country} className="flex justify-between items-center py-3 border-b border-border/50 last:border-0">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">{b.country}</span>
                    <span className="font-display text-xl text-foreground bg-background/50 px-3 py-1">{b.channel}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col h-[600px] lg:h-auto border-4 border-foreground shadow-2xl bg-card">
            <div className="p-6 border-b-4 border-primary bg-foreground text-background flex justify-between items-center">
              <span className="font-display text-2xl uppercase tracking-wide">{t("live.chat_title")}</span>
              {onlineCount > 0 && (
                <div className="text-xs font-bold uppercase tracking-widest bg-secondary text-secondary-foreground px-3 py-1 animate-pulse">
                  {onlineCount} {t("live.online")}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6" ref={chatRef}>
              {messages.map((msg) => (
                <div key={msg.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-sm text-foreground uppercase tracking-wide">{msg.displayName}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="text-sm bg-muted/50 p-4 border-l-2 border-primary text-foreground/90 font-serif leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground font-serif italic m-auto opacity-50">
                  Soyez le premier à participer à la Fan Zone !
                </div>
              )}
            </div>

            <div className="p-6 border-t border-border bg-muted/30">
              <div className="flex gap-2 mb-4">
                {[
                  { icon: Flame, id: "flame" },
                  { icon: Trophy, id: "trophy" },
                  { icon: Star, id: "star" },
                  { icon: Heart, id: "heart" },
                ].map((emoji) => (
                  <button
                    key={emoji.id}
                    type="button"
                    onClick={() => setInput((prev) => prev + `[${emoji.id}]`)}
                    className="hover:bg-primary hover:text-primary-foreground p-2 transition-colors border border-border bg-card text-foreground"
                  >
                    <emoji.icon size={16} />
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
                    className="flex-1 bg-background border-2 border-border px-4 py-3 text-sm focus:outline-none focus:border-primary font-serif transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || !socket}
                    className="bg-primary text-primary-foreground px-6 py-3 font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </form>
              ) : (
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground text-center py-4 border-2 border-dashed border-border bg-background">
                  <a href="/sign-in" className="text-primary hover:underline transition-colors">{t("common.login_required")}</a>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
