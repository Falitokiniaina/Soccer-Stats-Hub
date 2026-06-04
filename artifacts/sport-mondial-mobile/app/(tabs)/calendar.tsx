import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MatchCard, MatchCardSkeleton } from "@/components/MatchCard";
import { useColors } from "@/hooks/useColors";
import { useListMatches } from "@workspace/api-client-react";
import type { Match } from "@workspace/api-client-react";

type Filter = "all" | "upcoming" | "finished";

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>("all");

  const params =
    filter === "upcoming"
      ? { upcoming: true }
      : filter === "finished"
      ? {}
      : {};

  const { data, isLoading, refetch } = useListMatches(params);

  const matches: Match[] = (data ?? []).filter((m) => {
    if (filter === "finished") {
      return m.status === "finished" || m.status === "ft";
    }
    if (filter === "upcoming") {
      return m.status !== "finished" && m.status !== "ft";
    }
    return true;
  });

  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: t("calendar.filter.all") },
    { key: "upcoming", label: t("calendar.filter.upcoming") },
    { key: "finished", label: t("calendar.filter.finished") },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: headerTop + 16, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("calendar.title")}</Text>
        <View style={styles.filterRow}>
          {filters.map((f) => (
            <Pressable
              key={f.key}
              testID={`filter-${f.key}`}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f.key ? colors.primary : colors.muted,
                  borderRadius: colors.radius,
                },
              ]}
              onPress={() => setFilter(f.key)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: filter === f.key ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={isLoading ? Array(6).fill(null) : matches}
        keyExtractor={(item, i) => (item ? String(item.id) : `sk-${i}`)}
        renderItem={({ item }) =>
          item ? (
            <MatchCard match={item} showDate />
          ) : (
            <MatchCardSkeleton />
          )
        }
        scrollEnabled={!!(isLoading || matches.length > 0)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 100 : 120,
          paddingTop: 8,
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                {t("common.loading")}
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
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
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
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
