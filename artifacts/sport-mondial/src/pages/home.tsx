import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { DonationBand } from "@/components/DonationBand";
import { useGetTodayMatches, useListNews, useGetLeaderboard } from "@workspace/api-client-react";
import { Link } from "wouter";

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

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex flex-col justify-center items-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518605368461-1e12d536ed77?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-10 mix-blend-overlay z-0 parallax"></div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-10">
          <h1 className="font-display text-5xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50 mb-6 drop-shadow-2xl">
            FIFA 2026 <span className="text-primary">WORLD CUP</span>
          </h1>
          <p className="text-lg md:text-2xl text-muted-foreground mb-12 font-medium">
            {t("hero.mission_statement")}
          </p>

          <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
            <div className="bg-card/50 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-xl min-w-[280px]">
              <div className="text-sm text-primary uppercase tracking-widest mb-4 font-bold">{t("hero.opening")}</div>
              <div className="flex gap-4 justify-center font-display text-4xl">
                <div className="flex flex-col"><span className="text-white">{cOpen.d}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.days")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-white">{cOpen.h}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.hours")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-white">{cOpen.m}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.minutes")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-primary">{cOpen.s}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.seconds")}</span></div>
              </div>
            </div>

            <div className="bg-card/50 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-xl min-w-[280px]">
              <div className="text-sm text-accent uppercase tracking-widest mb-4 font-bold">{t("hero.final")}</div>
              <div className="flex gap-4 justify-center font-display text-4xl">
                <div className="flex flex-col"><span className="text-white">{cFinal.d}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.days")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-white">{cFinal.h}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.hours")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-white">{cFinal.m}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.minutes")}</span></div>
                <div className="text-white/20">:</div>
                <div className="flex flex-col"><span className="text-accent">{cFinal.s}</span><span className="text-xs text-muted-foreground uppercase">{t("hero.seconds")}</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="bg-sidebar border-y border-white/10 py-3 overflow-hidden whitespace-nowrap flex relative">
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-sidebar to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-sidebar to-transparent z-10"></div>
        <div className="animate-[marquee_20s_linear_infinite] inline-block font-display tracking-widest text-lg">
          {todayMatches?.length ? todayMatches.map(m => (
            <span key={m.id} className="mx-8 text-white/80">
              <span className="text-primary">{m.homeTeam}</span> vs <span className="text-primary">{m.awayTeam}</span> 
              <span className="text-white/40 ml-4 text-sm font-sans">{new Date(m.kickoffUtc).toLocaleTimeString()}</span>
            </span>
          )) : <span className="mx-8 text-white/50">{t("home.no_matches")}</span>}
        </div>
      </div>

      <DonationBand />

      <div className="container mx-auto px-4 py-16 grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="font-display text-3xl mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-primary block rounded-sm"></span>
            {t("home.headlines")}
          </h2>
          <div className="grid gap-6">
            {news?.map(article => (
              <a href={article.url} target="_blank" rel="noreferrer" key={article.id} className="group bg-card border border-white/5 rounded-xl overflow-hidden flex flex-col sm:flex-row hover:border-primary/50 transition-colors">
                {article.imageUrl && (
                  <div className="sm:w-1/3 aspect-video sm:aspect-auto overflow-hidden">
                    <img src={article.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <div className="text-xs text-primary font-bold uppercase mb-2">{article.sport}</div>
                  <h3 className="font-display text-xl mb-2 group-hover:text-primary transition-colors">{article.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{article.summary}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-3xl mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-accent block rounded-sm"></span>
            {t("predictions.top_prophets")}
          </h2>
          <div className="bg-card border border-white/5 rounded-xl p-4 flex flex-col gap-3">
            {leaders?.map((l, i) => (
              <div key={l.userId} className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-white/5">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display text-xl ${i===0 ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {l.rank}
                </div>
                <div className="flex-1">
                  <div className="font-bold">{l.displayName}</div>
                  <div className="text-xs text-muted-foreground">{l.correctPredictions} {t("home.correct_predictions")}</div>
                </div>
                <div className="font-display text-xl text-primary">{l.totalPoints} pts</div>
              </div>
            ))}
            <Link href="/predictions" className="text-center text-sm text-muted-foreground hover:text-primary mt-2">
              {t("home.view_all_ranking")}
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
}