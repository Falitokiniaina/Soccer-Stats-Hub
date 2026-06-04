import { useTranslation } from "react-i18next";
import { useGetAdminStats, useListAdminUsers } from "@workspace/api-client-react";
import { Users, TrendingUp, Heart, MousePointerClick, ShieldAlert } from "lucide-react";

export default function Admin() {
  const { t } = useTranslation();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: usersData } = useListAdminUsers({ limit: 10 });

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert className="w-8 h-8 text-destructive" />
        <h1 className="text-4xl font-display text-white">{t("nav.admin")}</h1>
      </div>

      {statsLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-card border border-white/10 rounded-xl p-6">
              <Users className="w-6 h-6 text-primary mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalUsers || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Utilisateurs</div>
            </div>
            <div className="bg-card border border-white/10 rounded-xl p-6">
              <TrendingUp className="w-6 h-6 text-accent mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalPredictions || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Pronostics</div>
            </div>
            <div className="bg-card border border-white/10 rounded-xl p-6">
              <MousePointerClick className="w-6 h-6 text-[#00e676] mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalAffiliateClicks || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Clics Affiliation</div>
            </div>
            <div className="bg-card border border-secondary/30 rounded-xl p-6 bg-secondary/5">
              <Heart className="w-6 h-6 text-secondary mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalDonationEuros || 0} €</div>
              <div className="text-xs text-secondary/80 uppercase tracking-wider">Dons</div>
            </div>
          </div>

          <div className="bg-card border border-white/10 rounded-xl overflow-hidden mb-8">
            <div className="p-4 border-b border-white/5 bg-sidebar font-display text-lg">
              Derniers Utilisateurs
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground bg-background/50">
                  <tr>
                    <th className="px-4 py-3">Nom</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Créé le</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData?.users?.map(u => (
                    <tr key={u.id} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-medium text-white">{u.displayName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email || '-'}</td>
                      <td className="px-4 py-3"><span className="bg-white/10 px-2 py-1 rounded text-xs">{u.provider}</span></td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-xs text-destructive hover:underline">Bannir</button>
                      </td>
                    </tr>
                  ))}
                  {!usersData?.users?.length && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucun utilisateur.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}