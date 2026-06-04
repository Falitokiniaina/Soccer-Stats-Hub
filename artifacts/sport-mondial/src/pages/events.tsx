import { useTranslation } from "react-i18next";
import { useListEvents } from "@workspace/api-client-react";
import { useState } from "react";
import { MapPin, Calendar as CalendarIcon, Tag, Users } from "lucide-react";

const SURFACES = ["Land", "Water", "River", "Air", "Indoor"];

export default function Events() {
  const { t } = useTranslation();
  const [filterSport, setFilterSport] = useState("");
  const [filterUpcoming, setFilterUpcoming] = useState(true);

  const { data: events, isLoading } = useListEvents({
    sport: filterSport || undefined,
    upcoming: filterUpcoming,
  });

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-display text-foreground">{t("nav.events")}</h1>
        <button className="bg-primary text-primary-foreground font-bold px-6 py-2 rounded-md shadow-[0_0_10px_rgba(57,255,20,0.3)] hover:scale-105 transition-transform">
          {t("events.submit_form")}
        </button>
      </div>

      <div className="flex flex-wrap gap-4 mb-8 bg-card border border-border p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Sport / Surface:</label>
          <select 
            className="bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-primary text-foreground"
            value={filterSport}
            onChange={(e) => setFilterSport(e.target.value)}
          >
            <option value="">Tous les sports</option>
            {SURFACES.map(s => <option key={s} value={s}>{s}</option>)}
            <option value="Football">Football</option>
            <option value="Rugby">Rugby</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Période:</label>
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input 
              type="checkbox" 
              checked={filterUpcoming} 
              onChange={(e) => setFilterUpcoming(e.target.checked)}
              className="accent-primary"
            />
            À venir uniquement
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid gap-6">
          {events?.map(event => (
            <div key={event.id} className="bg-card border border-border rounded-xl p-6 flex flex-col md:flex-row gap-6 hover:border-primary/40 transition-colors">
              <div className="md:w-1/4 flex flex-col justify-center items-center text-center bg-background/50 rounded-lg p-4 border border-border">
                <CalendarIcon className="w-8 h-8 text-primary mb-2" />
                <div className="font-display text-xl text-foreground">
                  {new Date(event.startDate).toLocaleDateString()}
                </div>
                {event.endDate && (
                  <div className="text-sm text-muted-foreground mt-1">
                    au {new Date(event.endDate).toLocaleDateString()}
                  </div>
                )}
              </div>
              
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded uppercase font-bold tracking-wider">
                    {event.sport}
                  </span>
                  <span className="text-xs bg-white/10 text-foreground/70 px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1">
                    <Tag size={10} /> {event.surface}
                  </span>
                </div>
                <h3 className="text-2xl font-display text-foreground mb-2">{event.title}</h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{event.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/60">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} className="text-primary" />
                    {event.location}, {event.country}
                  </span>
                  {event.organizerName && (
                    <span className="flex items-center gap-1">
                      <Users size={14} />
                      {event.organizerName}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="md:w-32 flex flex-col justify-center items-center md:border-l border-border md:pl-6">
                <a href={event.website || '#'} target="_blank" rel="noreferrer" className="w-full text-center px-4 py-2 border border-primary text-primary rounded-md hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-medium">
                  Détails
                </a>
              </div>
            </div>
          ))}
          {!events?.length && (
            <div className="text-center py-12 text-muted-foreground">Aucun événement trouvé.</div>
          )}
        </div>
      )}
    </div>
  );
}