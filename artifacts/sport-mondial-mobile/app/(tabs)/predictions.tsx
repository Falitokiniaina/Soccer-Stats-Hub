import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@clerk/clerk-expo";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import {
  useGetLeaderboard,
  useGetTodayMatches,
  useCreatePrediction,
  useListPredictions,
  useGetPredictionStats,
} from "@workspace/api-client-react";
import type { Match, LeaderboardEntry } from "@workspace/api-client-react";

type Tab = "predict" | "leaderboard";

function PredictionVoteBar({
  home,
  draw,
  away,
  colors,
}: {
  home: number;
  draw: number;
  away: number;
  colors: ReturnType<typeof useColors>;
}) {
  const total = home + draw + away || 1;
  const hp = Math.round((home / total) * 100);
  const dp = Math.round((draw / total) * 100);
  const ap = 100 - hp - dp;

  return (
    <View style={styles.voteBarContainer}>
      <View style={styles.voteBar}>
        <View style={[styles.voteSegment, { flex: hp, backgroundColor: colors.primary + "99" }]} />
        <View style={[styles.voteSegment, { flex: dp, backgroundColor: colors.mutedForeground + "66" }]} />
        <View style={[styles.voteSegment, { flex: ap, backgroundColor: colors.secondary + "99" }]} />
      </View>
      <View style={styles.voteLabels}>
        <Text style={[styles.voteLabel, { color: colors.primary }]}>{hp}%</Text>
        <Text style={[styles.voteLabel, { color: colors.mutedForeground }]}>{dp}%</Text>
        <Text style={[styles.voteLabel, { color: colors.secondary }]}>{ap}%</Text>
      </View>
    </View>
  );
}

