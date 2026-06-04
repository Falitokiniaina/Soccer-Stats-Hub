import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetGroupStandings } from "@workspace/api-client-react";
import type { GroupStanding, TeamStanding } from "@workspace/api-client-react";

function TeamRow({ team, rank, colors, t }: {
  team: TeamStanding;
  rank: number;
  colors: ReturnType<typeof useColors>;
  t: (key: string) => string;
}) {
  const isQualified = rank <= 2;
  return (
    <View
      style={[
        styles.teamRow,
        {
          backgroundColor: isQualified ? colors.primary + "11" : "transparent",
          borderLeftColor: isQualified ? colors.primary : "transparent",
          borderLeftWidth: 3,
        },
      ]}
    >
      <Text style={[styles.rankNum, { color: isQualified ? colors.primary : colors.mutedForeground }]}>
        {rank}
      </Text>
      <Text style={styles.teamFlag}>{team.flag ?? "🏳️"}</Text>
      <Text style={[styles.teamName, { color: colors.foreground }]} numberOfLines={1}>
        {team.team}
      </Text>
      <View style={styles.statsRow}>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.played}</Text>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.won}</Text>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.drawn}</Text>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.lost}</Text>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.goalsFor}</Text>
        <Text style={[styles.stat, { color: colors.foreground }]}>{team.goalsAgainst}</Text>
        <Text style={[styles.statBold, { color: isQualified ? colors.primary : colors.foreground }]}>
          {team.points}
        </Text>
      </View>
    </View>
  );
}

function GroupCard({ standing, colors, t }: {
  standing: GroupStanding;
  colors: ReturnType<typeof useColors>;
  t: (key: string) => string;
}) {
  return (
    <View style={[styles.groupCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
      <View style={[styles.groupHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.groupTitle, { color: colors.primary }]}>
          {t("groups.group")} {standing.group}
        </Text>
      </View>
      <View style={[styles.columnHeaders, { borderBottomColor: colors.border }]}>
        <Text style={[styles.colHeader, { color: colors.mutedForeground, flex: 1.8 }]}>{t("groups.team")}</Text>
        <View style={styles.statsRow}>
          {[t("groups.played"), t("groups.won"), t("groups.drawn"), t("groups.lost"),
            t("groups.goalsFor"), t("groups.goalsAgainst"), t("groups.points")].map((col) => (
            <Text key={col} style={[styles.colHeader, { color: colors.mutedForeground }]}>{col}</Text>
          ))}
        </View>
      </View>
      {standing.teams.map((team, i) => (
        <TeamRow key={team.team} team={team} rank={i + 1} colors={colors} t={t} />
      ))}
    </View>
  );
}

export default function GroupsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { data, isLoading, refetch } = useGetGroupStandings();
  const standings: GroupStanding[] = data ?? [];
  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: headerTop + 16, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("groups.title")}</Text>
      </View>
      <FlatList
        data={isLoading ? Array(4).fill(null) : standings}
        keyExtractor={(item, i) => (item ? item.group : `sk-${i}`)}
        renderItem={({ item }) =>
          item ? (
            <GroupCard standing={item} colors={colors} t={t} />
          ) : (
            <View style={[styles.skeletonCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <View style={[styles.skeletonLine, { width: "30%", backgroundColor: colors.muted }]} />
              <View style={[styles.skeletonLine, { width: "100%", backgroundColor: colors.muted, marginTop: 8 }]} />
              <View style={[styles.skeletonLine, { width: "100%", backgroundColor: colors.muted, marginTop: 6 }]} />
              <View style={[styles.skeletonLine, { width: "100%", backgroundColor: colors.muted, marginTop: 6 }]} />
            </View>
          )
        }
        scrollEnabled={!!(isLoading || standings.length > 0)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 100 : 120, gap: 12 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Ionicons name="trophy-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("common.loading")}</Text>
            </View>
          ) : null
        }
      />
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
  },
  groupCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  groupHeader: {
    padding: 12,
    borderBottomWidth: 1,
  },
  groupTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  columnHeaders: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  colHeader: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    width: 28,
    textAlign: "center",
  },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  rankNum: {
    width: 16,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  teamFlag: {
    fontSize: 18,
  },
  teamName: {
    flex: 1.4,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    width: 28,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  statBold: {
    width: 28,
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  skeletonCard: {
    padding: 16,
    borderWidth: 1,
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
  },
  empty: {
    alignItems: "center",
    padding: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
