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
  if (!imgUrl) return <span className="text-base">{emoji}</span>;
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
    <div className="container mx-auto px-4 sm:px-6 py-20 sm:py-24 min-h-screen">
      <h1 className="text-3xl sm:text-4xl font-display text-foreground mb-8">
        {t("nav.groups")} &amp; Bracket
      </h1>

      {liveFlash && (
        <div className="mb-6 flex items-center gap-3 bg-primary/10 border border-primary/30 rounded-xl px-5 py-3">
          <Zap className="text-primary shrink-0 animate-pulse" size={18} />
          <span className="font-bold text-primary text-sm">RÉSULTAT EN DIRECT</span>
          <span className="text-foreground text-sm font-medium">
            {liveFlash.homeTeam}{" "}
            <span className="font-display text-primary mx-1">
              {liveFlash.homeScore} – {liveFlash.awayScore}
            </span>{" "}
            {liveFlash.awayTeam} — classements mis à jour
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups?.map(group => (
            <div key={group.group} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="bg-sidebar px-4 py-3 border-b border-border font-display text-xl text-primary">
                {t("groups.group_label")} {group.group}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground bg-muted/40">
                    <tr>
                      <th className="px-3 py-2">{t("groups.team")}</th>
                      <th className="px-2 py-2 text-center" title={t("groups.col_played")}>{t("groups.col_played_abbr")}</th>
                      <th className="px-2 py-2 text-center" title={t("groups.col_goal_diff")}>{t("groups.col_goal_diff_abbr")}</th>
                      <th className="px-3 py-2 text-center font-bold text-foreground">{t("groups.col_points_abbr")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.teams.map((team, idx) => (
                      <tr
                        key={team.team}
                        className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${idx < 2 ? "relative" : ""}`}
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-4 text-xs shrink-0 font-bold ${idx < 2 ? "text-primary" : "text-muted-foreground"}`}>
                              {idx + 1}
                            </span>
                            <TeamFlag teamName={team.team} emoji={team.flag} size={22} />
                            <span className="font-medium truncate">{team.team}</span>
                          </div>
                        </td>
                        <td className="px-2 py-2.5 text-center text-muted-foreground">{team.played}</td>
                        <td className="px-2 py-2.5 text-center text-muted-foreground">
                          {team.goalsFor - team.goalsAgainst > 0
                            ? `+${team.goalsFor - team.goalsAgainst}`
                            : team.goalsFor - team.goalsAgainst}
                        </td>
                        <td className="px-3 py-2.5 text-center font-bold text-primary">{team.points}</td>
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
      <div className="mt-16">
        <h2 className="text-2xl sm:text-3xl font-display text-foreground mb-8">{t("groups.bracket_title")}</h2>
        <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
          {t("groups.bracket_coming")}
        </div>
      </div>
    </div>
  );
}
