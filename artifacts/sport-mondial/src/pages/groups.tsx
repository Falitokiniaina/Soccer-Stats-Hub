import { useTranslation } from "react-i18next";
import { useGetGroupStandings } from "@workspace/api-client-react";

export default function Groups() {
  const { t } = useTranslation();
  const { data: groups, isLoading } = useGetGroupStandings();

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <h1 className="text-4xl font-display text-white mb-8">{t("nav.groups")} & Bracket</h1>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {groups?.map(group => (
            <div key={group.group} className="bg-card border border-white/10 rounded-xl overflow-hidden">
              <div className="bg-sidebar px-4 py-3 border-b border-white/5 font-display text-xl text-primary">
                {t("groups.group_label")} {group.group}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground bg-background/50">
                    <tr>
                      <th className="px-4 py-2">{t("groups.team")}</th>
                      <th className="px-2 py-2 text-center" title={t("groups.col_played")}>{t("groups.col_played_abbr")}</th>
                      <th className="px-2 py-2 text-center" title={t("groups.col_goal_diff")}>{t("groups.col_goal_diff_abbr")}</th>
                      <th className="px-4 py-2 text-center font-bold text-white">{t("groups.col_points_abbr")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.teams.map((team, idx) => (
                      <tr key={team.team} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <span className="w-4 text-muted-foreground text-xs">{idx + 1}</span>
                          <span>{team.flag}</span>
                          <span className="font-medium">{team.team}</span>
                        </td>
                        <td className="px-2 py-3 text-center text-muted-foreground">{team.played}</td>
                        <td className="px-2 py-3 text-center text-muted-foreground">{team.goalsFor - team.goalsAgainst}</td>
                        <td className="px-4 py-3 text-center font-bold text-primary">{team.points}</td>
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
        <h2 className="text-3xl font-display text-white mb-8">{t("groups.bracket_title")}</h2>
        <div className="bg-card border border-white/10 rounded-xl p-8 text-center text-muted-foreground">
          {t("groups.bracket_coming")}
        </div>
      </div>
    </div>
  );
}
