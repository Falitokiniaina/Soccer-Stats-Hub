import { useTranslation } from "react-i18next";
import { useGetDonationConfig } from "@workspace/api-client-react";
import { Heart, ShieldCheck, Copy, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Donation() {
  const { t } = useTranslation();
  const { data: config } = useGetDonationConfig();

  const handleDonate = () => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = `wero://pay?phone=${config?.weroPhone}&label=Don+enfants+Madagascar`;
    } else {
      navigator.clipboard.writeText(config?.weroPhone || "+33 7 53 33 45 45");
      alert(t("donation.cta_copy"));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="pt-20 pb-16 text-center container mx-auto px-4">
        <Heart className="w-16 h-16 text-secondary fill-secondary/20 mx-auto mb-6 animate-pulse" />
        <h1 className="text-4xl md:text-6xl font-display text-white mb-6 uppercase tracking-wide">
          {config?.campaignTitle || t("donation.headline")}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          {config?.campaignDescription || t("donation.description")}
        </p>
      </header>

      <main className="container mx-auto px-4 pb-24">
        <div className="max-w-4xl mx-auto bg-card border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl">
          
          <div className="text-center mb-12">
            <div className="text-sm font-bold uppercase text-muted-foreground mb-4">Objectif de collecte en cours</div>
            <div className="text-6xl md:text-8xl font-display text-primary drop-shadow-[0_0_20px_rgba(57,255,20,0.3)]">
              {config?.totalCollectedEuros?.toLocaleString() || "0"} €
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-6 mb-12">
            <Button 
              size="lg"
              className="w-full md:w-auto text-xl px-12 py-8 bg-secondary hover:bg-secondary/90 text-white rounded-full shadow-[0_0_30px_rgba(230,57,70,0.4)] hover:scale-105 transition-all"
              onClick={handleDonate}
            >
              <Phone className="mr-3 w-6 h-6" />
              {t("donation.cta_wero")}
            </Button>
            <button 
              onClick={handleDonate}
              className="text-muted-foreground hover:text-white flex items-center gap-2"
            >
              <Copy className="w-4 h-4" /> Numéro Wero: {config?.weroPhone || "+33 7 53 33 45 45"}
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground bg-background/50 p-4 rounded-xl border border-white/5">
            <ShieldCheck className="text-primary w-5 h-5" />
            <span>{t("donation.disclaimer")}</span>
          </div>

        </div>

        {/* Gallery */}
        <div className="mt-24">
          <h2 className="text-2xl font-display text-center mb-8">L'Impact en Images</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="aspect-square bg-card rounded-xl border border-white/10 overflow-hidden">
               <img src="/images/donation-1.png" alt="Hope" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
            </div>
            <div className="aspect-square bg-card rounded-xl border border-white/10 overflow-hidden">
               <img src="/images/donation-2.png" alt="Compassion" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
            </div>
            <div className="aspect-square bg-card rounded-xl border border-white/10 overflow-hidden">
               <img src="/images/donation-3.png" alt="Care" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}