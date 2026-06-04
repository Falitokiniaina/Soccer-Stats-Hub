import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NewsCard, NewsCardSkeleton } from "@/components/NewsCard";
import { useColors } from "@/hooks/useColors";
import { useListNews } from "@workspace/api-client-react";
import type { NewsArticle } from "@workspace/api-client-react";

export default function NewsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  const { data, isLoading, isError, refetch } = useListNews({ limit: 30 });
  const articles: NewsArticle[] = data ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: headerTop + 16, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("news.title")}</Text>
        {!isLoading && (
          <Pressable testID="refresh-news" onPress={() => refetch()}>
            <Ionicons name="refresh-outline" size={22} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {isError ? (
        <View style={styles.errorState}>
          <Ionicons name="cloud-offline-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>{t("news.error")}</Text>
          <Pressable
            testID="retry-news"
            style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => refetch()}
          >
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={isLoading ? Array(6).fill(null) : articles}
          keyExtractor={(item, i) => (item ? (item.url ?? String(i)) : `sk-${i}`)}
          renderItem={({ item }) =>
            item ? <NewsCard article={item} /> : <NewsCardSkeleton />
          }
          scrollEnabled={!!(isLoading || articles.length > 0)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 8, paddingBottom: Platform.OS === "web" ? 100 : 120 }}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.empty}>
                <Ionicons name="newspaper-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  {t("news.loading")}
                </Text>
              </View>
            ) : null
          }
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  errorState: {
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
