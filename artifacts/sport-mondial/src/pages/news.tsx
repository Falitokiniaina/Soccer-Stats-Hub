import { useTranslation } from "react-i18next";
import { useListNews, useListNewsSources, useRefreshNewsCache } from "@workspace/api-client-react";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNewsQueryKey } from "@workspace/api-client-react";
import { FaShareAlt, FaSync } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["Tout", "Football", "Rugby", "Basketball", "Athletics", "Water", "Air", "Madagascar", "Africa"];

export default function News() {
  const { t } = useTranslation();
  const [sport, setSport] = useState("");
  const queryClient = useQueryClient();
  const seenIds = useRef<Set<string>>(new Set());
  const isFirstLoad = useRef(true);

  const { data: news, isLoading } = useListNews({
    sport: sport === "Tout" ? undefined : sport || undefined,
  });
  
  const { data: sources } = useListNewsSources();
  const { mutate: refreshCache, isPending: isRefreshing } = useRefreshNewsCache();

  // Auto refresh every 5 mins
  useEffect(() => {
    const int = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() });
    }, 5 * 60 * 1000);
    return () => clearInterval(int);
  }, [queryClient]);

  const { toast } = useToast();

  // Breaking news toast: fire when a genuinely new article appears after first load
  useEffect(() => {
    if (!news || news.length === 0) return;
    if (isFirstLoad.current) {
      for (const a of news) seenIds.current.add(String(a.id));
      isFirstLoad.current = false;
      return;
    }
    const newOnes = news.filter(a => !seenIds.current.has(String(a.id)));
    if (newOnes.length > 0) {
      for (const a of newOnes) seenIds.current.add(String(a.id));
      toast({
        title: `🔴 ${t("news.breaking")}`,
        description: newOnes[0].title,
        duration: 6000,
      });
    }
  }, [news, t, toast]);

  const handleRefresh = () => {
    refreshCache(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() });
      },
    });
  };

  const handleShare = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: t("news.share_copied") });
  };

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-display text-white">{t("nav.news")}</h1>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-white/10 hover:border-primary/50 text-sm font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
        >
          <FaSync size={12} className={isRefreshing ? "animate-spin" : ""} />
          {t("news.refresh")}
        </button>
      </div>

      <div className="flex overflow-x-auto gap-2 mb-8 pb-2 no-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSport(cat === "Tout" ? "" : cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              (sport === cat) || (!sport && cat === "Tout")
                ? "bg-primary text-primary-foreground shadow-[0_0_10px_rgba(57,255,20,0.4)]"
                : "bg-card border border-white/10 hover:border-primary/50 text-muted-foreground"
            }`}
          >
            {cat === "Tout" ? t("news.filter_all") : cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news?.map((article, idx) => (
            <div key={article.id} className="bg-card border border-white/10 rounded-xl overflow-hidden group flex flex-col">
              {article.imageUrl && (
                <div className="relative aspect-video overflow-hidden">
                  {idx === 0 && !sport && (
                    <div className="absolute top-2 right-2 z-10 bg-secondary text-white text-xs font-bold px-2 py-1 rounded shadow-[0_0_10px_rgba(230,57,70,0.8)] animate-pulse">
                      {t("news.breaking")}
                    </div>
                  )}
                  <img 
                    src={article.imageUrl} 
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                </div>
              )}
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">{article.sport}</span>
                  <span className="text-xs text-muted-foreground">{new Date(article.publishedAt).toLocaleDateString()}</span>
                </div>
                <h3 className="text-xl font-display text-white mb-3 group-hover:text-primary transition-colors leading-tight">
                  {article.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                  {article.summary}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    {article.sourceLogoUrl && (
                      <img src={article.sourceLogoUrl} alt={article.sourceName} className="w-5 h-5 object-contain" />
                    )}
                    <span className="text-xs text-muted-foreground">{article.sourceName}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleShare(article.url)} className="text-muted-foreground hover:text-primary transition-colors">
                      <FaShareAlt size={14} />
                    </button>
                    <a href={article.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-white hover:text-primary transition-colors">
                      {t("news.read_more")}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!news?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">{t("news.no_news")}</div>
          )}
        </div>
      )}
    </div>
  );
}