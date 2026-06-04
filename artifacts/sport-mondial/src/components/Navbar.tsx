import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Menu, X, User, LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Show, useClerk, useUser } from "@clerk/react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function Navbar() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { signOut } = useClerk();
  const { user, isLoaded } = useUser();

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/calendar", label: t("nav.calendar") },
    { href: "/groups", label: t("nav.groups") },
    { href: "/predictions", label: t("nav.predictions") },
    { href: "/news", label: t("nav.news") },
    { href: "/don", label: t("nav.donate"), highlight: true },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-2xl tracking-wider text-primary drop-shadow-[0_0_8px_rgba(57,255,20,0.5)]">
            SPORT POUR TOUS
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                location === link.href ? "text-primary" : "text-muted-foreground",
                link.highlight && "text-secondary hover:text-secondary-foreground font-bold"
              )}
            >
              {link.label}
            </Link>
          ))}

          {/* Auth section */}
          {isLoaded && (
            <>
              <Show when="signed-out">
                <div className="flex items-center gap-3 ml-1">
                  <Link
                    href="/sign-in"
                    className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                  >
                    {t("nav.signin", { defaultValue: "Connexion" })}
                  </Link>
                  <Link
                    href="/sign-up"
                    className="text-sm font-semibold bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 transition-colors"
                  >
                    {t("nav.signup", { defaultValue: "Inscription" })}
                  </Link>
                </div>
              </Show>
              <Show when="signed-in">
                <div className="flex items-center gap-3 ml-1">
                  <Link href="/profile" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    {user?.imageUrl ? (
                      <img src={user.imageUrl} alt={user.fullName ?? ""} className="w-7 h-7 rounded-full border border-primary/40" />
                    ) : (
                      <User size={18} className="text-primary" />
                    )}
                    <span className="hidden lg:inline">{user?.firstName ?? t("nav.profile", { defaultValue: "Profil" })}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ redirectUrl: basePath || "/" })}
                    className="text-muted-foreground hover:text-red-400 transition-colors"
                    title={t("nav.signout", { defaultValue: "Déconnexion" })}
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </Show>
            </>
          )}

          <LanguageSwitcher />
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="md:hidden text-white"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden border-t border-white/10 bg-background/95 backdrop-blur-xl">
          <div className="flex flex-col p-4 gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "text-lg font-medium",
                  location === link.href ? "text-primary" : "text-foreground",
                  link.highlight && "text-secondary font-bold"
                )}
              >
                {link.label}
              </Link>
            ))}
            {isLoaded && (
              <div className="flex gap-3 border-t border-white/10 pt-4">
                <Show when="signed-out">
                  <Link href="/sign-in" onClick={() => setIsOpen(false)} className="flex-1 text-center border border-primary/40 text-primary py-2 rounded-md text-sm font-medium">
                    Connexion
                  </Link>
                  <Link href="/sign-up" onClick={() => setIsOpen(false)} className="flex-1 text-center bg-primary text-primary-foreground py-2 rounded-md text-sm font-semibold">
                    Inscription
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User size={16} /> {user?.firstName ?? "Profil"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => { signOut({ redirectUrl: basePath || "/" }); setIsOpen(false); }}
                    className="text-sm text-red-400"
                  >
                    Déconnexion
                  </button>
                </Show>
              </div>
            )}
            <div className="pt-2 border-t border-white/10">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
