import { useTranslation } from "react-i18next";
import { useGetAdminStats, useListAdminUsers, useUpdateDonationConfig, useGetDonationConfig, useListMatches, useListPartners, useCreatePartner, useDeletePartner, useListContactMessages, useUpdateContactMessage, useDeleteContactMessage } from "@workspace/api-client-react";
import { useState } from "react";
import { Users, TrendingUp, Heart, MousePointerClick, ShieldAlert, Save, ChevronDown, ChevronUp, Zap, CheckCircle2, Clock, Handshake, Plus, Trash2, Mail, MailOpen, Inbox } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function patchAdminMatch(id: number, body: { homeScore: number; awayScore: number; status: string }): Promise<void> {
  const r = await fetch(`/api/admin/matches/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error((err as any).error || "Failed to update match");
  }
}

interface ScoreFormState {
  homeScore: string;
  awayScore: string;
  status: string;
}

export default function Admin() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: usersData } = useListAdminUsers({ limit: 10 });
  const { data: donationConfig, refetch: refetchDonation } = useGetDonationConfig();
  const { data: allMatches } = useListMatches({});
  const updateDonationConfig = useUpdateDonationConfig();

  const [editingDonation, setEditingDonation] = useState(false);
  const [showMatchEditor, setShowMatchEditor] = useState(false);
  const [donationForm, setDonationForm] = useState({
    totalCollectedEuros: "",
    campaignTitle: "",
    campaignDescription: "",
    weroPhone: "",
    iban: "",
    bic: "",
    showBankTransfer: false,
    featuredPhotoUrl: "",
    testimonialsRaw: "",
  });
  const [scoreForms, setScoreForms] = useState<Record<number, ScoreFormState>>({});
  const [savingMatch, setSavingMatch] = useState<number | null>(null);

  // Partners
  const { data: partners, refetch: refetchPartners } = useListPartners();
  const createPartner = useCreatePartner();
  const deletePartner = useDeletePartner();
  const [showPartners, setShowPartners] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ name: "", category: "", description: "", logoUrl: "", website: "" });

  // Contact messages
  const { data: messages, refetch: refetchMessages } = useListContactMessages();
  const updateMessage = useUpdateContactMessage();
  const deleteMessage = useDeleteContactMessage();

  const handleAddPartner = () => {
    if (partnerForm.name.trim().length < 2) {
      toast({ title: t("admin.partner_name_required"), variant: "destructive" });
      return;
    }
    createPartner.mutate(
      {
        data: {
          name: partnerForm.name.trim(),
          category: partnerForm.category.trim() || null,
          description: partnerForm.description.trim() || null,
          logoUrl: partnerForm.logoUrl.trim() || null,
          website: partnerForm.website.trim() || null,
        },
      },
      {
        onSuccess: () => {
          toast({ title: t("admin.save"), description: "✓" });
          setPartnerForm({ name: "", category: "", description: "", logoUrl: "", website: "" });
          refetchPartners();
        },
        onError: () => toast({ title: t("common.error"), variant: "destructive" }),
      }
    );
  };

  const handleDeletePartner = (id: number) => {
    deletePartner.mutate({ id }, {
      onSuccess: () => { toast({ title: t("admin.deleted") }); refetchPartners(); },
      onError: () => toast({ title: t("common.error"), variant: "destructive" }),
    });
  };

  const handleToggleRead = (id: number, isRead: boolean) => {
    updateMessage.mutate({ id, data: { isRead } }, {
      onSuccess: () => refetchMessages(),
      onError: () => toast({ title: t("common.error"), variant: "destructive" }),
    });
  };

  const handleDeleteMessage = (id: number) => {
    deleteMessage.mutate({ id }, {
      onSuccess: () => { toast({ title: t("admin.deleted") }); refetchMessages(); },
      onError: () => toast({ title: t("common.error"), variant: "destructive" }),
    });
  };

  const unreadCount = messages?.filter((m) => !m.isRead).length ?? 0;

  const updateMatchMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: { homeScore: number; awayScore: number; status: string } }) =>
      patchAdminMatch(id, body),
    onSuccess: (_, { id }) => {
      toast({ title: "✅ Score enregistré", description: "Les pronostics ont été recalculés." });
      setSavingMatch(null);
      setScoreForms((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      qc.invalidateQueries({ queryKey: ["listMatches"] });
    },
    onError: (err: Error) => {
      toast({ title: t("common.error"), description: err.message, variant: "destructive" });
      setSavingMatch(null);
    },
  });

  const handleDonationEdit = () => {
    if (!editingDonation) {
      setDonationForm({
        totalCollectedEuros: String(donationConfig?.totalCollectedEuros ?? ""),
        campaignTitle: donationConfig?.campaignTitle ?? "",
        campaignDescription: (donationConfig?.campaignDescription as string) ?? "",
        weroPhone: donationConfig?.weroPhone ?? "",
        iban: (donationConfig as any)?.iban ?? "",
        bic: (donationConfig as any)?.bic ?? "",
        showBankTransfer: Boolean((donationConfig as any)?.showBankTransfer),
        featuredPhotoUrl: (donationConfig as any)?.featuredPhotoUrl ?? "",
        testimonialsRaw: Array.isArray(donationConfig?.testimonials)
          ? (donationConfig.testimonials as string[]).join("\n")
          : "",
      });
    }
    setEditingDonation((v) => !v);
  };

  const handleDonationSave = () => {
    if (donationForm.showBankTransfer && !donationForm.iban.trim()) {
      toast({ title: t("admin.iban_required"), variant: "destructive" });
      return;
    }
    const updates: Record<string, unknown> = {};
    const amount = parseFloat(donationForm.totalCollectedEuros);
    if (!isNaN(amount)) updates.totalCollectedEuros = amount;
    if (donationForm.campaignTitle.trim()) updates.campaignTitle = donationForm.campaignTitle.trim();
    if (donationForm.campaignDescription.trim()) updates.campaignDescription = donationForm.campaignDescription.trim();
    if (donationForm.weroPhone.trim()) updates.weroPhone = donationForm.weroPhone.trim();
    updates.iban = donationForm.iban.trim();
    updates.bic = donationForm.bic.trim();
    updates.showBankTransfer = donationForm.showBankTransfer;
    if (donationForm.featuredPhotoUrl.trim()) updates.featuredPhotoUrl = donationForm.featuredPhotoUrl.trim();
    else if (donationForm.featuredPhotoUrl === "") updates.featuredPhotoUrl = null;
    if (donationForm.testimonialsRaw.trim()) {
      updates.testimonials = donationForm.testimonialsRaw
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
    }

    updateDonationConfig.mutate({ data: updates as any }, {
      onSuccess: () => {
        toast({ title: t("admin.save"), description: "✓" });
        setEditingDonation(false);
        refetchDonation();
      },
      onError: () => {
        toast({ title: t("common.error"), variant: "destructive" });
      }
    });
  };

  const getScoreForm = (matchId: number, match: { homeScore?: number | null; awayScore?: number | null; status: string }): ScoreFormState => {
    return scoreForms[matchId] ?? {
      homeScore: match.homeScore != null ? String(match.homeScore) : "",
      awayScore: match.awayScore != null ? String(match.awayScore) : "",
      status: match.status,
    };
  };

  const updateScoreForm = (matchId: number, updates: Partial<ScoreFormState>) => {
    setScoreForms((prev) => ({
      ...prev,
      [matchId]: { ...getScoreForm(matchId, allMatches?.find(m => m.id === matchId) ?? { status: "scheduled" }), ...prev[matchId], ...updates },
    }));
  };

  const handleSaveScore = (matchId: number) => {
    const form = scoreForms[matchId];
    if (!form) return;
    const homeScore = parseInt(form.homeScore);
    const awayScore = parseInt(form.awayScore);
    if (isNaN(homeScore) || isNaN(awayScore)) {
      toast({ title: "Scores invalides", description: "Entrez des nombres valides.", variant: "destructive" });
      return;
    }
    setSavingMatch(matchId);
    updateMatchMutation.mutate({ id: matchId, body: { homeScore, awayScore, status: form.status } });
  };

  const statusLabel: Record<string, string> = {
    scheduled: "Planifié",
    live: "En cours",
    finished: "Terminé",
    postponed: "Reporté",
  };

  const statusColor: Record<string, string> = {
    scheduled: "text-muted-foreground",
    live: "text-secondary",
    finished: "text-primary",
    postponed: "text-destructive",
  };

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert className="w-8 h-8 text-destructive" />
        <h1 className="text-4xl font-display text-foreground">{t("nav.admin")}</h1>
      </div>

      {statsLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <>
          {/* KPI stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-card border border-border rounded-xl p-6">
              <Users className="w-6 h-6 text-primary mb-3" />
              <div className="text-3xl font-display text-foreground mb-1">{stats?.totalUsers ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.users")}</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6">
              <TrendingUp className="w-6 h-6 text-accent mb-3" />
              <div className="text-3xl font-display text-foreground mb-1">{stats?.totalPredictions ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.predictions_count")}</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6">
              <MousePointerClick className="w-6 h-6 text-[#00e676] mb-3" />
              <div className="text-3xl font-display text-foreground mb-1">{stats?.totalAffiliateClicks ?? 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{t("admin.affiliate_clicks")}</div>
            </div>
            <div className="bg-card border border-secondary/30 rounded-xl p-6 bg-secondary/5">
              <Heart className="w-6 h-6 text-secondary mb-3" />
              <div className="text-3xl font-display text-foreground mb-1">{stats?.totalDonationEuros ?? 0} €</div>
              <div className="text-xs text-secondary/80 uppercase tracking-wider">{t("admin.donations")}</div>
            </div>
          </div>

          {/* Match Score Entry */}
          <div className="bg-card border border-border rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-foreground flex items-center gap-2">
                <Zap className="text-primary" size={20} /> Saisie des scores
              </h2>
              <button
                type="button"
                onClick={() => setShowMatchEditor((v) => !v)}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                {showMatchEditor ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showMatchEditor ? "Réduire" : "Ouvrir"}
              </button>
            </div>

            {!showMatchEditor && (
              <p className="text-sm text-muted-foreground">
                Saisissez les scores des matchs terminés pour déclencher le calcul des points et les notifications en temps réel.
              </p>
            )}

            {showMatchEditor && (
              <div className="space-y-3 mt-2">
                {!allMatches?.length && (
                  <p className="text-muted-foreground text-sm py-4 text-center">{t("common.no_data")}</p>
                )}
                {allMatches?.map((match) => {
                  const form = getScoreForm(match.id, match);
                  const isSaving = savingMatch === match.id;
                  const isFinished = match.status === "finished";
                  return (
                    <div
                      key={match.id}
                      className="flex flex-wrap items-center gap-3 bg-background/50 border border-border rounded-lg px-4 py-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {match.homeTeam} vs {match.awayTeam}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                          <span>{match.stage}</span>
                          {match.group && <span>· Groupe {match.group}</span>}
                          <span>· {new Date(match.kickoffUtc).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          min={0}
                          value={form.homeScore}
                          onChange={(e) => updateScoreForm(match.id, { homeScore: e.target.value })}
                          placeholder="0"
                          className="w-14 bg-background border border-border rounded-md px-2 py-1.5 text-sm text-foreground text-center focus:border-primary outline-none"
                        />
                        <span className="text-muted-foreground text-sm font-display">–</span>
                        <input
                          type="number"
                          min={0}
                          value={form.awayScore}
                          onChange={(e) => updateScoreForm(match.id, { awayScore: e.target.value })}
                          placeholder="0"
                          className="w-14 bg-background border border-border rounded-md px-2 py-1.5 text-sm text-foreground text-center focus:border-primary outline-none"
                        />
                      </div>

                      <select
                        value={form.status}
                        onChange={(e) => updateScoreForm(match.id, { status: e.target.value })}
                        className="bg-background border border-border rounded-md px-2 py-1.5 text-xs text-foreground focus:border-primary outline-none shrink-0"
                      >
                        <option value="scheduled">Planifié</option>
                        <option value="live">En cours</option>
                        <option value="finished">Terminé</option>
                        <option value="postponed">Reporté</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleSaveScore(match.id)}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 bg-primary text-black px-3 py-1.5 rounded-md text-xs font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
                      >
                        {isSaving ? (
                          <span className="animate-spin">↻</span>
                        ) : isFinished ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock size={13} />
                        )}
                        {isSaving ? "..." : "Enregistrer"}
                      </button>

                      {match.status && (
                        <span className={`text-xs font-bold shrink-0 ${statusColor[match.status] ?? "text-muted-foreground"}`}>
                          {statusLabel[match.status] ?? match.status}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Donation Config Editor */}
          <div className="bg-card border border-border rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-foreground">{t("admin.donation_config")}</h2>
              <button
                type="button"
                onClick={handleDonationEdit}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                {editingDonation ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {editingDonation ? t("common.no_data") : t("admin.edit")}
              </button>
            </div>

            {/* Current values summary */}
            {donationConfig && !editingDonation && (
              <div className="text-sm text-muted-foreground space-y-1">
                <div>{t("admin.total_collected")}: <span className="text-primary font-bold">{donationConfig.totalCollectedEuros} €</span></div>
                <div>{t("admin.wero_phone")}: <span className="text-foreground">{donationConfig.weroPhone}</span></div>
                <div>{t("admin.campaign_title")}: <span className="text-foreground">{(donationConfig as any).campaignTitle || "—"}</span></div>
                {(donationConfig as any).campaignDescription && (
                  <div>{t("admin.campaign_description")}: <span className="text-foreground/70 text-xs">{(donationConfig as any).campaignDescription}</span></div>
                )}
                {Array.isArray(donationConfig.testimonials) && donationConfig.testimonials.length > 0 && (
                  <div>{t("admin.testimonials")}: <span className="text-foreground">{(donationConfig.testimonials as string[]).length} {t("admin.testimonials_count")}</span></div>
                )}
              </div>
            )}

            {editingDonation && (
              <div className="grid gap-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.total_collected")}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={donationForm.totalCollectedEuros}
                    onChange={(e) => setDonationForm((p) => ({ ...p, totalCollectedEuros: e.target.value }))}
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.campaign_title")}</label>
                  <input
                    type="text"
                    value={donationForm.campaignTitle}
                    onChange={(e) => setDonationForm((p) => ({ ...p, campaignTitle: e.target.value }))}
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.campaign_description")}</label>
                  <textarea
                    value={donationForm.campaignDescription}
                    onChange={(e) => setDonationForm((p) => ({ ...p, campaignDescription: e.target.value }))}
                    rows={3}
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.wero_phone")}</label>
                  <input
                    type="text"
                    value={donationForm.weroPhone}
                    onChange={(e) => setDonationForm((p) => ({ ...p, weroPhone: e.target.value }))}
                    placeholder="+33753334545"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.iban")}</label>
                  <input
                    type="text"
                    value={donationForm.iban}
                    onChange={(e) => setDonationForm((p) => ({ ...p, iban: e.target.value }))}
                    placeholder="FR76 ...."
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.bic")}</label>
                  <input
                    type="text"
                    value={donationForm.bic}
                    onChange={(e) => setDonationForm((p) => ({ ...p, bic: e.target.value }))}
                    placeholder="AGRIFRPP"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none font-mono"
                  />
                </div>

                <label className="flex items-start gap-3 cursor-pointer bg-background border border-border rounded-md px-3 py-3">
                  <input
                    type="checkbox"
                    checked={donationForm.showBankTransfer}
                    onChange={(e) => setDonationForm((p) => ({ ...p, showBankTransfer: e.target.checked }))}
                    className="w-4 h-4 mt-0.5 accent-primary"
                  />
                  <span className="text-xs text-muted-foreground leading-relaxed">{t("admin.show_bank_transfer")}</span>
                </label>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("admin.featured_photo_url")}</label>
                  <input
                    type="url"
                    value={donationForm.featuredPhotoUrl}
                    onChange={(e) => setDonationForm((p) => ({ ...p, featuredPhotoUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t("admin.featured_photo_hint")}</p>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    {t("admin.testimonials")} <span className="text-foreground/30">({t("admin.testimonials_hint")})</span>
                  </label>
                  <textarea
                    value={donationForm.testimonialsRaw}
                    onChange={(e) => setDonationForm((p) => ({ ...p, testimonialsRaw: e.target.value }))}
                    rows={6}
                    placeholder={`${t("donation.testimonial_1")}\n${t("donation.testimonial_2")}`}
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none resize-y font-mono"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t("admin.testimonials_format")}</p>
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

          {/* Partners Management */}
          <div className="bg-card border border-border rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-foreground flex items-center gap-2">
                <Handshake size={20} className="text-primary" /> {t("admin.partners_title")}
              </h2>
              <button
                type="button"
                onClick={() => setShowPartners((v) => !v)}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                {showPartners ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showPartners ? t("common.no_data") : t("admin.edit")}
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{t("admin.partners_count", { count: partners?.length ?? 0 })}</p>

            {showPartners && (
              <>
                {/* Add form */}
                <div className="grid sm:grid-cols-2 gap-3 mb-5 p-4 bg-background border border-border rounded-lg">
                  <input
                    type="text"
                    value={partnerForm.name}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder={t("admin.partner_name")}
                    className="bg-card border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                  <input
                    type="text"
                    value={partnerForm.category}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder={t("admin.partner_category")}
                    className="bg-card border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                  <input
                    type="url"
                    value={partnerForm.logoUrl}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, logoUrl: e.target.value }))}
                    placeholder={t("admin.partner_logo")}
                    className="bg-card border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                  <input
                    type="url"
                    value={partnerForm.website}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, website: e.target.value }))}
                    placeholder={t("admin.partner_website")}
                    className="bg-card border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none"
                  />
                  <textarea
                    value={partnerForm.description}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder={t("admin.partner_description")}
                    rows={2}
                    className="sm:col-span-2 bg-card border border-border rounded-md px-3 py-2 text-sm text-foreground focus:border-primary outline-none resize-y"
                  />
                  <button
                    type="button"
                    onClick={handleAddPartner}
                    disabled={createPartner.isPending}
                    className="sm:col-span-2 flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Plus size={16} /> {t("admin.partner_add")}
                  </button>
                </div>

                {/* List */}
                <div className="space-y-2">
                  {partners?.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 p-3 bg-background border border-border rounded-lg">
                      <div className="w-10 h-10 rounded-md bg-card border border-border flex items-center justify-center shrink-0 overflow-hidden">
                        {p.logoUrl ? <img src={p.logoUrl} alt="" className="w-7 h-7 object-contain" /> : <Handshake size={16} className="text-muted-foreground" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-foreground truncate">{p.name}</div>
                        {p.category && <div className="text-xs text-primary uppercase tracking-wider truncate">{p.category}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePartner(p.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        title={t("admin.delete")}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {!partners?.length && (
                    <div className="text-center py-6 text-sm text-muted-foreground">{t("admin.partners_empty")}</div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Contact Messages */}
          <div className="bg-card border border-border rounded-xl overflow-hidden mb-8">
            <div className="p-4 border-b border-border bg-sidebar font-display text-lg flex items-center gap-2">
              <Inbox size={20} className="text-primary" /> {t("admin.messages_title")}
              {unreadCount > 0 && (
                <span className="ml-2 bg-secondary text-secondary-foreground text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </div>
            <div className="divide-y divide-border">
              {messages?.map((m) => (
                <div key={m.id} className={`p-4 ${m.isRead ? "" : "bg-primary/5"}`}>
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{m.name}</span>
                        <a href={`mailto:${m.email}`} className="text-xs text-accent hover:underline">{m.email}</a>
                        {!m.isRead && <span className="text-[10px] uppercase font-bold text-secondary">{t("admin.unread")}</span>}
                      </div>
                      {m.subject && <div className="text-sm font-medium text-foreground/90 mt-0.5">{m.subject}</div>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleRead(m.id, !m.isRead)}
                        className="text-muted-foreground hover:text-primary transition-colors"
                        title={m.isRead ? t("admin.mark_unread") : t("admin.mark_read")}
                      >
                        {m.isRead ? <Mail size={16} /> : <MailOpen size={16} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(m.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        title={t("admin.delete")}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">{m.message}</p>
                  <div className="text-xs text-muted-foreground mt-2">{new Date(m.createdAt).toLocaleString()}</div>
                </div>
              ))}
              {!messages?.length && (
                <div className="text-center py-10 text-sm text-muted-foreground">{t("admin.messages_empty")}</div>
              )}
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border bg-sidebar font-display text-lg">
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
                    <tr key={u.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 font-medium text-foreground">{u.displayName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email || "-"}</td>
                      <td className="px-4 py-3">
                        <span className="bg-muted px-2 py-1 rounded text-xs">{u.provider}</span>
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
