import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { DonationBand } from "@/components/DonationBand";
import { useGetTodayMatches, useListNews, useGetLeaderboard, useListPartners } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowRight, Trophy, Handshake } from "lucide-react";

export default function Home() {
  const { t } = useTranslation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const int = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(int);
  }, []);

  const openDate = new Date("2026-06-11T00:00:00Z");
  const finalDate = new Date("2026-07-19T00:00:00Z");

  const diffOpen = Math.max(0, openDate.getTime() - now.getTime());
  const diffFinal = Math.max(0, finalDate.getTime() - now.getTime());

  const formatTime = (ms: number) => {
    const d = Math.floor(ms / (1000 * 60 * 60 * 24));
    const h = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const m = Math.floor((ms / 1000 / 60) % 60);
    const s = Math.floor((ms / 1000) % 60);
    return { d, h, m, s };
  };

  const cOpen = formatTime(diffOpen);
  const cFinal = formatTime(diffFinal);

  const { data: todayMatches } = useGetTodayMatches();
  const { data: news } = useListNews({ limit: 3 });
  const { data: leaders } = useGetLeaderboard({ limit: 5 });
  const { data: partners } = useListPartners();
  const logoPartners = (partners ?? []).filter((p) => p.logoUrl);

  return (
    <div className="flex flex-col min-h-screen bg-grain">
      {/* Editorial Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col justify-end pb-24 overflow-hidden bg-background">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/photos/stadium-crowd.jpg" 
            alt="Stadium crowd" 
            className="w-full h-full object-cover object-center animate-in fade-in duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
          <div className="absolute inset-0 bg-black/20 dark:bg-black/40 mix-blend-overlay"></div>
        </div>
        
        <div className="relative z-10 container-responsive mt-auto animate-in slide-in-from-bottom-8 duration-700">
          <div className="max-w-4xl">
            <h1 className="font-display text-6xl md:text-8xl lg:text-9xl text-white leading-[0.85] tracking-tight mb-6 drop-shadow-xl">
              FIFA 2026 <br/>
              <span className="text-primary text-shadow-md">WORLD CUP</span>
            </h1>
            <p className="text-lg md:text-2xl text-white/90 max-w-2xl font-medium mb-12 drop-shadow-md border-l-4 border-primary pl-6">
              {t("hero.mission_statement")}
            </p>
          </div>

          <div className="grid grid-cols-2 md:flex gap-4 sm:gap-8 items-start">
            <div className="bg-card/90 backdrop-blur-md border border-white/20 p-4 sm:p-6 shadow-2xl">
              <div className="text-xs text-primary uppercase tracking-widest mb-3 font-bold">{t("hero.opening")}</div>
              <div className="flex gap-2 sm:gap-4 font-display text-3xl sm:text-5xl text-foreground">
                <div className="flex flex-col"><span className="leading-none">{cOpen.d}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.days")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none">{cOpen.h}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.hours")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none">{cOpen.m}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.minutes")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none text-primary">{cOpen.s}</span><span className="text-[10px] text-primary/70 uppercase mt-1">{t("hero.seconds")}</span></div>
              </div>
            </div>

            <div className="bg-card/90 backdrop-blur-md border border-white/20 p-4 sm:p-6 shadow-2xl">
              <div className="text-xs text-secondary uppercase tracking-widest mb-3 font-bold">{t("hero.final")}</div>
              <div className="flex gap-2 sm:gap-4 font-display text-3xl sm:text-5xl text-foreground">
                <div className="flex flex-col"><span className="leading-none">{cFinal.d}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.days")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none">{cFinal.h}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.hours")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none">{cFinal.m}</span><span className="text-[10px] text-muted-foreground uppercase mt-1">{t("hero.minutes")}</span></div>
                <div className="text-muted-foreground/30 font-sans font-light">:</div>
                <div className="flex flex-col"><span className="leading-none text-secondary">{cFinal.s}</span><span className="text-[10px] text-secondary/70 uppercase mt-1">{t("hero.seconds")}</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Match Ticker */}
      <div className="bg-sidebar border-y border-border py-4 overflow-hidden whitespace-nowrap flex relative shadow-sm">
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-sidebar to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-sidebar to-transparent z-10"></div>
        <div className="animate-[marquee_30s_linear_infinite] inline-block font-display tracking-widest text-lg sm:text-xl">
          {todayMatches?.length ? todayMatches.map(m => (
            <span key={m.id} className="mx-8 sm:mx-12 text-foreground/80 flex-inline items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-secondary inline-block animate-pulse"></span>
              <span className="text-primary">{m.homeTeam}</span> <span className="text-muted-foreground text-sm font-sans italic">vs</span> <span className="text-primary">{m.awayTeam}</span>
              <span className="text-muted-foreground ml-4 text-sm font-sans bg-muted px-2 py-1 rounded-sm">{new Date(m.kickoffUtc).toLocaleTimeString()}</span>
            </span>
          )) : <span className="mx-8 text-muted-foreground">{t("home.no_matches")}</span>}
        </div>
      </div>

      <DonationBand />

      {/* Magazine Layout Section */}
      <section className="container-responsive py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* Main Editorial Column */}
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between mb-8 pb-4 border-b-2 border-primary">
              <h2 className="font-display text-4xl sm:text-5xl text-foreground">
                {t("home.headlines")}
              </h2>
              <Link href="/news" className="text-sm font-bold uppercase tracking-widest text-primary hover:text-primary/80 flex items-center gap-2 group">
                {t("home.view_all_news", { defaultValue: "Tout voir" })} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-8">
              {news?.map((article, idx) => (
                <a href={article.url} target="_blank" rel="noreferrer" key={article.id} className={`group flex flex-col ${idx === 0 ? 'sm:col-span-2' : ''}`}>
                  {article.imageUrl && (
                    <div className={`overflow-hidden mb-4 bg-muted ${idx === 0 ? 'aspect-[21/9]' : 'aspect-video'}`}>
                      <img 
                        src={article.imageUrl} 
                        alt="" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                      />
                    </div>
                  )}
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs text-primary font-bold uppercase tracking-widest bg-primary/10 px-2 py-1">{article.sport}</span>
                      <span className="text-xs text-muted-foreground font-serif italic">{new Date(article.publishedAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className={`font-display mb-3 group-hover:text-primary transition-colors ${idx === 0 ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>
                      {article.title}
                    </h3>
                    <p className={`text-muted-foreground font-serif leading-relaxed ${idx === 0 ? 'text-lg line-clamp-3' : 'text-base line-clamp-2'}`}>
                      {article.summary}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-12">
            
            {/* Charity Highlight */}
            <div className="bg-card border border-border shadow-xl relative overflow-hidden group">
              <div className="aspect-[4/3] overflow-hidden">
                <img 
                  src="/images/photos/kids-football.jpg" 
                  alt="Kids playing football" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-display text-2xl text-white mb-2">{t("home.our_mission", { defaultValue: "Notre Mission" })}</h3>
                <p className="text-white/80 text-sm font-serif mb-4 leading-relaxed line-clamp-2">
                  {t("home.our_mission_desc", { defaultValue: "Au-delà du terrain, le football a le pouvoir de transformer des vies. Découvrez notre action à Madagascar." })}
                </p>
                <Link href="/mission" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
                  {t("home.read_story", { defaultValue: "Lire l'histoire" })} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Leaderboard */}
            <div>
              <div className="flex items-end justify-between mb-6 pb-2 border-b-2 border-secondary">
                <h2 className="font-display text-3xl text-foreground flex items-center gap-2">
                  <Trophy className="text-secondary" /> {t("predictions.top_prophets")}
                </h2>
              </div>
              <div className="bg-card border border-border shadow-sm flex flex-col">
                {leaders?.map((l, i) => (
                  <div key={l.userId} className="flex items-center gap-4 p-4 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <div className={`w-8 h-8 flex items-center justify-center font-display text-xl shrink-0 ${
                      i === 0 ? 'bg-secondary text-secondary-foreground' : 
                      i === 1 ? 'bg-zinc-300 text-zinc-900' : 
                      i === 2 ? 'bg-amber-700 text-white' : 
                      'bg-muted text-muted-foreground'
                    }`}>
                      {l.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-foreground truncate">{l.displayName}</div>
                      <div className="text-xs font-serif text-muted-foreground">{l.correctPredictions} {t("home.correct_predictions")}</div>
                    </div>
                    <div className="font-display text-2xl text-primary shrink-0">{l.totalPoints}</div>
                  </div>
                ))}
                <Link href="/predictions" className="block text-center text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-muted/30 transition-colors p-4">
                  {t("home.view_all_ranking")}
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Partners Strip */}
      {logoPartners.length > 0 && (
        <section className="border-t border-border bg-card/40">
          <div className="container-responsive py-16 sm:py-20">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-3">
                <Handshake className="w-4 h-4" /> {t("home.partners_eyebrow")}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-foreground">{t("home.partners_title")}</h2>
              <p className="text-muted-foreground mt-3 max-w-xl mx-auto font-serif">{t("home.partners_subtitle")}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {logoPartners.map((p) => (
                <div
                  key={p.id}
                  title={p.name}
                  className="w-28 h-20 sm:w-36 sm:h-24 rounded-xl bg-white border border-border flex items-center justify-center p-3 sm:p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <img src={p.logoUrl!} alt={p.name} loading="lazy" className="max-w-full max-h-full object-contain" />
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                href="/partenaires"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-primary/80 group"
              >
                {t("home.partners_cta")} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
