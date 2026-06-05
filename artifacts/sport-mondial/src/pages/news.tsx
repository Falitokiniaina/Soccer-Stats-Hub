import { useTranslation } from "react-i18next";
import { useListNews, useListNewsSources, useRefreshNewsCache } from "@workspace/api-client-react";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNewsQueryKey } from "@workspace/api-client-react";
import { FaShareAlt, FaSync } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight } from "lucide-react";

const CATEGORIES: { key: string; labelKey: string }[] = [
  { key: "", labelKey: "news.filter_all" },
  { key: "football", labelKey: "news.cat.football" },
  { key: "rugby", labelKey: "news.cat.rugby" },
  { key: "basketball", labelKey: "news.cat.basketball" },
  { key: "athletics", labelKey: "news.cat.athletics" },
  { key: "cycling", labelKey: "news.cat.cycling" },
  { key: "tennis", labelKey: "news.cat.tennis" },
  { key: "combat", labelKey: "news.cat.combat" },
  { key: "volleyball", labelKey: "news.cat.volleyball" },
  { key: "water", labelKey: "news.cat.water" },
  { key: "river", labelKey: "news.cat.river" },
  { key: "air", labelKey: "news.cat.air" },
  { key: "madagascar", labelKey: "news.cat.madagascar" },
];

export default function News() {
  const { t } = useTranslation();
  const [sport, setSport] = useState("");
  const queryClient = useQueryClient();
  const seenIds = useRef<Set<string>>(new Set());
  const isFirstLoad = useRef(true);

  const { data: news, isLoading } = useListNews({
    sport: sport || undefined,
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

  // Breaking news toast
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
    <div className="bg-grain min-h-screen">
      <div className="relative pt-32 pb-16 bg-foreground text-background mb-12">
        <div className="absolute inset-0 z-0">
          <img src="/images/photos/match-action.jpg" alt="Match action" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent"></div>
        </div>
        <div className="container-responsive lg:pl-16! relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b-4 border-primary pb-6">
            <h1 className="text-5xl md:text-7xl font-display text-background text-shadow-md">
              {t("nav.news")}
            </h1>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-5 py-3 bg-background/10 hover:bg-background/20 border border-background/20 text-sm font-bold uppercase tracking-widest text-background transition-colors disabled:opacity-50"
            >
              <FaSync size={14} className={isRefreshing ? "animate-spin" : ""} />
              {t("news.refresh")}
            </button>
          </div>

          <div className="flex overflow-x-auto gap-3 pb-4 no-scrollbar">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key || "all"}
                onClick={() => setSport(cat.key)}
                className={`px-5 py-2 text-sm font-bold uppercase tracking-widest whitespace-nowrap transition-transform active:scale-95 ${
                  sport === cat.key
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-background/10 border border-background/20 text-background/70 hover:text-background hover:border-background/50"
                }`}
              >
                {t(cat.labelKey)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-responsive lg:pl-16! pb-24">
        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground font-display text-2xl animate-pulse">{t("common.loading")}</div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {news?.map((article, idx) => (
              <div key={article.id} className="bg-card border border-border group flex flex-col hover:-translate-y-1 transition-transform duration-300 shadow-md">
                {article.imageUrl && (
                  <div className="relative aspect-video overflow-hidden bg-muted border-b border-border">
                    {idx === 0 && !sport && (
                      <div className="absolute top-4 left-4 z-10 bg-secondary text-secondary-foreground text-xs font-bold uppercase tracking-widest px-3 py-1 shadow-lg animate-pulse">
                        {t("news.breaking")}
                      </div>
                    )}
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50">
                    <span className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-1">{article.sport}</span>
                    <span className="text-xs font-serif text-muted-foreground italic">{new Date(article.publishedAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-2xl font-display text-foreground mb-4 group-hover:text-primary transition-colors leading-tight">
                    {article.title}
                  </h3>
                  <p className="text-base text-muted-foreground font-serif line-clamp-3 mb-6 flex-1 leading-relaxed">
                    {article.summary}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="flex items-center gap-3">
                      {article.sourceLogoUrl && (
                        <img src={article.sourceLogoUrl} alt={article.sourceName} className="w-5 h-5 object-contain grayscale opacity-70" />
                      )}
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{article.sourceName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => handleShare(article.url)} className="text-muted-foreground hover:text-primary transition-colors">
                        <FaShareAlt size={16} />
                      </button>
                      <a href={article.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-foreground hover:text-primary transition-colors group-hover:underline">
                        {t("news.read_more")} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {!news?.length && (
              <div className="col-span-full text-center py-20 text-muted-foreground font-serif italic text-lg border border-dashed border-border bg-card">
                {t("news.no_news")}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}