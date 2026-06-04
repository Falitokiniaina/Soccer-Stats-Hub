import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLang = (lang: string) => {
    localStorage.setItem("sport_lang", lang);
    i18n.changeLanguage(lang);
  };

  const langs = [
    { code: "fr", flag: "🇫🇷" },
    { code: "en", flag: "🇬🇧" },
    { code: "mg", flag: "🇲🇬" },
  ];

  return (
    <div className="flex items-center gap-1 bg-black/20 p-1 rounded-full border border-white/5 backdrop-blur-sm">
      {langs.map(({ code, flag }) => (
        <button
          key={code}
          onClick={() => changeLang(code)}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-lg transition-all",
            i18n.language === code 
              ? "border-2 border-primary shadow-[0_0_10px_rgba(57,255,20,0.3)] bg-primary/10" 
              : "border-2 border-transparent hover:bg-white/10 opacity-70 hover:opacity-100"
          )}
        >
          {flag}
        </button>
      ))}
    </div>
  );
}