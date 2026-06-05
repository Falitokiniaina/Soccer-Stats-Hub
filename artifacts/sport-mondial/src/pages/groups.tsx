import { useTranslation } from "react-i18next";
import { useGetGroupStandings } from "@workspace/api-client-react";
import { getFlagImageUrl } from "@/lib/countryFlags";
import { useMatchSocket, type MatchResultEvent } from "@/hooks/useMatchSocket";
import { useCallback, useState } from "react";
import { Zap } from "lucide-react";

interface TeamFlagProps {
  teamName: string;
  emoji: string;
  size?: number;
}

function TeamFlag({ teamName, emoji, size = 24 }: TeamFlagProps) {
  const imgUrl = getFlagImageUrl(teamName, 40);
  if (!imgUrl) return <span className="text-lg">{emoji}</span>;
  return (
    <img
      src={imgUrl}
      alt={teamName}
      width={size}
      height={Math.round(size * 0.67)}
      className="rounded-sm object-cover border border-border shadow-sm"
      loading="lazy"
      onError={(e) => {
        const el = e.currentTarget;
        el.style.display = "none";
        const span = document.createElement("span");
        span.textContent = emoji;
        el.parentNode?.insertBefore(span, el);
      }}
    />
  );
}

export default function Groups() {
  const { t } = useTranslation();
  const { data: groups, isLoading, refetch } = useGetGroupStandings();
  const [liveFlash, setLiveFlash] = useState<MatchResultEvent | null>(null);

  const handleMatchResult = useCallback((event: MatchResultEvent) => {
    setLiveFlash(event);
    refetch();
    setTimeout(() => setLiveFlash(null), 8000);
  }, [refetch]);

  useMatchSocket(handleMatchResult);

  return (
    <div className="bg-grain min-h-screen">
      <div className="relative pt-32 pb-16 bg-foreground text-background mb-12">
        <div className="absolute inset-0 z-0">
          <img src="/images/photos/stadium-crowd.jpg" alt="Stadium" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent"></div>
        </div>
        <div className="container-responsive lg:pl-16! relative z-10 border-b-4 border-secondary pb-6">
          <h1 className="text-5xl md:text-7xl font-display text-background text-shadow-md">
            {t("nav.groups")} <span className="text-background/50 font-serif italic text-3xl md:text-5xl">&amp; Bracket</span>
          </h1>
        </div>
      </div>

      <div className="container-responsive lg:pl-16! pb-24">
        {liveFlash && (
          <div className="mb-10 flex flex-col sm:flex-row items-center gap-4 bg-primary text-primary-foreground p-6 shadow-xl animate-in slide-in-from-top-4">
            <div className="flex items-center gap-2 font-bold uppercase tracking-widest">
              <Zap className="shrink-0 animate-pulse" size={20} />
              <span>{t("groups.live_result", { defaultValue: "RÉSULTAT EN DIRECT" })}</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-primary-foreground/30"></div>
            <span className="text-lg font-medium text-center sm:text-left">
              {liveFlash.homeTeam}{" "}
              <span className="font-display text-2xl mx-3">
                {liveFlash.homeScore} – {liveFlash.awayScore}
              </span>{" "}
              {liveFlash.awayTeam} <span className="text-sm opacity-80 italic font-serif ml-2">— {t("groups.standings_updated", { defaultValue: "classements mis à jour" })}</span>
            </span>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground font-display text-2xl animate-pulse">{t("common.loading")}</div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {groups?.map(group => (
              <div key={group.group} className="bg-card border border-border shadow-md hover:shadow-xl transition-shadow flex flex-col">
                <div className="bg-foreground text-background px-6 py-4 flex items-center justify-between border-b-4 border-primary">
                  <span className="font-display text-3xl">{t("groups.group_label")} {group.group}</span>
                </div>
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[10px] uppercase tracking-widest text-muted-foreground bg-muted/50 border-b border-border">
                      <tr>
                        <th className="px-4 py-3">{t("groups.team")}</th>
                        <th className="px-2 py-3 text-center" title={t("groups.col_played")}>{t("groups.col_played_abbr")}</th>
                        <th className="px-2 py-3 text-center" title={t("groups.col_goal_diff")}>{t("groups.col_goal_diff_abbr")}</th>
                        <th className="px-4 py-3 text-center font-bold">{t("groups.col_points_abbr")}</th>
                      </tr>
                    </thead>
                    <tbody className="font-medium text-base">
                      {group.teams.map((team, idx) => (
                        <tr
                          key={team.team}
                          className={`border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors ${idx < 2 ? "bg-primary/5 relative" : ""}`}
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className={`w-5 font-display text-lg shrink-0 text-center ${idx < 2 ? "text-primary" : "text-muted-foreground"}`}>
                                {idx + 1}
                              </span>
                              <TeamFlag teamName={team.team} emoji={team.flag} size={28} />
                              <span className="truncate">{team.team}</span>
                            </div>
                          </td>
                          <td className="px-2 py-4 text-center text-muted-foreground font-serif">{team.played}</td>
                          <td className="px-2 py-4 text-center text-muted-foreground font-serif">
                            {team.goalsFor - team.goalsAgainst > 0
                              ? `+${team.goalsFor - team.goalsAgainst}`
                              : team.goalsFor - team.goalsAgainst}
                          </td>
                          <td className="px-4 py-4 text-center font-display text-xl text-foreground bg-background/50">{team.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bracket Visualizer */}
        <div className="mt-24">
          <div className="flex items-center gap-6 mb-10 border-b-2 border-primary pb-4">
            <h2 className="text-4xl font-display text-foreground">{t("groups.bracket_title")}</h2>
          </div>
          <div className="bg-card border border-dashed border-border p-16 text-center shadow-inner relative overflow-hidden">
            <div className="absolute inset-0 bg-muted/50"></div>
            <div className="relative z-10">
              <span className="font-display text-5xl text-muted/30 block mb-4">🏆</span>
              <p className="text-xl font-serif italic text-muted-foreground max-w-lg mx-auto">
                {t("groups.bracket_coming")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
