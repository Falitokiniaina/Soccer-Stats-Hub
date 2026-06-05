import { useTranslation } from "react-i18next";
import { useListMatches, useGetLeaderboard, useCreatePrediction } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Share2, Lock, Zap } from "lucide-react";
import { useAuth } from "@clerk/react";
import { useCallback, useState } from "react";
import { useMatchSocket, type MatchResultEvent } from "@/hooks/useMatchSocket";
import { useQueryClient } from "@tanstack/react-query";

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
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
        <h1 className="text-4xl font-display text-foreground">{t("nav.predictions")}</h1>
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-md transition-colors"
        >
          <Share2 size={16} /> {t("predictions.share")}
        </button>
      </div>

      {Object.keys(liveResults).length > 0 && (
        <div className="mb-8 flex flex-col gap-2">
          {Object.values(liveResults).map((r) => (
            <div
              key={r.matchId}
              className="flex items-center gap-3 bg-primary/10 border border-primary/30 rounded-xl px-5 py-3 animate-pulse-once"
            >
              <Zap className="text-primary shrink-0" size={18} />
              <span className="font-bold text-primary text-sm">RÉSULTAT EN DIRECT</span>
              <span className="text-foreground text-sm font-medium">
                {r.homeTeam} <span className="font-display text-primary mx-1">{r.homeScore} – {r.awayScore}</span> {r.awayTeam}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-display text-foreground mb-4">{t("predictions.upcoming_matches")}</h2>

          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
          ) : (
            upcomingMatches?.map((match) => {
              const live = liveResults[match.id];
              return (
                <div key={match.id} className="bg-card border border-border rounded-xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-sm text-muted-foreground">
                      {new Date(match.kickoffUtc).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2">
                      {live && (
                        <div className="flex items-center gap-1 text-xs bg-primary/20 text-primary px-2 py-1 rounded font-bold">
                          <Zap size={11} /> EN DIRECT
                        </div>
                      )}
                      <div className="text-xs bg-primary/20 text-primary px-2 py-1 rounded uppercase font-bold tracking-wider">
                        {match.stage}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-8">
                    <div className="flex-1 text-center">
                      <div className="text-4xl mb-2">{match.homeFlag || "🏳️"}</div>
                      <div className="font-bold">{match.homeTeam}</div>
                    </div>
                    <div className="px-4 font-display text-2xl text-muted-foreground">
                      {live ? (
                        <span className="text-primary">
                          {live.homeScore} – {live.awayScore}
                        </span>
                      ) : (
                        "VS"
                      )}
                    </div>
                    <div className="flex-1 text-center">
                      <div className="text-4xl mb-2">{match.awayFlag || "🏳️"}</div>
                      <div className="font-bold">{match.awayTeam}</div>
                    </div>
                  </div>

                  {isSignedIn ? (
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handlePredict(match.id, "home")}
                        disabled={createPrediction.isPending}
                        className="bg-white/5 hover:bg-primary/20 hover:text-primary hover:border-primary/50 border border-transparent p-3 rounded-lg transition-all font-bold disabled:opacity-50"
                      >
                        1
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePredict(match.id, "draw")}
                        disabled={createPrediction.isPending}
                        className="bg-white/5 hover:bg-white/20 border border-transparent p-3 rounded-lg transition-all font-bold disabled:opacity-50"
                      >
                        N
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePredict(match.id, "away")}
                        disabled={createPrediction.isPending}
                        className="bg-white/5 hover:bg-primary/20 hover:text-primary hover:border-primary/50 border border-transparent p-3 rounded-lg transition-all font-bold disabled:opacity-50"
                      >
                        2
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground border border-border rounded-lg bg-white/5">
                      <Lock size={14} />
                      <a href="/sign-in" className="text-primary hover:underline">{t("predictions.login_to_predict")}</a>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div>
          <div className="bg-card border border-accent/30 rounded-xl p-6 sticky top-24">
            <h2 className="text-2xl font-display text-accent mb-6 flex items-center gap-2">
              <Trophy /> {t("predictions.top_prophets")}
            </h2>

            <div className="space-y-4">
              {leaders?.map((l, i) => (
                <div
                  key={l.userId}
                  className="flex items-center gap-4 bg-background/50 p-3 rounded-lg border border-border"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-display text-xl ${
                      i === 0
                        ? "bg-accent text-accent-foreground"
                        : i === 1
                        ? "bg-gray-300 text-background"
                        : i === 2
                        ? "bg-amber-700 text-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {l.rank}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm">{l.displayName}</div>
                    <div className="text-xs text-muted-foreground">
                      {Math.round(l.accuracy * 100)}{t("predictions.accuracy")}
                    </div>
                  </div>
                  <div className="font-display text-xl text-primary">
                    {l.totalPoints} <span className="text-sm">pts</span>
                  </div>
                </div>
              ))}

              {!leaders?.length && (
                <p className="text-center text-muted-foreground text-sm py-4">{t("common.no_data")}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
