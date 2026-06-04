import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { NewsArticle } from "@workspace/api-client-react";

function timeAgo(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}j`;
  } catch {
    return "";
  }
}

interface NewsCardProps {
  article: NewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  const colors = useColors();

  const handlePress = () => {
    if (article.url) {
      Linking.openURL(article.url);
    }
  };

  return (
    <Pressable
      testID={`news-card-${article.url}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      onPress={handlePress}
    >
      {article.imageUrl ? (
        <Image
          source={{ uri: article.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
          <Ionicons name="newspaper-outline" size={32} color={colors.mutedForeground} />
        </View>
      )}

      <View style={styles.content}>
        {article.sourceName && (
          <Text style={[styles.source, { color: colors.primary }]} numberOfLines={1}>
            {article.sourceName}
          </Text>
        )}
        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={3}>
          {article.title}
        </Text>
        {article.summary && (
          <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
            {article.summary}
          </Text>
        )}
        <View style={styles.footer}>
          {article.publishedAt && (
            <Text style={[styles.time, { color: colors.mutedForeground }]}>
              {timeAgo(article.publishedAt)}
            </Text>
          )}
          <Ionicons name="open-outline" size={13} color={colors.mutedForeground} />
        </View>
      </View>
    </Pressable>
  );
}

export function NewsCardSkeleton() {
  const colors = useColors();
  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
    >
      <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]} />
      <View style={styles.content}>
        <View style={[styles.skeletonLine, { width: "40%", backgroundColor: colors.muted }]} />
        <View style={[styles.skeletonLine, { width: "90%", backgroundColor: colors.muted, marginTop: 6 }]} />
        <View style={[styles.skeletonLine, { width: "70%", backgroundColor: colors.muted, marginTop: 4 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
  },
  image: {
    width: 100,
    height: 100,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 12,
    gap: 4,
  },
  source: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
  },
});
