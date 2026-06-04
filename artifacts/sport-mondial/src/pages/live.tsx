import { useTranslation } from "react-i18next";
import { useEffect, useState, useRef } from "react";
import { useGetChatMessages } from "@workspace/api-client-react";
import { Send, Tv, Globe } from "lucide-react";

export default function Live() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);
  
  const { data: initialMessages } = useGetChatMessages({ room: 'live', limit: 50 });

  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Optimistic local update (no actual WebSocket for this stub)
    setMessages(prev => [...prev, {
      id: Date.now(),
      room: 'live',
      userId: 'local',
      displayName: 'You',
      content: input,
      createdAt: new Date().toISOString()
    }]);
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
        <div className="w-3 h-3 rounded-full bg-secondary animate-pulse"></div>
        <h1 className="text-4xl font-display text-white">{t("nav.live")}</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 flex-1">
        {/* Left Column: Stream & Info */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="aspect-video bg-black rounded-xl border border-white/10 flex items-center justify-center flex-col shadow-2xl relative overflow-hidden group">
            <Tv className="w-16 h-16 text-white/20 mb-4 group-hover:scale-110 transition-transform" />
            <p className="text-muted-foreground font-medium z-10">Le flux vidéo apparaîtra ici pendant les matchs en direct.</p>
            <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>

          <div className="bg-card border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-display text-white mb-4 flex items-center gap-2">
              <Globe className="text-primary" /> Où regarder
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {broadcasters.map(b => (
                <div key={b.country} className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                  <span className="text-muted-foreground">{b.country}</span>
                  <span className="font-bold text-white">{b.channel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat */}
        <div className="bg-card border border-white/10 rounded-xl flex flex-col h-[600px] lg:h-auto">
          <div className="p-4 border-b border-white/10 bg-sidebar rounded-t-xl font-display text-lg flex justify-between items-center">
            <span>Fan Zone Chat</span>
            <div className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">1.2K Online</div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" ref={chatRef}>
            {messages.map(msg => (
              <div key={msg.id} className="flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-sm text-accent">{msg.displayName}</span>
                  <span className="text-[10px] text-muted-foreground">{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div className="text-sm bg-white/5 p-2 rounded-lg rounded-tl-none w-fit max-w-[85%] text-white/90">
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-white/10 bg-sidebar/50 rounded-b-xl">
            <div className="flex gap-2 mb-2">
              {['🔥', '🏆', '⚽', '❤️'].map(emoji => (
                <button key={emoji} onClick={() => setInput(prev => prev + emoji)} className="hover:bg-white/10 p-1 rounded transition-colors text-lg">
                  {emoji}
                </button>
              ))}
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Message..."
                className="flex-1 bg-background border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-white"
              />
              <button type="submit" className="bg-primary text-primary-foreground p-2 rounded-md hover:bg-primary/90 transition-colors">
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}