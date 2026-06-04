import { useTranslation } from "react-i18next";
import { useGetDonationConfig } from "@workspace/api-client-react";
import { Heart } from "lucide-react";
import { Button } from "./ui/button";

export function DonationBand() {
  const { t } = useTranslation();
  const { data: config } = useGetDonationConfig();

  const handleDonate = () => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = "wero://pay?phone=+33753334545&label=Don+enfants+Madagascar";
    } else {
      navigator.clipboard.writeText("+33 7 53 33 45 45");
      alert(t("donation.cta_copy"));
    }
  };

  return (
    <div className="w-full bg-gradient-to-r from-secondary/80 to-secondary border-y border-red-400/30 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
      <div className="container mx-auto px-4 py-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
        <div className="flex items-start gap-4">
          <Heart className="w-10 h-10 fill-white/20 animate-pulse shrink-0" />
          <div>
            <h2 className="text-2xl font-display uppercase tracking-wide drop-shadow-md">
              {t("donation.headline")}
            </h2>
            <p className="text-white/80 max-w-xl text-sm mt-1">
              {t("donation.description")}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-center md:items-end gap-2 shrink-0">
          <div className="text-center md:text-right">
            <div className="text-xs font-medium text-white/70 uppercase tracking-wider">
              {t("donation.counter_label")}
            </div>
            <div className="text-3xl font-display text-primary drop-shadow-[0_0_10px_rgba(57,255,20,0.5)]">
              {config?.totalCollectedEuros?.toLocaleString() || "0"} €
            </div>
          </div>
          <Button 
            onClick={handleDonate}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_15px_rgba(57,255,20,0.4)]"
          >
            {t("donation.cta_wero")}
          </Button>
        </div>
      </div>
    </div>
  );
}