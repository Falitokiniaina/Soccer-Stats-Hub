import { useTranslation } from "react-i18next";
import { useGetAdminStats, useListAdminUsers, useUpdateDonationConfig, useGetDonationConfig } from "@workspace/api-client-react";
import { useState } from "react";
import { Users, TrendingUp, Heart, MousePointerClick, ShieldAlert, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: usersData } = useListAdminUsers({ limit: 10 });
  const { data: donationConfig, refetch: refetchDonation } = useGetDonationConfig();
  const updateDonationConfig = useUpdateDonationConfig();

  const [donationForm, setDonationForm] = useState({
    totalCollectedEuros: "",
    campaignTitle: "",
    weroPhone: "",
  });
  const [editingDonation, setEditingDonation] = useState(false);

  const handleDonationSave = () => {
    const updates: Record<string, unknown> = {};
    if (donationForm.totalCollectedEuros) updates.totalCollectedEuros = parseFloat(donationForm.totalCollectedEuros);
    if (donationForm.campaignTitle) updates.campaignTitle = donationForm.campaignTitle;
    if (donationForm.weroPhone) updates.weroPhone = donationForm.weroPhone;

    updateDonationConfig.mutate({ data: updates as any }, {
      onSuccess: () => {
        toast({ title: t("admin.save"), description: "✓" });
        setEditingDonation(false);
        setDonationForm({ totalCollectedEuros: "", campaignTitle: "", weroPhone: "" });
        refetchDonation();
      },
      onError: () => {
        toast({ title: t("common.error"), variant: "destructive" });
      }
    });
  };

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
              <div className="text-3xl font-display text-white mb-1">{stats?.totalUsers ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.users")}</div>
            </div>
            <div className="bg-card border border-white/10 rounded-xl p-6">
              <TrendingUp className="w-6 h-6 text-accent mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalPredictions ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.predictions_count")}</div>
            </div>
            <div className="bg-card border border-white/10 rounded-xl p-6">
              <MousePointerClick className="w-6 h-6 text-[#00e676] mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalAffiliateClicks ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.affiliate_clicks")}</div>
            </div>
            <div className="bg-card border border-secondary/30 rounded-xl p-6 bg-secondary/5">
              <Heart className="w-6 h-6 text-secondary mb-3" />
              <div className="text-3xl font-display text-white mb-1">{stats?.totalDonationEuros ?? 0} €</div>
              <div className="text-xs text-secondary/80 uppercase tracking-wider">{t("admin.donations")}</div>
            </div>
          </div>

          {/* Donation Config Editor */}
          <div className="bg-card border border-white/10 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-white">{t("admin.donation_config")}</h2>
              <button
                type="button"
                onClick={() => setEditingDonation(!editingDonation)}
                className="text-xs text-primary hover:underline"
              >
                {editingDonation ? t("common.no_data") : "Modifier"}
              </button>
            </div>
            {donationConfig && (
              <div className="text-sm text-muted-foreground mb-4">
                {t("admin.total_collected")}: <span className="text-primary font-bold">{donationConfig.totalCollectedEuros} €</span>
                {" | "}Wero: <span className="text-white">{donationConfig.weroPhone}</span>
              </div>
            )}
            {editingDonation && (
              <div className="grid gap-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.total_collected")}</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={String(donationConfig?.totalCollectedEuros ?? "")}
                    value={donationForm.totalCollectedEuros}
                    onChange={(e) => setDonationForm((p) => ({ ...p, totalCollectedEuros: e.target.value }))}
                    className="w-full bg-background border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.campaign_title")}</label>
                  <input
                    type="text"
                    placeholder={donationConfig?.campaignTitle ?? ""}
                    value={donationForm.campaignTitle}
                    onChange={(e) => setDonationForm((p) => ({ ...p, campaignTitle: e.target.value }))}
                    className="w-full bg-background border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.wero_phone")}</label>
                  <input
                    type="text"
                    placeholder={donationConfig?.weroPhone ?? "+33753334545"}
                    value={donationForm.weroPhone}
                    onChange={(e) => setDonationForm((p) => ({ ...p, weroPhone: e.target.value }))}
                    className="w-full bg-background border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-primary outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleDonationSave}
                  disabled={updateDonationConfig.isPending}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 w-fit"
                >
                  <Save size={16} /> {t("admin.save")}
                </button>
              </div>
            )}
          </div>

          {/* Users Table */}
          <div className="bg-card border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-sidebar font-display text-lg">
              {t("admin.recent_users")}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground bg-background/50">
                  <tr>
                    <th className="px-4 py-3">{t("admin.col_name")}</th>
                    <th className="px-4 py-3">{t("admin.col_email")}</th>
                    <th className="px-4 py-3">{t("admin.col_provider")}</th>
                    <th className="px-4 py-3">{t("admin.col_created")}</th>
                    <th className="px-4 py-3 text-right">{t("admin.col_actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData?.users?.map((u) => (
                    <tr key={u.id} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-medium text-white">{u.displayName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email || "-"}</td>
                      <td className="px-4 py-3">
                        <span className="bg-white/10 px-2 py-1 rounded text-xs">{u.provider}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="text-xs text-destructive hover:underline">
                          {u.isBanned ? t("common.unban") : t("common.ban")}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!usersData?.users?.length && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        {t("admin.no_users")}
                      </td>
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
