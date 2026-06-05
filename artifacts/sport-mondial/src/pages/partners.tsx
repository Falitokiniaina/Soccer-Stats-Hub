import { useTranslation } from "react-i18next";
import { useListPartners } from "@workspace/api-client-react";
import { Handshake, Globe, Building2 } from "lucide-react";

export default function Partners() {
  const { t } = useTranslation();
  const { data: partners, isLoading } = useListPartners();

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-3">
          <Handshake className="w-4 h-4" /> {t("partners.eyebrow")}
        </div>
        <h1 className="text-4xl font-display text-foreground mb-4">{t("partners.title")}</h1>
        <p className="text-muted-foreground text-lg">{t("partners.subtitle")}</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : !partners?.length ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Building2 className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">{t("partners.empty")}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.map((p) => {
            const card = (
              <>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-white border border-border flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                    {p.logoUrl ? (
                      <img src={p.logoUrl} alt={p.name} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <Handshake className="text-primary w-7 h-7" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl text-foreground leading-tight truncate">{p.name}</h3>
                    {p.category && (
                      <div className="text-xs text-primary font-bold uppercase tracking-wider truncate">{p.category}</div>
                    )}
                  </div>
                </div>

                {p.description && (
                  <p className="text-sm text-foreground/80 leading-relaxed flex-1 whitespace-pre-wrap">{p.description}</p>
                )}

                {p.website && (
                  <div className="flex items-center gap-2 text-sm text-accent pt-4 mt-4 border-t border-border">
                    <Globe className="w-4 h-4" />
                    <span className="truncate">{p.website.replace(/^https?:\/\//, "")}</span>
                  </div>
                )}
              </>
            );

            const base = "bg-card border border-border rounded-xl p-6 flex flex-col group hover:border-primary/50 transition-colors";

            return p.website ? (
              <a key={p.id} href={p.website} target="_blank" rel="noopener noreferrer" className={base}>
                {card}
              </a>
            ) : (
              <div key={p.id} className={base}>
                {card}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
