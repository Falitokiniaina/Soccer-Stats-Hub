import { useTranslation } from "react-i18next";
import { useListMatches } from "@workspace/api-client-react";
import { useState } from "react";

export default function Calendar() {
  const { t } = useTranslation();
  const [filterGroup, setFilterGroup] = useState("");
  const [filterStage, setFilterStage] = useState("");

  const { data: matches, isLoading } = useListMatches({
    group: filterGroup || undefined,
    stage: filterStage || undefined,
  });

  const handleICalExport = () => {
    alert("Export iCal (stub)");
  };

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-display text-white">{t("nav.calendar")}</h1>
        <div className="flex gap-4">
          <select 
            className="bg-card border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="">Tous les groupes</option>
            {['A','B','C','D','E','F','G','H','I','J','K','L'].map(g => (
              <option key={g} value={g}>Groupe {g}</option>
            ))}
          </select>
          <select 
            className="bg-card border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
          >
            <option value="">Toutes les phases</option>
            <option value="group">Phase de groupes</option>
            <option value="round_32">16èmes de finale</option>
            <option value="round_16">8èmes de finale</option>
            <option value="quarter">Quarts de finale</option>
            <option value="semi">Demi-finales</option>
            <option value="final">Finale</option>
          </select>
          <button 
            onClick={handleICalExport}
            className="px-4 py-2 bg-secondary text-white rounded-md text-sm hover:bg-secondary/80 transition-colors"
          >
            Exporter iCal
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {matches?.map(match => (
            <div key={match.id} className="bg-card border border-white/5 rounded-xl p-6 hover:border-primary/50 transition-all flex flex-col relative group">
              <div className="text-xs text-muted-foreground mb-4 uppercase tracking-wider flex justify-between">
                <span>{match.stage} {match.group ? `- Groupe ${match.group}` : ''}</span>
                <span className="text-primary">{new Date(match.kickoffUtc).toLocaleDateString()}</span>
              </div>
              
              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col items-center flex-1">
                  <div className="text-4xl mb-2">{match.homeFlag || '🏳️'}</div>
                  <div className="font-bold text-center text-sm">{match.homeTeam}</div>
                </div>
                
                <div className="px-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">VS</div>
                  <div className="font-display text-2xl text-white">
                    {match.status === 'finished' ? `${match.homeScore} - ${match.awayScore}` : new Date(match.kickoffUtc).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>

                <div className="flex flex-col items-center flex-1">
                  <div className="text-4xl mb-2">{match.awayFlag || '🏳️'}</div>
                  <div className="font-bold text-center text-sm">{match.awayTeam}</div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-white/5 text-xs text-muted-foreground text-center">
                {match.stadium}, {match.city}
              </div>

              {match.status === 'upcoming' && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                  <button className="bg-primary text-primary-foreground font-bold px-6 py-2 rounded-full shadow-[0_0_15px_rgba(57,255,20,0.5)]">
                    Pronostiquer
                  </button>
                </div>
              )}
            </div>
          ))}
          {!matches?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Aucun match trouvé.</div>
          )}
        </div>
      )}
    </div>
  );
}