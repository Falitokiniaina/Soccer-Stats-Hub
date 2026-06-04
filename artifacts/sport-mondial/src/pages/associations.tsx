import { useTranslation } from "react-i18next";
import { useListAssociations } from "@workspace/api-client-react";
import { useState } from "react";
import { Globe, Users, Mail, ExternalLink } from "lucide-react";

export default function Associations() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");

  const { data: associations, isLoading } = useListAssociations({
    search: search || undefined,
    region: region || undefined,
  });

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
        <div>
          <h1 className="text-4xl font-display text-foreground mb-2">{t("nav.associations")}</h1>
          <p className="text-muted-foreground">Découvrez et rejoignez les clubs et associations sportives mondiales.</p>
        </div>
        <button className="bg-accent text-accent-foreground font-bold px-6 py-2 rounded-md shadow-[0_0_10px_rgba(255,215,0,0.3)] hover:scale-105 transition-transform">
          {t("associations.request")}
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <input 
          type="text"
          placeholder="Rechercher une association..."
          className="flex-1 bg-card border border-border rounded-md px-4 py-2 focus:outline-none focus:border-primary text-foreground"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="bg-card border border-border rounded-md px-4 py-2 focus:outline-none focus:border-primary text-foreground"
          value={region}
          onChange={e => setRegion(e.target.value)}
        >
          <option value="">Toutes les régions</option>
          <option value="Europe">Europe</option>
          <option value="Afrique">Afrique</option>
          <option value="Amerique">Amériques</option>
          <option value="Asie">Asie</option>
          <option value="Oceanie">Océanie</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {associations?.map(assoc => (
            <div key={assoc.id} className="bg-card border border-border rounded-xl p-6 hover:border-accent/50 transition-colors flex flex-col">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-background border border-border flex items-center justify-center shrink-0 overflow-hidden">
                  {assoc.logoUrl ? (
                    <img src={assoc.logoUrl} alt={assoc.name} className="w-full h-full object-cover" />
                  ) : (
                    <Users className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-xl text-foreground leading-tight mb-1">{assoc.name}</h3>
                  <div className="text-xs text-primary font-bold uppercase tracking-wider">{assoc.sport}</div>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground flex-1 mb-6">
                {assoc.description}
              </p>

              <div className="space-y-2 text-sm text-foreground/70 pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-accent" /> {assoc.region}, {assoc.country}
                </div>
                {assoc.memberCount && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-accent" /> {assoc.memberCount} membres
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-6">
                {assoc.website && (
                  <a href={assoc.website} target="_blank" rel="noreferrer" className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-foreground rounded-md transition-colors text-sm">
                    <ExternalLink size={16} /> Site Web
                  </a>
                )}
                {assoc.contactEmail && (
                  <a href={`mailto:${assoc.contactEmail}`} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-foreground rounded-md transition-colors text-sm">
                    <Mail size={16} /> Contact
                  </a>
                )}
              </div>
            </div>
          ))}
          {!associations?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Aucune association trouvée.</div>
          )}
        </div>
      )}
    </div>
  );
}