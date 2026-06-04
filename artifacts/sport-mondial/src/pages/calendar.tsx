import { useTranslation } from "react-i18next";
import { useListMatches } from "@workspace/api-client-react";
import { useState } from "react";
import { Calendar as CalIcon, Download } from "lucide-react";

const STAGE_ICAL_LABELS: Record<string, string> = {
  group: "Group Stage",
  round_of_32: "Round of 32",
  round_of_16: "Round of 16",
  quarter_final: "Quarter Final",
  semi_final: "Semi Final",
  third_place: "3rd Place",
  final: "Final",
};

const STAGE_I18N_KEYS: Record<string, string> = {
  group: "calendar.stage_group",
  round_of_32: "calendar.stage_round_of_32",
  round_of_16: "calendar.stage_round_of_16",
  quarter_final: "calendar.stage_quarter_final",
  semi_final: "calendar.stage_semi_final",
  third_place: "calendar.stage_third_place",
  final: "calendar.stage_final",
};

function generateIcal(matches: any[]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sport Pour Tous//FIFA 2026//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:FIFA 2026",
    "X-WR-TIMEZONE:UTC",
  ];

  for (const m of matches) {
    const dt = new Date(m.kickoffUtc);
    const stamp = dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const end = new Date(dt.getTime() + 105 * 60 * 1000).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const stageLabel = STAGE_ICAL_LABELS[m.stage] ?? m.stage;
    lines.push(
      "BEGIN:VEVENT",
      `DTSTART:${stamp}`,
      `DTEND:${end}`,
      `SUMMARY:${m.homeTeam} vs ${m.awayTeam}`,
      `DESCRIPTION:${stageLabel}${m.group ? ` - Group ${m.group}` : ""}`,
      `LOCATION:${m.stadium ?? ""}, ${m.city ?? ""}`,
      `UID:fifa2026-${m.id}@sportpourtous`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export default function Calendar() {
  const { t } = useTranslation();
  const [filterGroup, setFilterGroup] = useState("");
  const [filterStage, setFilterStage] = useState("");

  const { data: matches, isLoading } = useListMatches({
    group: filterGroup || undefined,
    stage: filterStage || undefined,
  });

  const handleICalExport = () => {
    if (!matches?.length) return;
    const ical = generateIcal(matches);
    const blob = new Blob([ical], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fifa2026-schedule.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const stageLabel = (stage: string) => t(STAGE_I18N_KEYS[stage] ?? "calendar.stage_group", { defaultValue: stage });

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-display text-white flex items-center gap-3">
          <CalIcon className="text-primary" />
          {t("nav.calendar")}
        </h1>
        <div className="flex flex-wrap gap-3">
          <select
            className="bg-card border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-white"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="">{t("calendar.all_groups")}</option>
            {["A","B","C","D","E","F","G","H","I","J","K","L"].map(g => (
              <option key={g} value={g}>{t("calendar.group")} {g}</option>
            ))}
          </select>
          <select
            className="bg-card border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-white"
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
          >
            <option value="">{t("calendar.all_stages")}</option>
            {Object.keys(STAGE_I18N_KEYS).map(key => (
              <option key={key} value={key}>{t(STAGE_I18N_KEYS[key])}</option>
            ))}
          </select>
          <button
            onClick={handleICalExport}
            disabled={!matches?.length}
            className="flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/40 text-primary border border-primary/30 rounded-md text-sm transition-colors disabled:opacity-40"
          >
            <Download size={14} /> {t("calendar.export_ical")}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {matches?.map(match => (
            <div
              key={match.id}
              className="bg-card border border-white/5 rounded-xl p-6 hover:border-primary/50 transition-all flex flex-col relative group"
            >
              <div className="text-xs text-muted-foreground mb-4 uppercase tracking-wider flex justify-between">
                <span>
                  {stageLabel(match.stage)}
                  {match.group ? ` — ${t("calendar.group")} ${match.group}` : ""}
                </span>
                <span className="text-primary">{new Date(match.kickoffUtc).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col items-center flex-1">
                  <div className="text-4xl mb-2">{match.homeFlag || "🏳️"}</div>
                  <div className="font-bold text-center text-sm">{match.homeTeam}</div>
                </div>

                <div className="px-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">VS</div>
                  <div className="font-display text-2xl text-white">
                    {match.status === "finished"
                      ? `${match.homeScore} - ${match.awayScore}`
                      : new Date(match.kickoffUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>

                <div className="flex flex-col items-center flex-1">
                  <div className="text-4xl mb-2">{match.awayFlag || "🏳️"}</div>
                  <div className="font-bold text-center text-sm">{match.awayTeam}</div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-white/5 text-xs text-muted-foreground text-center">
                {match.stadium}, {match.city}
              </div>

              {match.status === "scheduled" && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                  <a
                    href="/predictions"
                    className="bg-primary text-primary-foreground font-bold px-6 py-2 rounded-full shadow-[0_0_15px_rgba(57,255,20,0.5)]"
                  >
                    {t("calendar.predict")}
                  </a>
                </div>
              )}
            </div>
          ))}
          {!matches?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              {t("common.no_data")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
