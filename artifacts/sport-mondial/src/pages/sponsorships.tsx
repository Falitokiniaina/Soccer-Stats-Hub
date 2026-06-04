import { useTranslation } from "react-i18next";
import { useListSponsorships } from "@workspace/api-client-react";
import { Briefcase, Building, Mail } from "lucide-react";

export default function Sponsorships() {
  const { t } = useTranslation();
  const { data: sponsorships, isLoading } = useListSponsorships({});

  const handleInterest = () => {
    alert("Formulaire de demande de partenariat (stub)");
  };

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-3xl mb-12">
        <h1 className="text-4xl font-display text-foreground mb-4">{t("nav.sponsorships")}</h1>
        <p className="text-muted-foreground text-lg">
          Devenez partenaire des événements ou associations sportives. Trouvez les meilleures opportunités pour associer votre marque aux valeurs du sport.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsorships?.map(sponsor => (
            <div key={sponsor.id} className="bg-card border border-border rounded-xl p-6 flex flex-col group hover:border-primary/50 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center shrink-0">
                  {sponsor.logoUrl ? (
                    <img src={sponsor.logoUrl} alt="" className="w-8 h-8 object-contain" />
                  ) : (
                    <Briefcase className="text-muted-foreground w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-xl text-foreground leading-tight">{sponsor.eventOrAssociation}</h3>
                  <div className="text-xs text-primary font-bold uppercase tracking-wider">{sponsor.sport}</div>
                </div>
              </div>

              <div className="flex-1 mb-6">
                <div className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                  {sponsor.packageDetails}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-border">
                {sponsor.audienceSize && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building className="w-4 h-4 text-accent" /> Audience: {sponsor.audienceSize.toLocaleString()} personnes
                  </div>
                )}
                
                <button 
                  onClick={handleInterest}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground py-2 rounded-md font-medium transition-colors border border-primary/20 hover:border-primary"
                >
                  <Mail className="w-4 h-4" /> Contacter
                </button>
              </div>
            </div>
          ))}
          {!sponsorships?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Aucune opportunité de sponsoring trouvée.</div>
          )}
        </div>
      )}
    </div>
  );
}