import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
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
    { href: "/partenaires", label: t("nav.partners") },
    { href: "/contact", label: t("nav.contact") },
    { href: "/don", label: t("nav.donate"), highlight: true },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur-md shadow-sm">
      <div className="container-responsive h-16 sm:h-20 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group">
          <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 bg-primary flex items-center justify-center text-primary-foreground font-display text-xl sm:text-2xl rounded-sm transform -rotate-3 group-hover:rotate-0 transition-transform">
            SPT
          </div>
          <span className="font-display text-lg sm:text-3xl tracking-wide text-foreground truncate">
            SPORT <span className="text-muted-foreground">POUR TOUS</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6 flex-1 justify-end">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap",
                location === link.href ? "text-primary" : "text-muted-foreground hover:text-foreground",
                link.highlight && "text-secondary hover:text-secondary border-b-2 border-secondary pb-1"
              )}
            >
              {link.label}
            </Link>
          ))}

          {isLoaded && (
            <>
              <Show when="signed-out">
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-border shrink-0">
                  <Link href="/sign-in" className="text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                    {t("nav.signin", { defaultValue: "Connexion" })}
                  </Link>
                  <Link href="/sign-up" className="text-sm font-bold uppercase tracking-widest bg-foreground text-background px-4 py-2 hover:bg-foreground/90 transition-colors whitespace-nowrap">
                    {t("nav.signup", { defaultValue: "Inscription" })}
                  </Link>
                </div>
              </Show>
              <Show when="signed-in">
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-border shrink-0">
                  <Link href="/profile" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
                    {user?.imageUrl ? (
                      <img src={user.imageUrl} alt={user.fullName ?? ""} className="w-8 h-8 rounded-sm border border-border" />
                    ) : (
                      <User size={20} />
                    )}
                    <span className="hidden xl:inline">{user?.firstName ?? t("nav.profile", { defaultValue: "Profil" })}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ redirectUrl: basePath || "/" })}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    title={t("nav.signout", { defaultValue: "Déconnexion" })}
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </Show>
            </>
          )}

          {/* Always-visible: theme + language */}
          <div className="flex items-center gap-2 ml-4 pl-4 border-l border-border shrink-0">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>

        {/* Mobile: always-visible controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            className="w-10 h-10 flex items-center justify-center shrink-0 text-foreground rounded-none border border-border hover:bg-muted transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {isOpen && (
        <div className="lg:hidden border-t border-border bg-background">
          <div className="flex flex-col p-6 gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "text-2xl font-display uppercase tracking-wide transition-colors",
                  location === link.href
                    ? "text-primary"
                    : "text-foreground hover:text-primary",
                  link.highlight && "text-secondary"
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex items-center gap-3 border-t border-border pt-6 mt-2">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                {t("nav.language", { defaultValue: "Langue" })}
              </span>
              <LanguageSwitcher />
            </div>

            {isLoaded && (
              <div className="flex flex-col gap-4 border-t border-border pt-6 mt-2">
                <Show when="signed-out">
                  <Link
                    href="/sign-in"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center border border-border text-foreground py-3 font-bold uppercase tracking-widest text-sm"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center bg-foreground text-background py-3 font-bold uppercase tracking-widest text-sm"
                  >
                    Inscription
                  </Link>
                </Show>
                <Show when="signed-in">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/profile"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 text-lg font-bold uppercase tracking-widest text-foreground hover:text-primary"
                    >
                      <User size={24} />
                      {user?.firstName ?? "Profil"}
                    </Link>
                    <button
                      type="button"
                      onClick={() => { signOut({ redirectUrl: basePath || "/" }); setIsOpen(false); }}
                      className="text-destructive font-bold uppercase tracking-widest text-sm"
                    >
                      Déconnexion
                    </button>
                  </div>
                </Show>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
