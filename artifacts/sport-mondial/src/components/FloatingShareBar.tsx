import { FaWhatsapp, FaFacebook, FaTwitter, FaTelegram, FaLink } from "react-icons/fa";

export function FloatingShareBar() {
  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Lien copié !");
  };

  return (
    <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-2 p-2 bg-card/80 backdrop-blur border-y border-r border-white/10 rounded-r-xl">
      <button className="p-3 text-muted-foreground hover:text-[#25D366] hover:bg-white/5 rounded-md transition-colors" title="WhatsApp">
        <FaWhatsapp size={20} />
      </button>
      <button className="p-3 text-muted-foreground hover:text-[#1877F2] hover:bg-white/5 rounded-md transition-colors" title="Facebook">
        <FaFacebook size={20} />
      </button>
      <button className="p-3 text-muted-foreground hover:text-[#1DA1F2] hover:bg-white/5 rounded-md transition-colors" title="Twitter">
        <FaTwitter size={20} />
      </button>
      <button className="p-3 text-muted-foreground hover:text-[#0088cc] hover:bg-white/5 rounded-md transition-colors" title="Telegram">
        <FaTelegram size={20} />
      </button>
      <button onClick={handleCopy} className="p-3 text-muted-foreground hover:text-primary hover:bg-white/5 rounded-md transition-colors" title="Copy Link">
        <FaLink size={20} />
      </button>
    </div>
  );
}