function MatchPredictionCard({ match, colors, t }: {
  match: Match;
  colors: ReturnType<typeof useColors>;
  t: (k: string) => string;
}) {
  const { isSignedIn } = useAuth();
  const [selected, setSelected] = useState<"home" | "draw" | "away" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const createPrediction = useCreatePrediction();
  const statsQuery = useGetPredictionStats({ matchId: match.id });
  const stats = statsQuery.data;

  const handlePredict = async (choice: "home" | "draw" | "away") => {
    if (!isSignedIn || submitted) return;
    setSelected(choice);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await createPrediction.mutateAsync({
        data: { matchId: match.id, pick: choice },
      });
      setSubmitted(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setSelected(null);
    }
  };

  const choices: { key: "home" | "draw" | "away"; label: string }[] = [
    { key: "home", label: match.homeTeam },
    { key: "draw", label: t("predictions.draw") },
    { key: "away", label: match.awayTeam },
  ];

  return (
    <View style={[styles.predCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
      <View style={styles.predMatchHeader}>
        <Text style={[styles.predTeam, { color: colors.foreground }]} numberOfLines={1}>
          {match.homeFlag} {match.homeTeam}
        </Text>
        <Text style={[styles.predVs, { color: colors.mutedForeground }]}>vs</Text>
        <Text style={[styles.predTeam, { color: colors.foreground, textAlign: "right" }]} numberOfLines={1}>
          {match.awayTeam} {match.awayFlag}
        </Text>
      </View>

      {!isSignedIn ? (
        <Text style={[styles.loginHint, { color: colors.mutedForeground }]}>
          {t("chat.login")}
        </Text>
      ) : submitted ? (
        <View style={styles.submittedRow}>
          <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
          <Text style={[styles.submittedText, { color: colors.primary }]}>
            {t("predictions.submitted")}
          </Text>
        </View>
      ) : (
        <View style={styles.choicesRow}>
          {choices.map((c) => (
            <Pressable
              key={c.key}
              testID={`predict-${match.id}-${c.key}`}
              style={({ pressed }) => [
                styles.choiceBtn,
                {
                  backgroundColor: selected === c.key ? colors.primary : colors.muted,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              onPress={() => handlePredict(c.key)}
              disabled={createPrediction.isPending}
            >
              {createPrediction.isPending && selected === c.key ? (
                <ActivityIndicator size="small" color={colors.primaryForeground} />
              ) : (
                <Text
                  style={[
                    styles.choiceText,
                    { color: selected === c.key ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {c.label}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      )}

      {stats && (
        <PredictionVoteBar
          home={stats.homeVotes ?? 0}
          draw={stats.drawVotes ?? 0}
          away={stats.awayVotes ?? 0}
          colors={colors}
        />
      )}
    </View>
  );
}

function LeaderboardEntry({ entry, index, colors, t }: {
  entry: LeaderboardEntry;
  index: number;
  colors: ReturnType<typeof useColors>;
  t: (k: string) => string;
}) {
  const isTop3 = index < 3;
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <View
      style={[
        styles.lbRow,
        {
          backgroundColor: isTop3 ? colors.primary + "11" : colors.card,
          borderColor: isTop3 ? colors.primary + "33" : colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Text style={[styles.lbRank, { color: isTop3 ? colors.primary : colors.mutedForeground }]}>
        {isTop3 ? medals[index] : `#${index + 1}`}
      </Text>
      <Text style={[styles.lbName, { color: colors.foreground }]} numberOfLines={1}>
        {entry.displayName}
      </Text>
      <View style={styles.lbStats}>
        <Text style={[styles.lbPoints, { color: colors.primary }]}>{entry.totalPoints}</Text>
        <Text style={[styles.lbPts, { color: colors.mutedForeground }]}>{t("predictions.points")}</Text>
      </View>
    </View>
  );
}

export default function PredictionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>("predict");
  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  const todayQuery = useGetTodayMatches();
  const lbQuery = useGetLeaderboard({ limit: 20 });

  const todayMatches: Match[] = todayQuery.data ?? [];
  const leaderboard: LeaderboardEntry[] = lbQuery.data ?? [];

  const tabs: { key: Tab; label: string }[] = [
    { key: "predict", label: t("predictions.predict") },
    { key: "leaderboard", label: t("predictions.leaderboard") },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: headerTop + 16, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("predictions.title")}</Text>
        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              testID={`tab-${tab.key}`}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: activeTab === tab.key ? colors.primary : colors.muted,
                  borderRadius: colors.radius,
                },
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab.key ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {activeTab === "predict" ? (
        <FlatList
          data={todayQuery.isLoading ? Array(3).fill(null) : todayMatches}
          keyExtractor={(item, i) => (item ? String(item.id) : `sk-${i}`)}
          renderItem={({ item }) =>
            item ? (
              <MatchPredictionCard match={item} colors={colors} t={t} />
            ) : (
              <View style={[styles.skeletonCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <View style={[styles.skeletonLine, { width: "80%", backgroundColor: colors.muted }]} />
                <View style={[styles.skeletonLine, { width: "100%", backgroundColor: colors.muted, marginTop: 8 }]} />
              </View>
            )
          }
          scrollEnabled={!!(todayQuery.isLoading || todayMatches.length > 0)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 100 : 120, gap: 12 }}
          ListEmptyComponent={
            !todayQuery.isLoading ? (
              <View style={styles.empty}>
                <Ionicons name="football-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  {t("home.noMatches")}
                </Text>
              </View>
            ) : null
          }
          refreshControl={
            <RefreshControl refreshing={todayQuery.isLoading} onRefresh={() => todayQuery.refetch()} tintColor={colors.primary} />
          }
        />
      ) : (
        <FlatList
          data={lbQuery.isLoading ? Array(10).fill(null) : leaderboard}
          keyExtractor={(item, i) => (item ? String(item.rank) : `sk-${i}`)}
          renderItem={({ item, index }) =>
            item ? (
              <LeaderboardEntry entry={item} index={index} colors={colors} t={t} />
            ) : (
              <View style={[styles.skeletonCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <View style={[styles.skeletonLine, { width: "60%", backgroundColor: colors.muted }]} />
              </View>
            )
          }
          scrollEnabled={!!(lbQuery.isLoading || leaderboard.length > 0)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 100 : 120, gap: 8 }}
          refreshControl={
            <RefreshControl refreshing={lbQuery.isLoading} onRefresh={() => lbQuery.refetch()} tintColor={colors.primary} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  tabRow: {
    flexDirection: "row",
    gap: 8,
  },
  tabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  predCard: {
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  predMatchHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  predTeam: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  predVs: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  choicesRow: {
    flexDirection: "row",
    gap: 8,
  },
  choiceBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
  choiceText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  voteBarContainer: {
    gap: 4,
  },
  voteBar: {
    flexDirection: "row",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    gap: 1,
  },
  voteSegment: {
    borderRadius: 3,
  },
  voteLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  voteLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  submittedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  submittedText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  loginHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingVertical: 8,
  },
  lbRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    gap: 10,
  },
  lbRank: {
    width: 36,
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  lbName: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  lbStats: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  lbPoints: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  lbPts: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  skeletonCard: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  skeletonLine: {
    height: 14,
    borderRadius: 7,
  },
  empty: {
    alignItems: "center",
    padding: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
