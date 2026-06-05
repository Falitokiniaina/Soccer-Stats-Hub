import { useTranslation } from "react-i18next";
import { Heart, Globe, Users, Trophy, HandHeart, Building2, Mail, Stethoscope, School, ShieldCheck } from "lucide-react";
import { useGetDonationConfig } from "@workspace/api-client-react";
import { Link } from "wouter";

const PARTNER_ASSOCIATIONS = [
  { name: "CHU d'Antananarivo", role: "Hôpital pédiatrique partenaire", emoji: "🏥", country: "Madagascar" },
  { name: "Médecins Sans Frontières", role: "Soins médicaux d'urgence", emoji: "🌍", country: "International" },
  { name: "COSAFA", role: "Sport pour le développement", emoji: "⚽", country: "Afrique australe" },
  { name: "Comité Olympique Malagasy", role: "Promotion du sport à Madagascar", emoji: "🏅", country: "Madagascar" },
  { name: "UNICEF Madagascar", role: "Aide humanitaire enfants", emoji: "🤝", country: "Madagascar" },
  { name: "Sport Sans Frontières", role: "Sport et éducation", emoji: "🏆", country: "France / Madagascar" },
];

export default function Mission() {
  const { t } = useTranslation();
  const { data: donationConfig } = useGetDonationConfig();

  return (
    <div className="min-h-screen bg-grain">
      {/* Hero */}
      <header className="relative min-h-[60vh] flex flex-col justify-center items-center overflow-hidden bg-foreground pb-12 pt-32">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/photos/fans-flags.jpg" 
            alt="Fans flags" 
            className="w-full h-full object-cover opacity-40 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/70 to-transparent" />
        </div>
        <div className="container-responsive relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2 text-primary font-bold uppercase tracking-widest text-sm mb-6 bg-primary/10 px-4 py-2">
            <Globe size={16} /> Impact Global
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display text-background mb-8 text-shadow-md leading-[0.9]">
            {t("mission.title")}
          </h1>
          <p className="text-xl md:text-2xl text-background/80 font-serif leading-relaxed max-w-3xl mx-auto border-t border-b border-background/10 py-6">
            {t("hero.mission_statement")}
          </p>
        </div>
      </header>

      <main className="container-responsive py-24 space-y-32">

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto -mt-32 relative z-20">
          <div className="bg-card border border-border p-8 text-center shadow-xl hover:-translate-y-2 transition-transform duration-500">
            <Users className="w-10 h-10 text-primary mx-auto mb-6" />
            <div className="text-5xl font-display text-foreground mb-2">10 000+</div>
            <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">{t("mission.stat_members")}</div>
          </div>
          <div className="bg-card border border-border p-8 text-center shadow-xl hover:-translate-y-2 transition-transform duration-500 delay-100">
            <Trophy className="w-10 h-10 text-accent mx-auto mb-6" />
            <div className="text-5xl font-display text-foreground mb-2">50 000+</div>
            <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">{t("mission.stat_predictions")}</div>
          </div>
          <div className="bg-secondary text-secondary-foreground p-8 text-center shadow-xl hover:-translate-y-2 transition-transform duration-500 delay-200">
            <Heart className="w-10 h-10 text-white/80 mx-auto mb-6" />
            <div className="text-5xl font-display text-white mb-2">{(donationConfig?.totalCollectedEuros ?? 0).toLocaleString("fr-FR")} €</div>
            <div className="text-white/80 uppercase tracking-widest text-xs font-bold">{t("mission.stat_donations")}</div>
          </div>
        </div>

        {/* Our Story */}
        <div className="grid md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          <div className="order-2 md:order-1">
            <div className="aspect-[4/5] relative bg-muted shadow-2xl">
              <img
                src="/images/photos/celebration-2.jpg"
                className="object-cover w-full h-full absolute inset-0 grayscale-[20%]"
                alt="Sports unity"
              />
              <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-primary/10 -z-10"></div>
              <div className="absolute -top-6 -left-6 w-32 h-32 border-2 border-accent -z-10"></div>
            </div>
          </div>
          <div className="order-1 md:order-2 space-y-6">
            <h2 className="text-4xl sm:text-5xl font-display text-foreground flex items-center gap-4">
              <span className="w-12 h-1 bg-primary inline-block"></span>
              {t("mission.our_story")}
            </h2>
            <div className="prose prose-lg dark:prose-invert font-serif text-muted-foreground">
              <p className="text-xl leading-relaxed text-foreground">
                {t("mission.our_story_p1")}
              </p>
              <p className="leading-relaxed">
                {t("mission.our_story_p2")}
              </p>
            </div>
          </div>
        </div>

        {/* Madagascar cause */}
        <div className="grid md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto bg-card border border-border p-8 sm:p-12 shadow-sm">
          <div className="space-y-6">
            <h2 className="text-4xl sm:text-5xl font-display text-foreground flex items-center gap-4">
              <span className="w-12 h-1 bg-secondary inline-block"></span>
              {t("mission.madagascar_cause")}
            </h2>
            <div className="prose prose-lg dark:prose-invert font-serif text-muted-foreground">
              <p className="leading-relaxed">
                {t("mission.madacause_p1")}
              </p>
              <p className="leading-relaxed">
                {t("mission.madacause_p2")}
              </p>
            </div>
            <Link
              to="/don"
              className="inline-flex items-center gap-3 bg-secondary hover:bg-secondary/90 text-white font-bold px-8 py-4 uppercase tracking-widest text-sm transition-transform hover:-translate-y-1 shadow-lg"
            >
              <HandHeart size={18} /> {t("mission.cta_donate")}
            </Link>
          </div>
          <div className="aspect-[4/3] relative bg-muted">
            <img
              src="/images/photos/kids-football-2.jpg"
              className="object-cover w-full h-full absolute inset-0"
              alt="Kids playing football"
            />
          </div>
        </div>

        {/* How donation helps */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display text-foreground inline-flex flex-col items-center">
              {t("mission.how_donation_helps")}
              <span className="w-24 h-1 bg-accent mt-6"></span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { amount: "5€", impact: t("mission.impact_5") },
              { amount: "20€", impact: t("mission.impact_20") },
              { amount: "50€", impact: t("mission.impact_50") },
              { amount: "100€", impact: t("mission.impact_100") },
            ].map((item) => (
              <div key={item.amount} className="bg-card border-t-4 border-t-secondary border-x border-b border-x-border border-b-border p-8 text-center shadow-sm hover:shadow-xl transition-shadow group">
                <div className="text-5xl font-display text-foreground mb-4 group-hover:text-secondary transition-colors">{item.amount}</div>
                <p className="text-sm text-muted-foreground font-serif leading-relaxed">{item.impact}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Partner associations */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display text-foreground inline-flex flex-col items-center">
              {t("mission.partners")}
              <span className="w-24 h-1 bg-primary mt-6"></span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PARTNER_ASSOCIATIONS.map((p) => (
              <div key={p.name} className="bg-card border border-border p-6 flex gap-5 items-center group hover:border-primary/50 transition-colors">
                <div className="text-4xl flex-shrink-0 grayscale group-hover:grayscale-0 transition-all">{p.emoji}</div>
                <div>
                  <div className="font-bold text-foreground mb-1">{p.name}</div>
                  <div className="text-xs font-serif text-muted-foreground">{p.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
