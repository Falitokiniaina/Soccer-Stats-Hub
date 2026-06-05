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
    <div className="w-full relative overflow-hidden bg-foreground text-background">
      <div className="absolute inset-0 z-0">
        <img 
          src="/images/photos/celebration.jpg" 
          alt="Celebration" 
          className="w-full h-full object-cover opacity-30 grayscale mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/90 to-foreground/60"></div>
      </div>
      <div className="container-responsive py-10 sm:py-14 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-background">
        <div className="flex items-start gap-5 max-w-2xl">
          <div className="bg-secondary text-secondary-foreground p-3 rounded-none mt-1 shadow-lg transform -rotate-3">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <div>
            <h2 className="text-3xl sm:text-4xl font-display uppercase tracking-wide text-background mb-2">
              {t("donation.headline")}
            </h2>
            <p className="text-background/70 font-serif leading-relaxed text-sm sm:text-base">
              {t("donation.description")}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-center md:items-end gap-4 shrink-0 w-full md:w-auto">
          <div className="text-center md:text-right bg-background/10 backdrop-blur-sm p-4 border border-background/10 w-full">
            <div className="text-xs font-bold text-background/60 uppercase tracking-widest mb-1">
              {t("donation.counter_label")}
            </div>
            <div className="text-4xl sm:text-5xl font-display text-primary drop-shadow-md">
              {config?.totalCollectedEuros?.toLocaleString() || "0"} €
            </div>
          </div>
          <Button 
            onClick={handleDonate}
            className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider h-12 px-8"
          >
            {t("donation.cta_wero")}
          </Button>
        </div>
      </div>
    </div>
  );
}