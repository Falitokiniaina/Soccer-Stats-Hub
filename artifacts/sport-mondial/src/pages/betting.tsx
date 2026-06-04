import { useTranslation } from "react-i18next";
import { useListMatches, useTrackAffiliateClick } from "@workspace/api-client-react";
import { AlertTriangle, ExternalLink } from "lucide-react";

export default function Betting() {
  const { t } = useTranslation();
  const { data: matches, isLoading } = useListMatches({ upcoming: true });
  const trackClick = useTrackAffiliateClick();

  const handleAffiliateClick = (platform: string, matchId?: number) => {
    trackClick.mutate({ data: { platform, matchId } });
    // In a real app, open the affiliate link in a new tab
    alert(`Redirection vers ${platform} (lien d'affiliation)`);
  };

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="bg-secondary/10 border-l-4 border-secondary p-4 rounded-r-md mb-8 flex items-start gap-4">
        <AlertTriangle className="text-secondary shrink-0 mt-1" />
        <div>
          <h3 className="font-bold text-secondary mb-1">Jeu Responsable / Responsible Gambling (18+)</h3>
          <p className="text-sm text-muted-foreground">
            Les jeux d'argent comportent des risques: endettement, isolement, dépendance. Pour être aidé, appelez le 09-74-75-13-13 (appel non surtaxé).
            En pariant via nos partenaires, vous soutenez également la plateforme.
          </p>
        </div>
      </div>

      <h1 className="text-4xl font-display text-foreground mb-8">Cotes & Paris</h1>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="bg-gradient-to-br from-[#007B5E] to-[#005c46] rounded-xl p-6 shadow-xl flex flex-col justify-between hover:scale-[1.02] transition-transform cursor-pointer" onClick={() => handleAffiliateClick('Bet365')}>
          <div>
            <h2 className="text-3xl font-display text-foreground mb-2 tracking-wider">BET365</h2>
            <p className="text-foreground/80 text-sm">Bonus de bienvenue jusqu'à 100€ en paris gratuits.</p>
          </div>
          <div className="mt-6 flex justify-end">
            <span className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-foreground px-4 py-2 rounded-md font-medium transition-colors">
              Parier sur Bet365 <ExternalLink size={16} />
            </span>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#000000] to-[#1a1a1a] rounded-xl p-6 shadow-xl border border-[#00e676]/30 flex flex-col justify-between hover:scale-[1.02] transition-transform cursor-pointer" onClick={() => handleAffiliateClick('Unibet')}>
          <div>
            <h2 className="text-3xl font-display text-[#00e676] mb-2 tracking-wider">UNIBET</h2>
            <p className="text-foreground/80 text-sm">Cotes boostées sur les matchs de la Coupe du Monde.</p>
          </div>
          <div className="mt-6 flex justify-end">
            <span className="flex items-center gap-2 bg-[#00e676] text-black hover:bg-[#00c853] px-4 py-2 rounded-md font-medium transition-colors">
              Parier sur Unibet <ExternalLink size={16} />
            </span>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-display text-foreground mb-6">Cotes des prochains matchs</h2>
      
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid gap-4">
          {matches?.filter(m => m.odds).map(match => (
            <div key={match.id} className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1 flex items-center justify-between w-full md:w-auto">
                <div className="font-bold flex items-center gap-2"><span className="text-2xl">{match.homeFlag}</span> {match.homeTeam}</div>
                <div className="text-muted-foreground px-4 text-sm font-bold">VS</div>
                <div className="font-bold flex items-center gap-2 flex-row-reverse">{match.awayTeam} <span className="text-2xl">{match.awayFlag}</span></div>
              </div>
              
              <div className="flex gap-2 w-full md:w-auto justify-center">
                <button onClick={() => handleAffiliateClick('Bet365', match.id)} className="flex flex-col items-center bg-background border border-border rounded-md w-16 py-1 hover:border-primary transition-colors">
                  <span className="text-xs text-muted-foreground">1</span>
                  <span className="font-bold text-primary">{match.odds?.home?.toFixed(2) || '-'}</span>
                </button>
                <button onClick={() => handleAffiliateClick('Bet365', match.id)} className="flex flex-col items-center bg-background border border-border rounded-md w-16 py-1 hover:border-primary transition-colors">
                  <span className="text-xs text-muted-foreground">N</span>
                  <span className="font-bold text-primary">{match.odds?.draw?.toFixed(2) || '-'}</span>
                </button>
                <button onClick={() => handleAffiliateClick('Bet365', match.id)} className="flex flex-col items-center bg-background border border-border rounded-md w-16 py-1 hover:border-primary transition-colors">
                  <span className="text-xs text-muted-foreground">2</span>
                  <span className="font-bold text-primary">{match.odds?.away?.toFixed(2) || '-'}</span>
                </button>
              </div>
            </div>
          ))}
          {!matches?.some(m => m.odds) && (
            <div className="text-center py-12 text-muted-foreground">Aucune cote disponible pour le moment.</div>
          )}
        </div>
      )}
    </div>
  );
}