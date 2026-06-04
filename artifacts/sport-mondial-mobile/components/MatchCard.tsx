import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Match } from "@workspace/api-client-react";

function formatTime(utc: string): string {
  try {
    const d = new Date(utc);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "--:--";
  }
}

function formatDate(utc: string): string {
  try {
    const d = new Date(utc);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  } catch {
    return "";
  }
}

function StatusBadge({ status, colors }: { status: string; colors: ReturnType<typeof useColors> }) {
  const isLive = status === "live" || status === "in_play";
  const isFinished = status === "finished" || status === "ft";
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isLive
            ? colors.secondary + "33"
            : isFinished
            ? colors.muted
            : colors.primary + "22",
          borderColor: isLive ? colors.secondary : isFinished ? colors.border : colors.primary + "55",
        },
      ]}
    >
      {isLive && <View style={[styles.liveDot, { backgroundColor: colors.secondary }]} />}
      <Text
        style={[
          styles.badgeText,
          { color: isLive ? colors.secondary : isFinished ? colors.mutedForeground : colors.primary },
        ]}
      >
        {isLive ? "LIVE" : isFinished ? "FT" : formatTime("")}
      </Text>
    </View>
  );
}

interface MatchCardProps {
  match: Match;
  showDate?: boolean;
  compact?: boolean;
}

export function MatchCard({ match, showDate = false, compact = false }: MatchCardProps) {
  const colors = useColors();
  const router = useRouter();
  const isLive = match.status === "live" || match.status === "in_play";
  const isFinished = match.status === "finished" || match.status === "ft";
  const hasScore = match.homeScore !== null && match.awayScore !== null;

  return (
    <Pressable
      testID={`match-card-${match.id}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isLive ? colors.secondary + "66" : colors.border,
          opacity: pressed ? 0.85 : 1,
          borderRadius: colors.radius,
        },
      ]}
      onPress={() => router.push(`/match/${match.id}`)}
    >
      {isLive && (
        <View style={[styles.liveBanner, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.liveBannerText, { color: colors.destructiveForeground }]}>
            EN DIRECT
          </Text>
        </View>
      )}

      {showDate && (
        <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
          {formatDate(match.kickoffUtc)}
        </Text>
      )}

      <View style={styles.teamsRow}>
        <View style={styles.teamCol}>
          <Text style={styles.flag}>{match.homeFlag ?? "🏳️"}</Text>
          <Text
            style={[styles.teamName, { color: colors.foreground }]}
            numberOfLines={compact ? 1 : 2}
          >
            {match.homeTeam}
          </Text>
        </View>

        <View style={styles.scoreCol}>
          {hasScore || isFinished ? (
            <Text style={[styles.score, { color: isLive ? colors.secondary : colors.foreground }]}>
              {match.homeScore ?? 0} — {match.awayScore ?? 0}
            </Text>
          ) : (
            <Text style={[styles.kickoffTime, { color: colors.primary }]}>
              {formatTime(match.kickoffUtc)}
            </Text>
          )}
          <Text style={[styles.stageLabel, { color: colors.mutedForeground }]}>
            {match.group ? `Gr. ${match.group}` : match.stage}
          </Text>
        </View>

        <View style={[styles.teamCol, { alignItems: "flex-end" }]}>
          <Text style={styles.flag}>{match.awayFlag ?? "🏳️"}</Text>
          <Text
            style={[styles.teamName, { color: colors.foreground, textAlign: "right" }]}
            numberOfLines={compact ? 1 : 2}
          >
            {match.awayTeam}
          </Text>
        </View>
      </View>

      {!compact && (
        <View style={styles.footer}>
          <Ionicons name="location-outline" size={12} color={colors.mutedForeground} />
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {match.stadium}, {match.city}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export function MatchCardSkeleton() {
  const colors = useColors();
  return (
    <View
      style={[styles.card, styles.skeleton, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
    >
      <View style={[styles.skeletonLine, { width: "60%", backgroundColor: colors.muted }]} />
      <View style={[styles.skeletonLine, { width: "80%", backgroundColor: colors.muted, marginTop: 8 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  liveBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: 2,
    alignItems: "center",
  },
  liveBannerText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
  },
  dateLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  teamsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  teamCol: {
    flex: 1,
    alignItems: "flex-start",
    gap: 4,
  },
  flag: {
    fontSize: 28,
  },
  teamName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 17,
  },
  scoreCol: {
    alignItems: "center",
    minWidth: 72,
  },
  score: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  kickoffTime: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  stageLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 10,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  skeleton: {
    padding: 20,
  },
  skeletonLine: {
    height: 14,
    borderRadius: 7,
  },
});
