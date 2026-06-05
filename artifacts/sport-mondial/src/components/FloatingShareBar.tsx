import { FaWhatsapp, FaFacebook, FaXTwitter, FaTelegram } from "react-icons/fa6";
import { Link2, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const SHARE_BUTTONS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: FaWhatsapp,
    color: "hover:text-white hover:bg-[#25D366]",
    action: (url: string, text: string) =>
      window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n" + url)}`, "_blank", "noopener,noreferrer"),
  },
  {
    id: "facebook",
    label: "Facebook",
    icon: FaFacebook,
    color: "hover:text-white hover:bg-[#1877F2]",
    action: (url: string) =>
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=600,height=500"),
  },
  {
    id: "x",
    label: "X / Twitter",
    icon: FaXTwitter,
    color: "hover:text-white hover:bg-black",
    action: (url: string, text: string) =>
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer,width=600,height=400"),
  },
  {
    id: "telegram",
    label: "Telegram",
    icon: FaTelegram,
    color: "hover:text-white hover:bg-[#0088cc]",
    action: (url: string, text: string) =>
      window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer"),
  },
];

export function FloatingShareBar() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const getShareData = () => {
    const url = window.location.href;
    const text = t("share.message", {
      defaultValue: "⚽ Sport Pour Tous — Hub FIFA World Cup 2026. Pronostics, actu, classement en direct !",
    });
    return { url, text };
  };

  const handleShare = (btn: typeof SHARE_BUTTONS[0]) => {
    const { url, text } = getShareData();
    btn.action(url, text);
  };

  const handleCopy = async () => {
    const { url } = getShareData();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    toast({
      title: t("predictions.link_copied", { defaultValue: "Lien copié !" }),
      description: t("predictions.link_copied_desc", { defaultValue: "Partagez-le avec vos amis." }),
    });
  };

  const nativeShare = async () => {
    const { url, text } = getShareData();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Sport Pour Tous — FIFA 2026", text, url });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <>
      {/* ── Desktop: left vertical bar ── */}
      <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-0 bg-background border-r border-y border-border shadow-xl">
        <div className="bg-muted w-full text-center py-3 border-b border-border">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold [writing-mode:vertical-rl] rotate-180 select-none mx-auto block">
            Partager
          </span>
        </div>
        {SHARE_BUTTONS.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => handleShare(btn)}
            title={btn.label}
            className={cn(
              "w-12 h-12 flex items-center justify-center text-muted-foreground transition-all duration-200 border-b border-border last:border-b-0",
              btn.color
            )}
          >
            <btn.icon size={18} />
          </button>
        ))}
        <div className="w-full h-px bg-border" />
        <button
          type="button"
          onClick={handleCopy}
          title="Copier le lien"
          className="w-12 h-12 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200"
        >
          <Link2 size={18} />
        </button>
      </div>

      {/* ── Mobile: bottom sticky bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
        <div className="bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-2 py-2 flex items-center justify-between gap-2">
          {/* Label */}
          <div className="flex items-center gap-2 shrink-0 bg-muted px-3 py-2">
            <Share2 size={14} className="text-primary" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hidden sm:inline">
              Partager
            </span>
          </div>

          {/* Share buttons */}
          <div className="flex items-center gap-1 flex-1 justify-center">
            {SHARE_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleShare(btn)}
                title={btn.label}
                className={cn(
                  "w-10 h-10 flex items-center justify-center text-muted-foreground transition-all duration-150 active:scale-95",
                  btn.color
                )}
              >
                <btn.icon size={18} />
              </button>
            ))}
            <button
              type="button"
              onClick={handleCopy}
              title="Copier le lien"
              className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-150 active:scale-95"
            >
              <Link2 size={18} />
            </button>
          </div>

          {/* Native share (if available) */}
          <button
            type="button"
            onClick={nativeShare}
            className="shrink-0 flex items-center gap-2 bg-foreground text-background text-[10px] uppercase tracking-widest font-bold px-4 py-3 active:scale-95 transition-all shadow-sm"
          >
            <Share2 size={14} />
            <span className="hidden sm:inline">Partager</span>
          </button>
        </div>
      </div>
    </>
  );
}
