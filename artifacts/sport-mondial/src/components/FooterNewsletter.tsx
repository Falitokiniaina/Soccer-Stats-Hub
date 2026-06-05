import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "./ui/button";

export function FooterNewsletter() {
  const { t } = useTranslation();

  return (
    <footer className="bg-foreground text-background border-t-4 border-t-primary pt-16 pb-8 mt-12 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10">
        <img 
          src="/images/photos/ball-pitch.jpg" 
          alt="Football pitch texture" 
          className="w-full h-full object-cover grayscale mix-blend-screen"
        />
      </div>
      <div className="container-responsive text-center relative z-10">
        <h3 className="font-display text-4xl sm:text-5xl text-background mb-6 tracking-wide drop-shadow-md">SPORT POUR TOUS</h3>
        <p className="text-background/70 font-serif mb-8 max-w-xl mx-auto leading-relaxed text-lg">
          {t("hero.mission_statement")}
        </p>
        <div className="flex flex-col sm:flex-row max-w-md mx-auto items-stretch gap-2 mb-16">
          <input
            type="email"
            placeholder="Email"
            className="flex-1 bg-background/10 border border-background/20 px-4 py-3 text-background placeholder-background/50 focus:outline-none focus:border-primary font-serif"
          />
          <Button variant="default" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider py-3 h-auto">
            {t("footer.subscribe")}
          </Button>
        </div>
        <div className="pt-8 border-t border-background/10 text-sm font-bold uppercase tracking-widest text-background/50 flex flex-col md:flex-row items-center justify-between">
          <p className="mb-4 md:mb-0">{t("footer.copyright")}</p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/mission" className="hover:text-background transition-colors">{t("footer.mission_link")}</Link>
            <Link href="/don" className="hover:text-background transition-colors">{t("footer.donation_link")}</Link>
            <Link href="/associations" className="hover:text-background transition-colors">{t("footer.associations_link")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
