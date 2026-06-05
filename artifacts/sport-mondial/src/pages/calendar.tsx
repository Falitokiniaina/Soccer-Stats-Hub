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
    <div className="flex flex-col items-center flex-1 gap-3 min-w-0">
      <div className="relative w-16 h-12 sm:w-20 sm:h-14 flex items-center justify-center">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={`Drapeau ${name}`}
            className="w-full h-full object-cover shadow-md border border-border"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
              const next = e.currentTarget.nextElementSibling as HTMLElement | null;
              if (next) next.style.display = "block";
            }}
          />
        ) : null}
        <span
          className="text-4xl"
          style={{ display: imgUrl ? "none" : "block" }}
        >
          {flag || "🏳️"}
        </span>
      </div>
      <div className="font-bold uppercase tracking-wide text-center text-xs sm:text-sm px-1 w-full truncate">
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
    <div className="bg-grain min-h-screen">
      <div className="relative pt-32 pb-16 bg-foreground text-background mb-12">
        <div className="absolute inset-0 z-0">
          <img src="/images/photos/pitch-aerial.jpg" alt="Pitch" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent"></div>
        </div>
        <div className="container-responsive lg:pl-16! relative z-10">
          <h1 className="text-5xl md:text-7xl font-display text-background mb-6 text-shadow-md">
            {t("nav.calendar")}
          </h1>
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-start sm:items-center p-6 bg-background/10 backdrop-blur-sm border border-background/20 inline-flex">
            <select
              className="bg-transparent border-b-2 border-primary text-background text-lg font-display uppercase tracking-widest focus:outline-none focus:border-background pb-1 min-w-[150px] appearance-none"
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
            >
              <option value="" className="text-foreground">{t("calendar.all_groups")}</option>
              {["A","B","C","D","E","F","G","H","I","J","K","L"].map(g => (
                <option key={g} value={g} className="text-foreground">{t("calendar.group")} {g}</option>
              ))}
            </select>
            <span className="hidden sm:block text-background/30">/</span>
            <select
              className="bg-transparent border-b-2 border-secondary text-background text-lg font-display uppercase tracking-widest focus:outline-none focus:border-background pb-1 min-w-[180px] appearance-none"
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
            >
              <option value="" className="text-foreground">{t("calendar.all_stages")}</option>
              {Object.keys(STAGE_I18N_KEYS).map(key => (
                <option key={key} value={key} className="text-foreground">{t(STAGE_I18N_KEYS[key])}</option>
              ))}
            </select>
            
            <button
              onClick={handleICalExport}
              disabled={!matches?.length}
              className="ml-auto flex items-center gap-2 px-5 py-3 bg-background text-foreground hover:bg-background/90 font-bold uppercase tracking-widest text-xs transition-colors disabled:opacity-50"
            >
              <Download size={16} /> {t("calendar.export_ical")}
            </button>
          </div>
        </div>
      </div>

      <div className="container-responsive lg:pl-16! pb-24">
        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground font-display text-2xl animate-pulse">{t("common.loading")}</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {matches?.map(match => (
              <div
                key={match.id}
                className="bg-card border border-border p-6 hover:border-primary transition-all flex flex-col relative group shadow-sm hover:shadow-xl"
              >
                {/* Stage + Date */}
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-muted-foreground bg-muted px-2 py-1">
                    {stageLabel(match.stage)}
                    {match.group ? ` — GRP ${match.group}` : ""}
                  </span>
                  <span className="text-primary font-display text-xl">
                    {new Date(match.kickoffUtc).toLocaleDateString()}
                  </span>
                </div>

                {/* Teams */}
                <div className="flex items-center justify-between gap-2 mb-8">
                  <TeamBadge name={match.homeTeam} flag={match.homeFlag} />

                  <div className="px-4 text-center shrink-0">
                    <div className="font-display text-3xl sm:text-4xl text-foreground mb-1">
                      {match.status === "finished"
                        ? `${match.homeScore} - ${match.awayScore}`
                        : <span className="text-muted-foreground text-2xl flex flex-col items-center"><Clock size={16} className="mb-1 opacity-50"/> {new Date(match.kickoffUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      }
                    </div>
                    {match.status === "finished" && (
                      <span className="text-[10px] uppercase tracking-widest px-2 bg-foreground text-background font-bold">{t("calendar.finished", { defaultValue: "Terminé" })}</span>
                    )}
                  </div>

                  <TeamBadge name={match.awayTeam} flag={match.awayFlag} />
                </div>

                {/* Venue */}
                <div className="mt-auto pt-4 border-t border-border text-xs font-serif italic text-muted-foreground flex items-center justify-center gap-2">
                  <MapPin size={12} className="shrink-0 text-primary" />
                  <span className="truncate">{match.stadium}, {match.city}</span>
                </div>

                {/* Hover CTA */}
                {match.status === "scheduled" && (
                  <div className="absolute inset-0 bg-background/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center border border-primary">
                    <a
                      href="/predictions"
                      className="bg-primary text-primary-foreground font-bold uppercase tracking-widest px-8 py-3 shadow-lg hover:bg-primary/90 transition-colors transform group-hover:scale-105 duration-300"
                    >
                      {t("calendar.predict")}
                    </a>
                  </div>
                )}
              </div>
            ))}
            {!matches?.length && (
              <div className="col-span-full text-center py-20 text-muted-foreground font-serif italic text-lg border border-dashed border-border bg-card">
                {t("common.no_data")}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
