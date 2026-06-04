import { useTranslation } from "react-i18next";
import { User, Settings, Trophy, Shield, LogIn } from "lucide-react";
import { useUser, useClerk } from "@clerk/react";
import { useGetLeaderboard } from "@workspace/api-client-react";

export default function Profile() {
  const { t } = useTranslation();
  const { isLoaded, isSignedIn, user } = useUser();
  const { openUserProfile, openSignIn } = useClerk();
  const { data: leaderboard } = useGetLeaderboard();

  if (!isLoaded) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">{t("common.loading")}</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-10 flex flex-col items-center">
            <Shield className="w-16 h-16 text-secondary mb-6" />
            <h2 className="text-2xl font-display text-white mb-3">{t("common.login_required")}</h2>
            <p className="text-muted-foreground mb-8">{t("profile.login_prompt")}</p>
            <button
              onClick={() => openSignIn()}
              className="bg-primary text-primary-foreground font-bold px-8 py-3 rounded-full hover:scale-105 transition-transform shadow-[0_0_15px_rgba(57,255,20,0.3)] flex items-center gap-2"
            >
              <LogIn size={18} /> {t("nav.signin")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = user.fullName || user.firstName || user.username || user.primaryEmailAddress?.emailAddress?.split("@")[0] || "Fan";
  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const avatarUrl = user.imageUrl;
  const memberSince = new Date(user.createdAt ?? Date.now()).toLocaleDateString("fr-FR", { year: "numeric", month: "long" });

  const myLeaderboardEntry = leaderboard?.find((e: any) => e.userId === user.id);
  const rank = myLeaderboardEntry ? leaderboard!.indexOf(myLeaderboardEntry) + 1 : null;

  const BADGES = [
    { emoji: "🏆", label: t("profile.badge_prophet"), earned: !!myLeaderboardEntry },
    { emoji: "🌍", label: t("profile.badge_worldcup"), earned: true },
    { emoji: "❤️", label: t("profile.badge_donor"), earned: false },
    { emoji: "💬", label: t("profile.badge_chatter"), earned: true },
    { emoji: "⚡", label: t("profile.badge_fast"), earned: false },
    { emoji: "🎯", label: t("profile.badge_accurate"), earned: !!(myLeaderboardEntry?.accuracy && Number(myLeaderboardEntry.accuracy) >= 50) },
  ];

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Profile header card */}
        <div className="bg-card border border-white/10 rounded-2xl overflow-hidden relative">
          <div className="h-32 bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 border-b border-white/5" />
          <div className="relative px-8 pb-8">
            <div className="absolute -top-16 left-8 w-32 h-32 rounded-full bg-background border-4 border-card overflow-hidden shadow-2xl flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 text-muted-foreground" />
              )}
            </div>
            <div className="pt-20 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h1 className="text-3xl font-display text-white mb-1">{displayName}</h1>
                <p className="text-muted-foreground text-sm">{email}</p>
                <p className="text-muted-foreground text-xs mt-1">{t("profile.member_since")} {memberSince}</p>
              </div>
              <button
                onClick={() => openUserProfile()}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Settings size={16} /> {t("profile.settings")}
              </button>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card border border-white/5 rounded-xl p-5 text-center">
            <div className="text-3xl font-display text-primary mb-1">
              {myLeaderboardEntry?.predictions ?? "—"}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("profile.predictions")}</div>
          </div>
          <div className="bg-card border border-white/5 rounded-xl p-5 text-center">
            <div className="text-3xl font-display text-accent mb-1">
              {myLeaderboardEntry?.accuracy != null ? `${myLeaderboardEntry.accuracy}%` : "—"}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("predictions.accuracy")}</div>
          </div>
          <div className="bg-card border border-white/5 rounded-xl p-5 text-center">
            <div className="text-3xl font-display text-secondary mb-1">
              {rank ? `#${rank}` : "—"}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("profile.rank")}</div>
          </div>
        </div>

        {/* Badges */}
        <div className="bg-card border border-white/5 rounded-xl p-6">
          <h3 className="text-xl font-display text-white mb-5 flex items-center gap-2">
            <Trophy className="text-accent" /> {t("profile.badges")}
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {BADGES.map((b) => (
              <div
                key={b.label}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors ${b.earned ? "border-primary/30 bg-primary/5" : "border-dashed border-white/10 opacity-40"}`}
              >
                <span className="text-3xl">{b.emoji}</span>
                <span className="text-xs text-center text-muted-foreground leading-tight">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard position */}
        {myLeaderboardEntry && (
          <div className="bg-card border border-white/5 rounded-xl p-6">
            <h3 className="text-xl font-display text-white mb-4">{t("profile.my_ranking")}</h3>
            <div className="flex items-center gap-6 bg-background/50 rounded-xl p-4 border border-primary/20">
              <div className="text-5xl font-display text-primary">#{rank}</div>
              <div>
                <div className="font-bold text-white">{displayName}</div>
                <div className="text-sm text-muted-foreground">
                  {myLeaderboardEntry.predictions} {t("profile.predictions").toLowerCase()} · {myLeaderboardEntry.accuracy}% {t("predictions.accuracy").toLowerCase()}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
