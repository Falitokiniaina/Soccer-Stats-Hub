import { useTranslation } from "react-i18next";
import { Heart, Globe, Users, Trophy } from "lucide-react";
import { useGetAdminStats } from "@workspace/api-client-react";

export default function Mission() {
  const { t } = useTranslation();
  const { data: stats } = useGetAdminStats();

  return (
    <div className="min-h-screen">
      <header className="pt-24 pb-16 bg-sidebar border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1508344928928-7137b29de216?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-display text-white mb-6">LA MISSION</h1>
          <p className="text-xl text-primary max-w-2xl mx-auto">
            {t("hero.mission_statement")}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
          <div>
            <h2 className="text-3xl font-display text-white mb-6 flex items-center gap-3">
              <Globe className="text-primary" /> {t("mission.our_story")}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-4">
              Sport Pour Tous est né d'une conviction simple : l'énergie générée par les grands événements sportifs mondiaux peut être canalisée pour créer un impact humain réel.
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Alors que le monde entier tourne les yeux vers la Coupe du Monde 2026, nous voulons utiliser cette attention pour mettre en lumière ceux qui en ont le plus besoin : les enfants malades dans les hôpitaux de Madagascar.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative aspect-video">
            <img src="https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80" className="object-cover w-full h-full" alt="Sports unity" />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-24">
          <div className="bg-card border border-white/5 p-8 rounded-2xl text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-4" />
            <div className="text-4xl font-display text-white mb-2">{stats?.totalUsers || "10K"}+</div>
            <div className="text-muted-foreground uppercase tracking-wider text-sm">Membres Actifs</div>
          </div>
          <div className="bg-card border border-white/5 p-8 rounded-2xl text-center">
            <Trophy className="w-12 h-12 text-accent mx-auto mb-4" />
            <div className="text-4xl font-display text-white mb-2">{stats?.totalPredictions || "50K"}+</div>
            <div className="text-muted-foreground uppercase tracking-wider text-sm">Pronostics</div>
          </div>
          <div className="bg-card border border-secondary/30 p-8 rounded-2xl text-center bg-secondary/5">
            <Heart className="w-12 h-12 text-secondary mx-auto mb-4" />
            <div className="text-4xl font-display text-white mb-2">{stats?.totalDonationEuros || "0"} €</div>
            <div className="text-secondary/80 uppercase tracking-wider text-sm">Dons Récoltés</div>
          </div>
        </div>

      </main>
    </div>
  );
}