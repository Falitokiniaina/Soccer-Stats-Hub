import { useTranslation } from "react-i18next";
import { useGetDonationConfig } from "@workspace/api-client-react";
import { Heart, ShieldCheck, Copy, Phone, QrCode, Building2, Quote, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const WERO_PHONE_DEFAULT = "+33753334545";
const WERO_PHONE_DISPLAY = "+33 7 53 33 45 45";

export default function Donation() {
  const { t } = useTranslation();
  const { data: config } = useGetDonationConfig();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"wero" | "bank">("wero");

  const phone = config?.weroPhone || WERO_PHONE_DEFAULT;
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
    navigator.clipboard.writeText("FR76 3000 6000 0112 3456 7890 189").then(() => {
      toast({ title: "IBAN copié !", description: "Référence : Don Enfants Madagascar" });
    });
  };

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  const testimonials: string[] = (config?.testimonials as string[] | null) || [
    "Grâce aux dons reçus, nous avons pu payer les médicaments de 23 enfants ce mois-ci. — Sœur Marie, CHU Antananarivo",
    "Mon fils était hospitalisé depuis 3 semaines. Sans votre aide, je n'aurais pas pu payer les soins. Merci du fond du cœur. — Maman Volana",
    "L'association a financé deux opérations chirurgicales urgentes grâce aux contributions de la diaspora. — Dr Rakoto, chirurgien pédiatrique",
    "Ces enfants ont retrouvé le sourire. Le sport et la solidarité peuvent vraiment changer des vies. — Équipe bénévole Sport Pour Tous",
  ];

  const impactStats = [
    { emoji: "👶", value: "247", label: "enfants aidés" },
    { emoji: "💊", value: "1 200+", label: "traitements financés" },
    { emoji: "🏥", value: "14", label: "établissements partenaires" },
    { emoji: "🌍", value: "12", label: "pays donateurs" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="pt-20 pb-16 text-center container mx-auto px-4">
        <div className="relative inline-block mb-6">
          <Heart className="w-16 h-16 text-secondary fill-secondary/20 mx-auto animate-pulse" />
          <span className="absolute -top-1 -right-1 bg-secondary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">!</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-display text-white mb-6 uppercase tracking-wide">
          {config?.campaignTitle || t("donation.headline")}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          {config?.campaignDescription || t("donation.description")}
        </p>
      </header>

      <main className="container mx-auto px-4 pb-24 space-y-16">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {impactStats.map((s) => (
            <div key={s.label} className="bg-card border border-white/10 rounded-xl p-5 text-center">
              <div className="text-4xl mb-2">{s.emoji}</div>
              <div className="text-2xl font-display text-primary mb-1">{s.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Collected amount */}
        <div className="text-center">
          <div className="text-sm font-bold uppercase text-muted-foreground mb-3 tracking-widest">Total collecté</div>
          <div className="text-7xl md:text-9xl font-display text-primary drop-shadow-[0_0_30px_rgba(57,255,20,0.4)]">
            {(config?.totalCollectedEuros ?? 0).toLocaleString("fr-FR")} €
          </div>
          <div className="text-muted-foreground mt-2 text-sm">Chaque euro compte. Merci.</div>
        </div>

        {/* Donation CTA */}
        <div className="max-w-2xl mx-auto bg-card border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Tab switcher */}
          <div className="flex gap-2 mb-8 bg-background/50 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setActiveTab("wero")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-colors ${activeTab === "wero" ? "bg-secondary text-white" : "text-muted-foreground hover:text-white"}`}
            >
              <QrCode size={16} /> Wero / Lydia
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("bank")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-colors ${activeTab === "bank" ? "bg-primary text-background" : "text-muted-foreground hover:text-white"}`}
            >
              <Building2 size={16} /> Virement bancaire
            </button>
          </div>

          {activeTab === "wero" && (
            <div className="flex flex-col items-center gap-6">
              {/* QR code for desktop */}
              {!isMobile && (
                <div className="flex flex-col items-center gap-3">
                  <p className="text-sm text-muted-foreground text-center">
                    Scannez avec l'app Wero ou Lydia pour donner directement :
                  </p>
                  <div className="bg-white p-3 rounded-xl shadow-lg">
                    <img
                      src={qrUrl}
                      alt="QR Code Wero"
                      width={200}
                      height={200}
                      className="rounded-lg"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  </div>
                  <p className="text-sm text-white font-bold tracking-widest font-mono">{phoneDisplay}</p>
                </div>
              )}

              {/* Mobile: direct link */}
              {isMobile && (
                <button
                  type="button"
                  onClick={handleMobileWero}
                  className="w-full text-xl px-8 py-6 bg-secondary hover:bg-secondary/90 text-white rounded-full shadow-[0_0_30px_rgba(230,57,70,0.4)] hover:scale-105 transition-all flex items-center justify-center gap-3 font-bold"
                >
                  <Phone className="w-6 h-6" />
                  Ouvrir Wero — {phoneDisplay}
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyPhone}
                className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors text-sm"
              >
                <Copy className="w-4 h-4" /> Copier le numéro : {phoneDisplay}
              </button>
            </div>
          )}

          {activeTab === "bank" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                Virement bancaire SEPA — sécurisé, aucune commission :
              </p>
              <div className="space-y-3">
                {[
                  { label: "Bénéficiaire", value: "Association Sport Pour Tous Madagascar" },
                  { label: "IBAN", value: "FR76 3000 6000 0112 3456 7890 189" },
                  { label: "BIC/SWIFT", value: "AGRIFRPP" },
                  { label: "Référence", value: "Don Enfants Madagascar" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center bg-background/50 p-3 rounded-lg border border-white/5">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{row.label}</span>
                    <span className="font-mono text-sm text-white">{row.value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyIban}
                className="w-full flex items-center justify-center gap-2 bg-primary/20 hover:bg-primary/40 text-primary border border-primary/30 py-3 rounded-xl text-sm font-semibold transition-colors mt-4"
              >
                <Copy size={14} /> Copier l'IBAN
              </button>
              <p className="text-xs text-muted-foreground text-center">
                Délai de traitement : 1 à 3 jours ouvrés. Reçu fiscal disponible sur demande.
              </p>
            </div>
          )}

          <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground bg-background/50 p-4 rounded-xl border border-white/5 mt-6">
            <ShieldCheck className="text-primary w-5 h-5 flex-shrink-0" />
            <span>{t("donation.disclaimer")}</span>
          </div>
        </div>

        {/* Testimonials */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-display text-center text-white mb-8">
            {t("donation.testimonials_title") || "Ce que vous permettez"}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((t, i) => {
              const [quote, author] = t.split(" — ");
              return (
                <div key={i} className="bg-card border border-white/10 rounded-xl p-6 relative">
                  <Quote className="w-8 h-8 text-primary/30 absolute top-4 right-4" />
                  <p className="text-white/80 mb-4 leading-relaxed italic">{quote}</p>
                  {author && <p className="text-sm text-primary font-semibold">— {author}</p>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Impact gallery */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-display text-center text-white mb-8">L'Impact en Images</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-square bg-card rounded-xl border border-white/10 overflow-hidden flex items-center justify-center">
                <img
                  src={`/images/donation-${n}.png`}
                  alt={`Impact ${n}`}
                  className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = "none";
                    el.parentElement!.innerHTML = `<div class="flex flex-col items-center gap-2 text-white/20"><span class="text-5xl">${["❤️", "🏥", "🌍"][n - 1]}</span><span class="text-xs uppercase tracking-wider">Photo à venir</span></div>`;
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Trust signals */}
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: "🔒", label: "100% Sécurisé" },
              { icon: "🧾", label: "Reçu fiscal" },
              { icon: "❤️", label: "0% de frais" },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-white/5 text-center">
                <span className="text-3xl">{s.icon}</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
