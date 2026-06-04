import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  Linking,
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
import { useGetTodayMatches, useListMatches } from "@workspace/api-client-react";
import type { Match } from "@workspace/api-client-react";

const WERO_URL = "wero://send?amount=10&currency=EUR&comment=Sport+Pour+Tous+FIFA+2026";
const WERO_FALLBACK = "https://wero.com";

function DonateCard() {
  const colors = useColors();
  const { t } = useTranslation();

  const handleDonate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const canOpen = await Linking.canOpenURL(WERO_URL);
      await Linking.openURL(canOpen ? WERO_URL : WERO_FALLBACK);
    } catch {
      await Linking.openURL(WERO_FALLBACK);
    }
  };

  return (
    <Pressable
      testID="donate-card"
      onPress={handleDonate}
      style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, marginHorizontal: 16, marginBottom: 12 }]}
    >
      <LinearGradient
        colors={[colors.accent + "22", colors.accent + "11"]}
        style={[styles.donateCard, { borderColor: colors.accent + "44", borderRadius: colors.radius }]}
      >
        <View style={styles.donateLeft}>
          <Ionicons name="heart" size={24} color={colors.accent} />
          <View>
            <Text style={[styles.donateTitle, { color: colors.foreground }]}>{t("home.donate")}</Text>
            <Text style={[styles.donateSubtitle, { color: colors.mutedForeground }]}>
              {t("home.donateSubtitle")}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.accent} />
      </LinearGradient>
    </Pressable>
  );
}

function ChatFAB() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      testID="chat-fab"
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push("/chat");
      }}
      style={({ pressed }) => [
        styles.fab,
        {
          backgroundColor: colors.primary,
          bottom: insets.bottom + (Platform.OS === "web" ? 90 : 80),
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Ionicons name="chatbubbles" size={24} color={colors.primaryForeground} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const todayQuery = useGetTodayMatches();
  const upcomingQuery = useListMatches({ upcoming: true });

  const isLoading = todayQuery.isLoading;
  const todayMatches: Match[] = todayQuery.data ?? [];
  const upcomingMatches: Match[] = (upcomingQuery.data ?? []).slice(0, 6);

  const headerTopPad = Platform.OS === "web" ? 67 : insets.top;

  type Section =
    | { type: "header" }
    | { type: "donate" }
    | { type: "sectionTitle"; label: string }
    | { type: "match"; match: Match }
    | { type: "skeleton" }
    | { type: "empty"; label: string };

  const items: Section[] = [
    { type: "header" },
    { type: "donate" },
    { type: "sectionTitle", label: t("home.title") },
    ...(isLoading
      ? ([{ type: "skeleton" }, { type: "skeleton" }] as Section[])
      : todayMatches.length > 0
      ? todayMatches.map((m) => ({ type: "match" as const, match: m }))
      : [{ type: "empty", label: t("home.noMatches") } as Section]),
    { type: "sectionTitle", label: t("home.upcoming") },
    ...(upcomingQuery.isLoading
      ? ([{ type: "skeleton" }] as Section[])
      : upcomingMatches.map((m) => ({ type: "match" as const, match: m }))),
  ];

  const renderItem = ({ item }: { item: Section }) => {
    if (item.type === "header") {
      return (
        <View style={[styles.pageHeader, { paddingTop: headerTopPad + 16 }]}>
          <Text style={[styles.appTitle, { color: colors.primary }]}>SPORT POUR TOUS</Text>
          <Text style={[styles.appSubtitle, { color: colors.mutedForeground }]}>FIFA 2026</Text>
        </View>
      );
    }
    if (item.type === "donate") return <DonateCard />;
    if (item.type === "sectionTitle")
      return (
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{item.label}</Text>
      );
    if (item.type === "match") return <MatchCard match={item.match} />;
    if (item.type === "skeleton") return <MatchCardSkeleton />;
    if (item.type === "empty")
      return (
        <View style={styles.emptyState}>
          <Ionicons name="football-outline" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{item.label}</Text>
        </View>
      );
    return null;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderItem}
        scrollEnabled={items.length > 3}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 100 : 120 }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              todayQuery.refetch();
              upcomingQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      />
      <ChatFAB />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  appTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    letterSpacing: 3,
    marginTop: 2,
  },
  donateCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderWidth: 1,
  },
  donateLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  donateTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  donateSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
