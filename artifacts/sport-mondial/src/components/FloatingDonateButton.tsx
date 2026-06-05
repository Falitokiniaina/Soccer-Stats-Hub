import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { Link } from "wouter";

export function FloatingDonateButton() {
  const { t } = useTranslation();

  return (
    <Link href="/don" aria-label={t("nav.donate_cta", { defaultValue: "Faire un don" })}>
      <button
        type="button"
        className={[
          "fixed z-50 flex items-center justify-center gap-3",
          "bg-secondary text-white rounded-none shadow-xl border-b-4 border-r-4 border-black/20",
          "hover:-translate-y-1 hover:shadow-2xl transition-all group",
          // Desktop: bottom-right
          "bottom-8 right-8 px-6 py-4",
          // Mobile: bottom-right above share bar
          "lg:bottom-8 bottom-24 px-4 py-3",
        ].join(" ")}
      >
        <Heart className="w-5 h-5 fill-current group-hover:animate-pulse" />
        <span className="font-bold uppercase tracking-widest text-sm hidden sm:inline text-shadow-sm">{t("nav.donate_cta", { defaultValue: "Faire un don" })}</span>
      </button>
    </Link>
  );
}
