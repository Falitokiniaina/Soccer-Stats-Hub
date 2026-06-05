import { useTranslation } from "react-i18next";
import { useListMatches, useGetLeaderboard, useCreatePrediction } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Share2, Lock, Zap } from "lucide-react";
import { useAuth } from "@clerk/react";
import { useCallback, useState } from "react";
import { useMatchSocket, type MatchResultEvent } from "@/hooks/useMatchSocket";
import { useQueryClient } from "@tanstack/react-query";
import { getFlagImageUrl } from "@/lib/countryFlags";

function FlagImg({ name, fallback, size = 80 }: { name: string, fallback: string | null | undefined, size?: 40 | 80 | 160 }) {
  const url = getFlagImageUrl(name, size);
  if (!url) return <span className="text-4xl">{fallback || "🏳️"}</span>;
  return <img src={url} alt={name} className="w-12 h-8 sm:w-16 sm:h-12 object-cover border border-border shadow-sm mx-auto" onError={(e) => { e.currentTarget.style.display="none"; }} />;
}

export default function Predictions() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { isSignedIn } = useAuth();
  const qc = useQueryClient();

  const { data: upcomingMatches, isLoading } = useListMatches({ upcoming: true });
  const { data: leaders, refetch: refetchLeaderboard } = useGetLeaderboard({ limit: 10 });
  const createPrediction = useCreatePrediction();

  const [liveResults, setLiveResults] = useState<Record<number, MatchResultEvent>>({});

  const handleMatchResult = useCallback((event: MatchResultEvent) => {
    setLiveResults((prev) => ({ ...prev, [event.matchId]: event }));
    refetchLeaderboard();
    qc.invalidateQueries({ queryKey: ["getLeaderboard"] });
    toast({
      title: `⚽ Résultat — ${event.homeTeam} vs ${event.awayTeam}`,
      description: `Score final : ${event.homeScore} – ${event.awayScore}`,
    });
  }, [refetchLeaderboard, qc, toast]);

  useMatchSocket(handleMatchResult);

  const handlePredict = (matchId: number, pick: string) => {
    if (!isSignedIn) {
      toast({
        title: t("common.login_required"),
        description: t("predictions.error_login"),
        variant: "destructive",
      });
      return;
    }
    createPrediction.mutate({ data: { matchId, pick } }, {
      onSuccess: () => {
        toast({
          title: t("predictions.saved"),
          description: t("predictions.saved_desc"),
        });
      },
      onError: () => {
        toast({
          title: t("common.error"),
          description: t("predictions.error_login"),
          variant: "destructive",
        });
      },
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: t("predictions.link_copied"), description: t("predictions.link_copied_desc") });
  };

  return (
    <div className="bg-grain min-h-screen">
      <div className="relative pt-32 pb-16 bg-foreground text-background mb-12">
        <div className="absolute inset-0 z-0">
          <img src="/images/photos/stadium-crowd.jpg" alt="Stadium crowd" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent"></div>
        </div>
        <div className="container-responsive lg:pl-16! relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-4 border-secondary pb-6">
            <h1 className="text-5xl md:text-7xl font-display text-background text-shadow-md">
              {t("nav.predictions")}
            </h1>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-2 bg-background/10 hover:bg-background/20 border border-background/20 text-sm font-bold uppercase tracking-widest text-background px-5 py-3 transition-colors"
            >
              <Share2 size={16} /> {t("predictions.share")}
            </button>
          </div>
        </div>
      </div>

      <div className="container-responsive lg:pl-16! pb-24">
        {Object.keys(liveResults).length > 0 && (
          <div className="mb-10 flex flex-col gap-4">
            {Object.values(liveResults).map((r) => (
              <div
                key={r.matchId}
                className="flex items-center gap-4 bg-primary text-primary-foreground p-6 shadow-xl border-l-8 border-secondary animate-in slide-in-from-top-4"
              >
                <Zap className="shrink-0 animate-pulse" size={24} />
                <div className="hidden sm:block text-[10px] font-bold uppercase tracking-widest leading-tight">{t("predictions.live_result", { defaultValue: "Résultat\nen direct" })}</div>
                <div className="w-px h-8 bg-primary-foreground/30 mx-2 hidden sm:block"></div>
                <span className="text-xl font-medium text-center sm:text-left">
                  {r.homeTeam} <span className="font-display text-3xl mx-4">{r.homeScore} – {r.awayScore}</span> {r.awayTeam}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-8 space-y-8">
            <h2 className="text-3xl font-display text-foreground border-b border-border pb-4">{t("predictions.upcoming_matches")}</h2>

            {isLoading ? (
              <div className="text-center py-16 text-muted-foreground font-display text-2xl animate-pulse">{t("common.loading")}</div>
            ) : (
              <div className="space-y-6">
                {upcomingMatches?.map((match) => {
                  const live = liveResults[match.id];
                  return (
                    <div key={match.id} className="bg-card border border-border shadow-md hover:shadow-xl transition-shadow relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-1 bg-secondary h-full"></div>
                      
                      <div className="px-6 py-4 border-b border-border/50 flex justify-between items-center bg-muted/30">
                        <div className="text-sm font-serif text-muted-foreground italic">
                          {new Date(match.kickoffUtc).toLocaleString()}
                        </div>
                        <div className="flex items-center gap-3">
                          {live && (
                            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-primary text-primary-foreground px-2 py-1 shadow-sm animate-pulse">
                              <Zap size={10} /> {t("predictions.live", { defaultValue: "EN DIRECT" })}
                            </div>
                          )}
                          <div className="text-[10px] font-bold uppercase tracking-widest bg-foreground text-background px-2 py-1">
                            {match.stage}
                          </div>
                        </div>
                      </div>

                      <div className="p-8 pb-10">
                        <div className="flex items-center justify-between gap-4 relative">
                          <div className="flex-1 text-center">
                            <div className="mb-4"><FlagImg name={match.homeTeam} fallback={match.homeFlag} /></div>
                            <div className="font-bold text-lg uppercase tracking-wide truncate px-2">{match.homeTeam}</div>
                          </div>
                          
                          <div className="px-6 flex flex-col items-center">
                            <div className="font-display text-4xl text-muted-foreground mb-1">
                              {live ? (
                                <span className="text-primary">
                                  {live.homeScore} – {live.awayScore}
                                </span>
                              ) : (
                                "VS"
                              )}
                            </div>
                          </div>
                          
                          <div className="flex-1 text-center">
                            <div className="mb-4"><FlagImg name={match.awayTeam} fallback={match.awayFlag} /></div>
                            <div className="font-bold text-lg uppercase tracking-wide truncate px-2">{match.awayTeam}</div>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-muted/50 border-t border-border">
                        {isSignedIn ? (
                          <div className="grid grid-cols-3 gap-4">
                            <button
                              type="button"
                              onClick={() => handlePredict(match.id, "home")}
                              disabled={createPrediction.isPending}
                              className="bg-card border border-border hover:border-primary hover:text-primary p-4 shadow-sm transition-all font-display text-2xl disabled:opacity-50 group/btn"
                            >
                              1 <span className="block text-[10px] font-sans font-bold uppercase tracking-widest text-muted-foreground mt-1 group-hover/btn:text-primary">{t("predictions.win", { defaultValue: "Victoire" })}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePredict(match.id, "draw")}
                              disabled={createPrediction.isPending}
                              className="bg-card border border-border hover:border-foreground hover:text-foreground p-4 shadow-sm transition-all font-display text-2xl disabled:opacity-50 group/btn"
                            >
                              N <span className="block text-[10px] font-sans font-bold uppercase tracking-widest text-muted-foreground mt-1 group-hover/btn:text-foreground">{t("predictions.draw", { defaultValue: "Nul" })}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePredict(match.id, "away")}
                              disabled={createPrediction.isPending}
                              className="bg-card border border-border hover:border-primary hover:text-primary p-4 shadow-sm transition-all font-display text-2xl disabled:opacity-50 group/btn"
                            >
                              2 <span className="block text-[10px] font-sans font-bold uppercase tracking-widest text-muted-foreground mt-1 group-hover/btn:text-primary">{t("predictions.win", { defaultValue: "Victoire" })}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-3 py-6 text-sm font-bold uppercase tracking-widest text-muted-foreground border-2 border-dashed border-border bg-background">
                            <Lock size={16} />
                            <a href="/sign-in" className="text-foreground hover:text-primary hover:underline transition-colors">{t("predictions.login_to_predict")}</a>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-foreground text-background border-t-8 border-t-accent p-6 sm:p-8 sticky top-28 shadow-2xl">
              <h2 className="text-3xl font-display text-background mb-8 flex items-center gap-3 border-b border-background/10 pb-4">
                <Trophy className="text-accent" size={28} /> {t("predictions.top_prophets")}
              </h2>

              <div className="space-y-1">
                {leaders?.map((l, i) => (
                  <div
                    key={l.userId}
                    className={`flex items-center gap-4 p-4 border-b border-background/10 last:border-0 hover:bg-background/5 transition-colors ${i < 3 ? 'bg-background/5' : ''}`}
                  >
                    <div
                      className={`w-10 h-10 flex items-center justify-center font-display text-2xl shrink-0 ${
                        i === 0
                          ? "bg-accent text-accent-foreground shadow-[0_0_15px_rgba(251,191,36,0.5)]"
                          : i === 1
                          ? "bg-zinc-300 text-zinc-900"
                          : i === 2
                          ? "bg-amber-700 text-white"
                          : "bg-background border border-background/20 text-background/50"
                      }`}
                    >
                      {l.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-background text-base truncate">{l.displayName}</div>
                      <div className="text-xs font-serif text-background/50 italic">
                        {Math.round(l.accuracy * 100)}{t("predictions.accuracy")}
                      </div>
                    </div>
                    <div className="font-display text-3xl text-primary text-shadow-sm shrink-0">
                      {l.totalPoints}
                    </div>
                  </div>
                ))}

                {!leaders?.length && (
                  <p className="text-center text-background/50 font-serif italic py-8 border border-dashed border-background/20 mt-4">{t("common.no_data")}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
