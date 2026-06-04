import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { Link } from "wouter";

export function FloatingDonateButton() {
  const { t } = useTranslation();

  return (
    <Link href="/don">
      <button className="fixed bottom-6 right-6 z-50 bg-primary text-primary-foreground p-4 rounded-full shadow-[0_0_20px_rgba(57,255,20,0.5)] hover:scale-110 transition-transform flex items-center justify-center group">
        <Heart className="w-6 h-6 fill-secondary text-secondary group-hover:animate-pulse" />
      </button>
    </Link>
  );
}