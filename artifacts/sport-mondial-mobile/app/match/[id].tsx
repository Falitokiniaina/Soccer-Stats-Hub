import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetMatch } from "@workspace/api-client-react";

function formatKickoff(utc: string, lang: string): string {
  try {
    const d = new Date(utc);
    return d.toLocaleString(lang === "fr" ? "fr-FR" : lang === "mg" ? "fr-FR" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return utc;
  }
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  const { data: match, isLoading, isError, refetch } = useGetMatch(Number(id));

  const isLive = match?.status === "live" || match?.status === "in_play";
  const isFinished = match?.status === "finished" || match?.status === "ft";
  const hasScore = match?.homeScore !== null && match?.awayScore !== null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.navHeader,
          { paddingTop: headerTop + 12, borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <Pressable testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Match</Text>
        <View style={{ width: 30 }} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError || !match ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={40} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>{t("common.error")}</Text>
          <Pressable
            testID="retry-btn"
            style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => refetch()}
          >
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 100 : 40 }}
          showsVerticalScrollIndicator={false}
        >
          {isLive && (
            <View style={[styles.liveBanner, { backgroundColor: colors.secondary }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.destructiveForeground }]} />
              <Text style={[styles.liveBannerText, { color: colors.destructiveForeground }]}>EN DIRECT</Text>
            </View>
          )}

          <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.stageLabel, { color: colors.mutedForeground }]}>
              {match.group ? `Groupe ${match.group}` : match.stage}
            </Text>

            <View style={styles.teamsRow}>
              <View style={styles.teamCol}>
                <Text style={styles.bigFlag}>{match.homeFlag ?? "🏳️"}</Text>
                <Text style={[styles.teamName, { color: colors.foreground }]}>{match.homeTeam}</Text>
              </View>

              <View style={styles.scoreCenter}>
                {hasScore || isFinished ? (
                  <Text style={[styles.bigScore, { color: isLive ? colors.secondary : colors.foreground }]}>
                    {match.homeScore ?? 0} — {match.awayScore ?? 0}
                  </Text>
                ) : (
                  <Text style={[styles.vsText, { color: colors.mutedForeground }]}>{t("common.vs")}</Text>
                )}
              </View>

              <View style={[styles.teamCol, { alignItems: "flex-end" }]}>
                <Text style={styles.bigFlag}>{match.awayFlag ?? "🏳️"}</Text>
                <Text style={[styles.teamName, { color: colors.foreground, textAlign: "right" }]}>
                  {match.awayTeam}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.infoSection, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <InfoRow icon="time-outline" label={t("match.kickoff")} value={formatKickoff(match.kickoffUtc, i18n.language)} colors={colors} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow icon="location-outline" label={t("match.stadium")} value={`${match.stadium}, ${match.city}`} colors={colors} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow
              icon="flag-outline"
              label="Status"
              value={
                isLive ? t("match.status.live") :
                isFinished ? t("match.status.finished") :
                match.status === "postponed" ? t("match.status.postponed") :
                t("match.status.scheduled")
              }
              colors={colors}
            />
            {match.odds && (match.odds.home || match.odds.draw || match.odds.away) && (
              <>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.oddsRow}>
                  <OddsChip label={match.homeTeam} value={match.odds.home} colors={colors} />
                  <OddsChip label="X" value={match.odds.draw} colors={colors} />
                  <OddsChip label={match.awayTeam} value={match.odds.away} colors={colors} />
                </View>
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function InfoRow({ icon, label, value, colors }: {
  icon: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={18} color={colors.mutedForeground} />
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

function OddsChip({ label, value, colors }: {
  label: string;
  value: number | null | undefined;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.oddsChip, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
      <Text style={[styles.oddsLabel, { color: colors.mutedForeground }]} numberOfLines={1}>{label}</Text>
      <Text style={[styles.oddsValue, { color: colors.foreground }]}>{value?.toFixed(2) ?? "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 32,
  },
  errorText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  navHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4, marginRight: 8 },
  navTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  liveBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  liveBannerText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  heroCard: {
    margin: 16,
    padding: 20,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    gap: 12,
  },
  stageLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  teamsRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 8,
  },
  teamCol: {
    flex: 1,
    alignItems: "flex-start",
    gap: 6,
  },
  bigFlag: {
    fontSize: 44,
  },
  teamName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
  },
  scoreCenter: {
    alignItems: "center",
    minWidth: 80,
  },
  bigScore: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
  },
  vsText: {
    fontSize: 20,
    fontFamily: "Inter_400Regular",
  },
  infoSection: {
    marginHorizontal: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    gap: 12,
  },
  infoContent: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  divider: {
    height: 1,
    marginHorizontal: 14,
  },
  oddsRow: {
    flexDirection: "row",
    gap: 8,
    padding: 14,
  },
  oddsChip: {
    flex: 1,
    alignItems: "center",
    padding: 10,
    gap: 4,
  },
  oddsLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
  },
  oddsValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
