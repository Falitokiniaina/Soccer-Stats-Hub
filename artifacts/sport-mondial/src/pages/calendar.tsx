import { useTranslation } from "react-i18next";
import { useListMatches } from "@workspace/api-client-react";
import { useState } from "react";
import { Calendar as CalIcon, Download, MapPin, Clock } from "lucide-react";
import { getFlagImageUrl } from "@/lib/countryFlags";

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

interface TeamBadgeProps {
  name: string;
  flag: string | null | undefined;
}

function TeamBadge({ name, flag }: TeamBadgeProps) {
  const imgUrl = getFlagImageUrl(name, 80);
  return (
    <div className="flex flex-col items-center flex-1 gap-2 min-w-0">
      <div className="relative w-14 h-10 sm:w-16 sm:h-11 flex items-center justify-center">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={`Drapeau ${name}`}
            className="w-full h-full object-cover rounded-sm shadow-md border border-border"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
              const next = e.currentTarget.nextElementSibling as HTMLElement | null;
              if (next) next.style.display = "block";
            }}
          />
        ) : null}
        <span
          className="text-3xl"
          style={{ display: imgUrl ? "none" : "block" }}
        >
          {flag || "🏳️"}
        </span>
      </div>
      <div className="font-semibold text-center text-xs sm:text-sm leading-tight px-1 w-full truncate">
        {name}
      </div>
    </div>
  );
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

  const stageLabel = (stage: string) =>
    t(STAGE_I18N_KEYS[stage] ?? "calendar.stage_group", { defaultValue: stage });

  return (
    <div className="container mx-auto px-4 sm:px-6 py-20 sm:py-24 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl sm:text-4xl font-display text-foreground flex items-center gap-3">
          <CalIcon className="text-primary shrink-0" />
          {t("nav.calendar")}
        </h1>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <select
            className="flex-1 sm:flex-none bg-card border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-foreground min-w-[120px]"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="">{t("calendar.all_groups")}</option>
            {["A","B","C","D","E","F","G","H","I","J","K","L"].map(g => (
              <option key={g} value={g}>{t("calendar.group")} {g}</option>
            ))}
          </select>
          <select
            className="flex-1 sm:flex-none bg-card border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary text-foreground min-w-[140px]"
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
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-md text-sm transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            <Download size={14} /> {t("calendar.export_ical")}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground text-lg">{t("common.loading")}</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matches?.map(match => (
            <div
              key={match.id}
              className="bg-card border border-border rounded-xl p-4 sm:p-5 hover:border-primary/50 transition-all flex flex-col relative group shadow-sm hover:shadow-md"
            >
              {/* Stage + Date */}
              <div className="text-xs text-muted-foreground mb-3 flex justify-between items-center gap-2">
                <span className="uppercase tracking-wide font-medium truncate">
                  {stageLabel(match.stage)}
                  {match.group ? ` — ${t("calendar.group")} ${match.group}` : ""}
                </span>
                <span className="text-primary font-semibold shrink-0">
                  {new Date(match.kickoffUtc).toLocaleDateString()}
                </span>
              </div>

              {/* Teams */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <TeamBadge name={match.homeTeam} flag={match.homeFlag} />

                <div className="px-2 text-center shrink-0">
                  <div className="text-xs text-muted-foreground mb-1 font-bold">VS</div>
                  <div className="font-display text-xl sm:text-2xl text-foreground">
                    {match.status === "finished"
                      ? `${match.homeScore} — ${match.awayScore}`
                      : <span className="flex items-center gap-1 text-base"><Clock size={12} className="text-muted-foreground" />{new Date(match.kickoffUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    }
                  </div>
                  {match.status === "finished" && (
                    <div className="mt-1">
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-primary/10 text-primary rounded-full font-bold">Terminé</span>
                    </div>
                  )}
                </div>

                <TeamBadge name={match.awayTeam} flag={match.awayFlag} />
              </div>

              {/* Venue */}
              <div className="mt-auto pt-3 border-t border-border text-xs text-muted-foreground flex items-center justify-center gap-1">
                <MapPin size={10} className="shrink-0" />
                <span className="truncate">{match.stadium}, {match.city}</span>
              </div>

              {/* Hover CTA */}
              {match.status === "scheduled" && (
                <div className="absolute inset-0 bg-background/85 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                  <a
                    href="/predictions"
                    className="bg-primary text-primary-foreground font-bold px-6 py-2 rounded-full shadow-lg hover:opacity-90 transition-opacity"
                  >
                    {t("calendar.predict")}
                  </a>
                </div>
              )}
            </div>
          ))}
          {!matches?.length && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              {t("common.no_data")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
