import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "./ui/button";

export function FooterNewsletter() {
  const { t } = useTranslation();

  return (
    <footer className="bg-card border-t border-white/10 py-12 mt-12">
      <div className="container mx-auto px-4 text-center">
        <h3 className="font-display text-2xl text-primary mb-4">SPORT POUR TOUS</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          {t("hero.mission_statement")}
        </p>
        <div className="flex max-w-sm mx-auto items-center gap-2">
          <input
            type="email"
            placeholder="Email"
            className="flex-1 bg-background border border-white/10 rounded-md px-4 py-2 text-sm focus:outline-none focus:border-primary"
          />
          <Button variant="default">{t("footer.subscribe")}</Button>
        </div>
        <div className="mt-8 pt-8 border-t border-white/5 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between">
          <p>{t("footer.copyright")}</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Link href="/mission">{t("footer.mission_link")}</Link>
            <Link href="/don">{t("footer.donation_link")}</Link>
            <Link href="/associations">{t("footer.associations_link")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
