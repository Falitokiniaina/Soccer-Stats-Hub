import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { Link } from "wouter";

export function FloatingDonateButton() {
  const { t } = useTranslation();

  return (
    <Link href="/don" aria-label={t("nav.donate", { defaultValue: "Faire un don" })}>
      <button
        type="button"
        className={[
          "fixed z-50 flex items-center justify-center",
          "bg-secondary text-secondary-foreground rounded-full shadow-xl",
          "hover:scale-110 transition-transform group",
          // Desktop: bottom-right
          "bottom-6 right-6 p-4",
          // Mobile: bottom-right above share bar
          "lg:bottom-6 bottom-20",
        ].join(" ")}
      >
        <Heart className="w-6 h-6 fill-current text-white group-hover:animate-pulse" />
      </button>
    </Link>
  );
}
