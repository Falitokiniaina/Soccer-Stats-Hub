import { useTranslation } from "react-i18next";
import { User, Settings, Trophy, Shield } from "lucide-react";

export default function Profile() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="bg-card border border-white/10 rounded-2xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-primary/20 to-secondary/20 border-b border-white/5"></div>
          
          <div className="relative pt-16 flex flex-col md:flex-row items-center md:items-end gap-6">
            <div className="w-32 h-32 rounded-full bg-background border-4 border-card flex items-center justify-center shadow-xl">
              <User className="w-16 h-16 text-muted-foreground" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-display text-white mb-1">Fan Connecté</h1>
              <p className="text-muted-foreground mb-4">fan@example.com</p>
            </div>
            <div className="flex gap-3">
              <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium flex items-center gap-2">
                <Settings size={16} /> Paramètres
              </button>
            </div>
          </div>
        </div>

        <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-6 text-center mb-8 flex flex-col items-center">
          <Shield className="w-12 h-12 text-secondary mb-4" />
          <h2 className="text-xl font-display text-white mb-2">{t("common.login_required")}</h2>
          <p className="text-muted-foreground mb-6">Cette page est un espace réservé. Veuillez vous connecter pour voir votre historique de pronostics et gérer votre profil.</p>
          <button className="bg-primary text-primary-foreground font-bold px-8 py-3 rounded-full hover:scale-105 transition-transform shadow-[0_0_15px_rgba(57,255,20,0.3)]">
            Se Connecter / S'inscrire
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 opacity-50 pointer-events-none">
          <div className="bg-card border border-white/5 rounded-xl p-6">
            <h3 className="text-xl font-display text-white mb-4 flex items-center gap-2">
              <Trophy className="text-accent" /> Mes Pronostics
            </h3>
            <div className="space-y-4">
              <div className="bg-background border border-white/5 p-4 rounded-lg text-center text-muted-foreground text-sm">
                Connectez-vous pour voir vos statistiques.
              </div>
            </div>
          </div>
          
          <div className="bg-card border border-white/5 rounded-xl p-6">
            <h3 className="text-xl font-display text-white mb-4">Badges & Récompenses</h3>
            <div className="flex flex-wrap gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center">?</div>
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center">?</div>
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center">?</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}