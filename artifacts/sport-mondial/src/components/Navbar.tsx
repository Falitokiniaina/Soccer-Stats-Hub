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
    { href: "/don", label: t("nav.donate"), highlight: true },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display text-lg sm:text-2xl tracking-wider text-primary">
            SPORT POUR TOUS
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5 flex-1 justify-end">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary whitespace-nowrap",
                location === link.href ? "text-primary" : "text-muted-foreground",
                link.highlight && "text-secondary hover:text-secondary font-bold"
              )}
            >
              {link.label}
            </Link>
          ))}

          {isLoaded && (
            <>
              <Show when="signed-out">
                <div className="flex items-center gap-2 ml-1 shrink-0">
                  <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">
                    {t("nav.signin", { defaultValue: "Connexion" })}
                  </Link>
                  <Link href="/sign-up" className="text-sm font-semibold bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap">
                    {t("nav.signup", { defaultValue: "Inscription" })}
                  </Link>
                </div>
              </Show>
              <Show when="signed-in">
                <div className="flex items-center gap-2 ml-1 shrink-0">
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
                    className="text-muted-foreground hover:text-red-500 transition-colors"
                    title={t("nav.signout", { defaultValue: "Déconnexion" })}
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </Show>
            </>
          )}

          {/* Always-visible: theme + language */}
          <div className="flex items-center gap-2 ml-1 shrink-0">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>

        {/* Mobile: always-visible controls */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {/* Language + theme always visible on mobile */}
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            className="w-9 h-9 flex items-center justify-center text-foreground rounded-lg hover:bg-muted/50 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-background/98 backdrop-blur-xl">
          <div className="flex flex-col p-4 gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "text-base font-medium py-2 px-3 rounded-lg transition-colors",
                  location === link.href
                    ? "text-primary bg-primary/8"
                    : "text-foreground hover:bg-muted/50",
                  link.highlight && "text-secondary font-bold"
                )}
              >
                {link.label}
              </Link>
            ))}

            {isLoaded && (
              <div className="flex gap-3 border-t border-border pt-3 mt-1">
                <Show when="signed-out">
                  <Link
                    href="/sign-in"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center border border-primary/40 text-primary py-2 rounded-md text-sm font-medium"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center bg-primary text-primary-foreground py-2 rounded-md text-sm font-semibold"
                  >
                    Inscription
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
                  >
                    <User size={16} />
                    {user?.firstName ?? "Profil"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => { signOut({ redirectUrl: basePath || "/" }); setIsOpen(false); }}
                    className="text-sm text-red-500 ml-auto"
                  >
                    Déconnexion
                  </button>
                </Show>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
