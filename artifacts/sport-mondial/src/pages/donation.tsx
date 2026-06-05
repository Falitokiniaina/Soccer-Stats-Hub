import { useTranslation } from "react-i18next";
import { useGetDonationConfig } from "@workspace/api-client-react";
import { Heart, ShieldCheck, Copy, Phone, QrCode, Building2, Quote, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const WERO_PHONE_DEFAULT = "+33753334545";

export default function Donation() {
  const { t } = useTranslation();
  const { data: config } = useGetDonationConfig();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"wero" | "bank">("wero");

  const phone = config?.weroPhone || WERO_PHONE_DEFAULT;
  const iban = config?.iban || "";
  const bic = config?.bic || "";
  const showBank = Boolean(config?.showBankTransfer);
  const phoneDisplay = phone.replace(/(\+\d{2})(\d{1})(\d{2})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4 $5 $6");
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`wero:${phone}`)}`;

  const handleMobileWero = () => {
    window.location.href = `wero://pay?phone=${phone}&label=Don+enfants+Madagascar`;
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(phone).then(() => {
      toast({ title: t("donation.cta_copy"), description: phoneDisplay });
    });
  };

  const handleCopyIban = () => {
    if (!iban) return;
    navigator.clipboard.writeText(iban).then(() => {
      toast({ title: t("donation.iban_copied"), description: iban });
    });
  };

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  const testimonials: string[] = (config?.testimonials as string[] | null) || [
    t("donation.testimonial_1"),
    t("donation.testimonial_2"),
    t("donation.testimonial_3"),
    t("donation.testimonial_4"),
  ];

  const bankRows = [
    { label: t("donation.bank_beneficiary"), value: "Association Sport Pour Tous Madagascar" },
    ...(iban ? [{ label: "IBAN", value: iban }] : []),
    ...(bic ? [{ label: "BIC/SWIFT", value: bic }] : []),
    { label: t("donation.bank_reference"), value: "Don Enfants Madagascar" },
  ];

  const trustSignals = [
    { icon: "🔒", label: t("donation.trust_secure") },
    { icon: "🧾", label: t("donation.trust_receipt") },
    { icon: "❤️", label: t("donation.trust_no_fees") },
  ];

  return (
    <div className="min-h-screen bg-grain">
      {/* Hero */}
      <header className="relative min-h-[50vh] flex flex-col justify-center items-center overflow-hidden bg-foreground pb-12 pt-24 text-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/photos/celebration.jpg" 
            alt="Celebration" 
            className="w-full h-full object-cover opacity-30 mix-blend-luminosity grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/80 to-transparent" />
        </div>
        <div className="relative z-10 container-responsive mt-12 max-w-4xl">
          <div className="relative inline-block mb-8">
            <div className="bg-secondary text-secondary-foreground p-4 rounded-none shadow-xl transform -rotate-3">
              <Heart className="w-10 h-10 fill-current animate-pulse" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-display text-background mb-6 uppercase tracking-wide leading-tight text-shadow-md">
            {config?.campaignTitle || t("donation.headline")}
          </h1>
          <p className="text-xl md:text-2xl text-background/80 font-serif max-w-3xl mx-auto leading-relaxed border-t border-b border-background/10 py-6">
            {config?.campaignDescription || t("donation.description")}
          </p>
        </div>
      </header>

      <main className="container-responsive py-20 space-y-24">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto -mt-32 relative z-20">
          <div className="bg-card border-t-4 border-t-primary border-x border-b border-x-border border-b-border p-6 text-center shadow-xl">
            <div className="text-3xl font-display text-primary mb-2">{t("donation.impact_children_count")}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-widest font-bold">{t("donation.impact_children")}</div>
          </div>
          <div className="bg-card border-t-4 border-t-secondary border-x border-b border-x-border border-b-border p-6 text-center shadow-xl">
            <div className="text-3xl font-display text-secondary mb-2">{t("donation.impact_treatments_count")}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-widest font-bold">{t("donation.impact_treatments")}</div>
          </div>
          <div className="bg-card border-t-4 border-t-accent border-x border-b border-x-border border-b-border p-6 text-center shadow-xl">
            <div className="text-3xl font-display text-accent mb-2">{t("donation.impact_hospitals_count")}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-widest font-bold">{t("donation.impact_hospitals")}</div>
          </div>
          <div className="bg-card border-t-4 border-t-primary border-x border-b border-x-border border-b-border p-6 text-center shadow-xl">
            <div className="text-3xl font-display text-primary mb-2">{t("donation.impact_countries_count")}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-widest font-bold">{t("donation.impact_countries")}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
          
          <div className="lg:col-span-5 space-y-12">
            {/* Collected amount */}
            <div className="bg-foreground text-background p-10 text-center shadow-xl border-b-8 border-b-primary">
              <div className="text-xs font-bold uppercase text-background/50 mb-4 tracking-widest">{t("donation.total_label")}</div>
              <div className="text-6xl sm:text-7xl font-display text-primary drop-shadow-md mb-2">
                {(config?.totalCollectedEuros ?? 0).toLocaleString("fr-FR")} €
              </div>
              <div className="text-background/70 font-serif italic text-sm">{t("donation.each_euro")}</div>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-4">
              {trustSignals.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-3 p-6 bg-card border border-border text-center">
                  <span className="text-2xl grayscale opacity-70">{s.icon}</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{s.label}</span>
                </div>
              ))}
            </div>
            
            <div className="aspect-[4/3] bg-muted relative overflow-hidden shadow-lg hidden lg:block">
              <img src="/images/photos/kids-football-2.jpg" alt="Impact" className="w-full h-full object-cover grayscale-[20%]" />
            </div>
          </div>

          {/* Donation CTA */}
          <div className="lg:col-span-7 bg-card border border-border p-8 sm:p-12 shadow-xl relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-bl-[100px] pointer-events-none"></div>
            
            <h2 className="text-3xl font-display text-foreground mb-8 flex items-center gap-3">
              <span className="w-8 h-1 bg-secondary inline-block"></span>
              {t("donation.how_to_donate", { defaultValue: "Comment Donner" })}
            </h2>

            {/* Tab switcher */}
            <div className="flex flex-col sm:flex-row gap-2 mb-10 border-b border-border pb-4">
              <button
                type="button"
                onClick={() => setActiveTab("wero")}
                className={`flex-1 flex items-center justify-center gap-3 py-4 px-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === "wero" ? "bg-secondary text-white shadow-md transform -translate-y-1" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
              >
                <QrCode size={18} /> {t("donation.tab_wero")}
              </button>
              {showBank && (
                <button
                  type="button"
                  onClick={() => setActiveTab("bank")}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 px-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === "bank" ? "bg-primary text-primary-foreground shadow-md transform -translate-y-1" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  <Building2 size={18} /> {t("donation.bank_transfer")}
                </button>
              )}
            </div>

            {activeTab === "wero" && (
              <div className="flex flex-col items-center gap-8 animate-in fade-in zoom-in-95 duration-300">
                {!isMobile && (
                  <div className="flex flex-col items-center gap-6 w-full">
                    <p className="text-muted-foreground font-serif text-center">{t("donation.scan_qr")}</p>
                    <div className="bg-white p-6 border-4 border-foreground shadow-2xl rotate-1 hover:rotate-0 transition-transform">
                      <img
                        src={qrUrl}
                        alt="QR Code Wero"
                        width={200}
                        height={200}
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                    </div>
                    <div className="w-full bg-muted p-4 text-center border border-border">
                      <p className="text-2xl text-foreground font-bold tracking-widest font-mono">{phoneDisplay}</p>
                    </div>
                  </div>
                )}

                {isMobile && (
                  <button
                    type="button"
                    onClick={handleMobileWero}
                    className="w-full text-lg px-8 py-6 bg-secondary hover:bg-secondary/90 text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 font-bold uppercase tracking-widest"
                  >
                    <Phone className="w-5 h-5" />
                    {t("donation.open_wero")} {phoneDisplay}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground font-bold uppercase tracking-widest text-xs border-b border-transparent hover:border-foreground transition-all pb-1"
                >
                  <Copy className="w-4 h-4" /> {t("donation.copy_number")}
                </button>
              </div>
            )}

            {activeTab === "bank" && showBank && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                <p className="text-muted-foreground font-serif">{t("donation.bank_secure")}</p>
                <div className="space-y-3 bg-muted p-6 border border-border">
                  {bankRows.map((row) => (
                    <div key={row.label} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                      <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">{row.label}</span>
                      <span className="font-mono text-sm font-bold text-foreground bg-background px-2 py-1">{row.value}</span>
                    </div>
                  ))}
                </div>
                {iban && (
                  <button
                    type="button"
                    onClick={handleCopyIban}
                    className="w-full flex items-center justify-center gap-3 bg-foreground hover:bg-foreground/90 text-background py-4 text-sm font-bold uppercase tracking-widest transition-transform hover:-translate-y-1 shadow-md"
                  >
                    <Copy size={16} /> {t("donation.copy_iban")}
                  </button>
                )}
                <p className="text-sm font-serif italic text-muted-foreground text-center">{t("donation.bank_delay")}</p>
              </div>
            )}

            <div className="flex items-start gap-4 text-sm text-muted-foreground bg-muted p-5 border-l-4 border-l-primary mt-10">
              <ShieldCheck className="text-primary w-6 h-6 flex-shrink-0 mt-0.5" />
              <span className="font-serif leading-relaxed">{t("donation.disclaimer")}</span>
            </div>
          </div>
        </div>

        {/* Gallery — real photos */}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-6 mb-12">
            <h2 className="text-4xl font-display text-foreground whitespace-nowrap">
              {t("donation.gallery_title")}
            </h2>
            <div className="h-px bg-border flex-1"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { src: "/images/photos/kids-football.jpg", caption: t("donation.gallery_caption_1") },
              { src: "/images/photos/celebration-2.jpg", caption: t("donation.gallery_caption_2") },
              { src: "/images/photos/fans-flags.jpg", caption: t("donation.gallery_caption_3") },
            ].map((photo) => (
              <figure key={photo.src} className="group relative aspect-[4/5] overflow-hidden bg-muted shadow-lg">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-6 text-background font-serif text-lg leading-snug">
                  <span className="block w-8 h-1 bg-secondary mb-3" />
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-6 mb-12">
            <h2 className="text-4xl font-display text-foreground whitespace-nowrap">
              {t("donation.testimonials_title")}
            </h2>
            <div className="h-px bg-border flex-1"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((item, i) => {
              const [quote, author] = item.split(" — ");
              return (
                <div key={i} className="bg-card border border-border p-8 sm:p-10 relative shadow-sm group hover:border-primary/30 transition-colors">
                  <Quote className="w-12 h-12 text-muted absolute top-6 right-6 opacity-30 group-hover:text-primary/20 transition-colors" />
                  <p className="text-lg text-foreground font-serif leading-relaxed italic mb-6 relative z-10">"{quote}"</p>
                  {author && (
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-px bg-primary"></div>
                      <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{author}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </main>
    </div>
  );
}
