import { useTranslation } from "react-i18next";
import { useListBlogArticles } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function Blog() {
  const { t } = useTranslation();
  const { data: articles, isLoading } = useListBlogArticles({});

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <h1 className="text-4xl font-display text-foreground mb-8">{t("nav.blog")}</h1>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{t("common.loading")}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles?.map(article => (
            <Link key={article.id} href={`/blog/${article.id}`}>
              <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors group cursor-pointer flex flex-col h-full">
                {article.imageUrl ? (
                  <div className="aspect-video overflow-hidden">
                    <img src={article.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="aspect-video bg-background/50 border-b border-border flex items-center justify-center">
                    <span className="text-muted-foreground font-display text-2xl opacity-20">SPORT POUR TOUS</span>
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    {article.sport && (
                      <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                        {article.sport}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : 'Non publié'}
                    </span>
                  </div>
                  <h2 className="text-2xl font-display text-foreground mb-3 group-hover:text-primary transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                    {article.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-border text-xs text-muted-foreground">
                    <span>Par {article.authorName}</span>
                    <span className="text-primary group-hover:underline">Lire la suite →</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {!articles?.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Aucun article trouvé.</div>
          )}
        </div>
      )}
    </div>
  );
}