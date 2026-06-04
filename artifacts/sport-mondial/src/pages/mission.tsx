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
    <div className="min-h-screen">
      {/* Hero */}
      <header className="pt-24 pb-16 bg-sidebar border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1508344928928-7137b29de216?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar to-transparent" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-display text-foreground mb-6">{t("mission.title")}</h1>
          <p className="text-xl text-primary max-w-2xl mx-auto">{t("hero.mission_statement")}</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 space-y-24">

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-card border border-border p-8 rounded-2xl text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-4" />
            <div className="text-4xl font-display text-foreground mb-2">10 000+</div>
            <div className="text-muted-foreground uppercase tracking-wider text-sm">{t("mission.stat_members")}</div>
          </div>
          <div className="bg-card border border-border p-8 rounded-2xl text-center">
            <Trophy className="w-12 h-12 text-accent mx-auto mb-4" />
            <div className="text-4xl font-display text-foreground mb-2">50 000+</div>
            <div className="text-muted-foreground uppercase tracking-wider text-sm">{t("mission.stat_predictions")}</div>
          </div>
          <div className="bg-card border border-secondary/30 p-8 rounded-2xl text-center bg-secondary/5">
            <Heart className="w-12 h-12 text-secondary mx-auto mb-4" />
            <div className="text-4xl font-display text-foreground mb-2">{(donationConfig?.totalCollectedEuros ?? 0).toLocaleString("fr-FR")} €</div>
            <div className="text-secondary/80 uppercase tracking-wider text-sm">{t("mission.stat_donations")}</div>
          </div>
        </div>

        {/* Our Story */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-display text-foreground mb-6 flex items-center gap-3">
              <Globe className="text-primary" /> {t("mission.our_story")}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-4">
              {t("mission.our_story_p1")}
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {t("mission.our_story_p2")}
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-border shadow-2xl relative aspect-video">
            <img
              src="https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80"
              className="object-cover w-full h-full"
              alt="Sports unity"
            />
          </div>
        </div>

        {/* Why sports matters */}
        <div>
          <h2 className="text-3xl font-display text-center text-foreground mb-12 flex items-center justify-center gap-3">
            <Trophy className="text-accent" /> {t("mission.why_sports")}
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Users className="w-8 h-8" />, title: t("mission.ws_community"), body: t("mission.ws_community_body") },
              { icon: <School className="w-8 h-8" />, title: t("mission.ws_education"), body: t("mission.ws_education_body") },
              { icon: <ShieldCheck className="w-8 h-8" />, title: t("mission.ws_health"), body: t("mission.ws_health_body") },
            ].map((card) => (
              <div key={card.title} className="bg-card border border-border rounded-2xl p-8 text-center">
                <div className="text-primary mb-4 flex justify-center">{card.icon}</div>
                <h3 className="text-xl font-display text-foreground mb-3">{card.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{card.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Madagascar cause */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="rounded-2xl overflow-hidden border border-border shadow-2xl relative aspect-video order-last md:order-first">
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80"
              className="object-cover w-full h-full"
              alt="Hospital Madagascar"
            />
          </div>
          <div>
            <h2 className="text-3xl font-display text-foreground mb-6 flex items-center gap-3">
              <Stethoscope className="text-secondary" /> {t("mission.madagascar_cause")}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-4">
              {t("mission.madacause_p1")}
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              {t("mission.madacause_p2")}
            </p>
            <Link
              to="/don"
              className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-foreground font-bold px-8 py-3 rounded-full shadow-[0_0_20px_rgba(230,57,70,0.3)] hover:scale-105 transition-all"
            >
              <HandHeart size={18} /> {t("mission.cta_donate")}
            </Link>
          </div>
        </div>

        {/* How donation helps */}
        <div>
          <h2 className="text-3xl font-display text-center text-foreground mb-12 flex items-center justify-center gap-3">
            <HandHeart className="text-secondary" /> {t("mission.how_donation_helps")}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { amount: "5€", impact: t("mission.impact_5") },
              { amount: "20€", impact: t("mission.impact_20") },
              { amount: "50€", impact: t("mission.impact_50") },
              { amount: "100€", impact: t("mission.impact_100") },
            ].map((item) => (
              <div key={item.amount} className="bg-card border border-secondary/20 rounded-xl p-6 text-center hover:border-secondary/50 transition-colors">
                <div className="text-4xl font-display text-secondary mb-3">{item.amount}</div>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.impact}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Partner associations */}
        <div>
          <h2 className="text-3xl font-display text-center text-foreground mb-12 flex items-center justify-center gap-3">
            <Building2 className="text-primary" /> {t("mission.partners")}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PARTNER_ASSOCIATIONS.map((p) => (
              <div key={p.name} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-colors flex gap-4 items-start">
                <div className="text-4xl flex-shrink-0">{p.emoji}</div>
                <div>
                  <div className="font-bold text-foreground mb-1">{p.name}</div>
                  <div className="text-sm text-muted-foreground mb-2">{p.role}</div>
                  <div className="text-xs text-primary/70">{p.country}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="max-w-2xl mx-auto bg-card border border-border rounded-2xl p-10 text-center">
          <Mail className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-display text-foreground mb-4">{t("mission.contact_title")}</h2>
          <p className="text-muted-foreground mb-6 text-lg">{t("mission.contact_desc")}</p>
          <div className="space-y-3">
            <a
              href="mailto:contact@sportpourtous.org"
              className="flex items-center justify-center gap-2 text-primary hover:underline font-medium"
            >
              <Mail size={16} /> contact@sportpourtous.org
            </a>
            <a
              href="https://wa.me/33753334545"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-green-400 hover:underline font-medium"
            >
              📱 WhatsApp : +33 7 53 33 45 45
            </a>
          </div>
        </div>

      </main>
    </div>
  );
}
