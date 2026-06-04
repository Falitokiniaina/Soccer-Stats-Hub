import { FaWhatsapp, FaFacebook, FaTwitter, FaTelegram, FaLink } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";

export function FloatingShareBar() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const getShareData = () => {
    const url = window.location.href;
    const title = document.title || "Sport Pour Tous — FIFA 2026";
    const text = t("share.message", { defaultValue: "⚽ Sport Pour Tous — Hub FIFA World Cup 2026. Pronostics, actu, classement en direct !" });
    return { url, title, text };
  };

  const shareWhatsApp = () => {
    const { url, text } = getShareData();
    window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n" + url)}`, "_blank", "noopener,noreferrer");
  };

  const shareFacebook = () => {
    const { url } = getShareData();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=600,height=500");
  };

  const shareX = () => {
    const { url, text } = getShareData();
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer,width=600,height=400");
  };

  const shareTelegram = () => {
    const { url, text } = getShareData();
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    const { url } = getShareData();
    await navigator.clipboard.writeText(url);
    toast({ title: t("predictions.link_copied"), description: t("predictions.link_copied_desc") });
  };

  return (
    <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-2 p-2 bg-card/80 backdrop-blur border-y border-r border-white/10 rounded-r-xl">
      <button
        onClick={shareWhatsApp}
        className="p-3 text-muted-foreground hover:text-[#25D366] hover:bg-white/5 rounded-md transition-colors"
        title="WhatsApp"
        type="button"
      >
        <FaWhatsapp size={20} />
      </button>
      <button
        onClick={shareFacebook}
        className="p-3 text-muted-foreground hover:text-[#1877F2] hover:bg-white/5 rounded-md transition-colors"
        title="Facebook"
        type="button"
      >
        <FaFacebook size={20} />
      </button>
      <button
        onClick={shareX}
        className="p-3 text-muted-foreground hover:text-[#1DA1F2] hover:bg-white/5 rounded-md transition-colors"
        title="X / Twitter"
        type="button"
      >
        <FaTwitter size={20} />
      </button>
      <button
        onClick={shareTelegram}
        className="p-3 text-muted-foreground hover:text-[#0088cc] hover:bg-white/5 rounded-md transition-colors"
        title="Telegram"
        type="button"
      >
        <FaTelegram size={20} />
      </button>
      <button
        onClick={handleCopy}
        className="p-3 text-muted-foreground hover:text-primary hover:bg-white/5 rounded-md transition-colors"
        title={t("predictions.link_copied")}
        type="button"
      >
        <FaLink size={20} />
      </button>
    </div>
  );
}
