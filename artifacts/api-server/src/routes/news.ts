import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { newsSourcesTable } from "@workspace/db";
import { XMLParser } from "fast-xml-parser";

const router = Router();
const parser = new XMLParser({ ignoreAttributes: false, ignoreDeclaration: true });

interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl: string | null;
  sourceName: string;
  sourceLogoUrl: string | null;
  sport: string;
  publishedAt: string;
}

const newsCache: Record<string, { articles: Article[]; fetchedAt: number }> = {};
const CACHE_TTL = 5 * 60 * 1000;

const FALLBACK_NEWS: Article[] = [
  { id: "f1", title: "FIFA 2026 : Les 48 équipes qualifiées et les 12 groupes confirmés", summary: "La FIFA a officialisé les groupes pour la Coupe du Monde 2026. Format inédit avec 48 équipes réparties en 12 groupes de 4 en Amérique du Nord.", url: "https://fifa.com", imageUrl: null, sourceName: "FIFA.com", sourceLogoUrl: null, sport: "football", publishedAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "f2", title: "Les Bleus se préparent : Mbappé et Giroud en grande forme", summary: "L'équipe de France de football affiche une belle cohésion avant le mondial. La sélection de Deschamps affûte ses armes.", url: "https://lequipe.fr", imageUrl: null, sourceName: "L'Équipe", sourceLogoUrl: null, sport: "football", publishedAt: new Date(Date.now() - 7200000).toISOString() },
  { id: "f3", title: "Rugby : Les All Blacks en forme avant le Championnat du Monde", summary: "La Nouvelle-Zélande affiche une préparation impressionnante pour la saison à venir.", url: "https://worldrugby.org", imageUrl: null, sourceName: "World Rugby", sourceLogoUrl: null, sport: "rugby", publishedAt: new Date(Date.now() - 10800000).toISOString() },
  { id: "f4", title: "Basketball : La NBA annonce sa nouvelle saison 2025-2026", summary: "La saison NBA 2025-2026 commence avec de nouvelles règles et des transferts explosifs.", url: "https://nba.com", imageUrl: null, sourceName: "NBA.com", sourceLogoUrl: null, sport: "basketball", publishedAt: new Date(Date.now() - 14400000).toISOString() },
  { id: "f5", title: "Athlétisme : Record du monde du 100m battu aux Championnats du Monde", summary: "Un nouvel athlète jamaïcain a établi un record historique lors des championnats mondiaux.", url: "https://worldathletics.org", imageUrl: null, sourceName: "World Athletics", sourceLogoUrl: null, sport: "athletics", publishedAt: new Date(Date.now() - 18000000).toISOString() },
  { id: "f6", title: "Surf à Madagascar : La côte Est en vedette internationale", summary: "Les spots de surf de la côte est de Madagascar attirent de plus en plus de surfeurs internationaux.", url: "https://cosafa.com", imageUrl: null, sourceName: "COSAFA", sourceLogoUrl: null, sport: "madagascar", publishedAt: new Date(Date.now() - 21600000).toISOString() },
  { id: "f7", title: "Voile : La Vendée Globe 2026 ouvre ses inscriptions", summary: "La prochaine édition de la Vendée Globe attire déjà des navigateurs du monde entier.", url: "https://sailing.org", imageUrl: null, sourceName: "World Sailing", sourceLogoUrl: null, sport: "water", publishedAt: new Date(Date.now() - 25200000).toISOString() },
  { id: "f8", title: "Parapente : Coupe du Monde FAI — étape dans les Alpes françaises", summary: "Les meilleurs parapentistes mondiaux s'affrontent en France pour la Coupe du Monde FAI.", url: "https://fai.org", imageUrl: null, sourceName: "FAI (Air Sports)", sourceLogoUrl: null, sport: "air", publishedAt: new Date(Date.now() - 28800000).toISOString() },
  { id: "f9", title: "Cyclisme : Tour de France 2026 — Le parcours officiel dévoilé", summary: "L'ASO a présenté le parcours complet du Tour de France 2026 avec des étapes mythiques en haute montagne.", url: "https://velo101.com", imageUrl: null, sourceName: "Vélo 101", sourceLogoUrl: null, sport: "cycling", publishedAt: new Date(Date.now() - 32400000).toISOString() },
  { id: "f10", title: "Tennis : Roland Garros 2026 — Les favoris se préparent sur terre battue", summary: "Les meilleurs joueurs mondiaux s'entraînent intensément pour décrocher la victoire à Paris.", url: "https://rolandgarros.com", imageUrl: null, sourceName: "Roland Garros", sourceLogoUrl: null, sport: "tennis", publishedAt: new Date(Date.now() - 36000000).toISOString() },
  { id: "f11", title: "Judo : Championnats du Monde — Médailles pour l'Afrique subsaharienne", summary: "Plusieurs pays africains décrochent des médailles lors des Championnats du Monde de Judo 2026.", url: "https://ijf.org", imageUrl: null, sourceName: "IJF Judo", sourceLogoUrl: null, sport: "combat", publishedAt: new Date(Date.now() - 39600000).toISOString() },
  { id: "f12", title: "Volley : La FIVB annonce le calendrier des qualifications olympiques", summary: "Les équipes nationales connaissent désormais le calendrier complet des qualifications pour les JO.", url: "https://fivb.com", imageUrl: null, sourceName: "FIVB", sourceLogoUrl: null, sport: "volleyball", publishedAt: new Date(Date.now() - 43200000).toISOString() },
  { id: "f13", title: "Canoë-Kayak : ICF World Cup — Résultats de la première manche", summary: "Les résultats complets de la première manche de la Coupe du Monde ICF sur eaux vives.", url: "https://canoeicf.com", imageUrl: null, sourceName: "ICF Canoe", sourceLogoUrl: null, sport: "river", publishedAt: new Date(Date.now() - 46800000).toISOString() },
  { id: "f14", title: "Madagascar : Comité Olympique Malagasy — Bilan positif aux Jeux Africains", summary: "Le COM annonce une progression des performances des athlètes malgaches et prépare les Jeux Olympiques.", url: "https://cosafa.com", imageUrl: null, sourceName: "COSAFA", sourceLogoUrl: null, sport: "madagascar", publishedAt: new Date(Date.now() - 50400000).toISOString() },
];

async function fetchRssFeed(source: { id: number; name: string; sport: string; rssUrl: string | null }): Promise<Article[]> {
  if (!source.rssUrl) return [];

  const cacheKey = source.rssUrl;
  const cached = newsCache[cacheKey];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
    return cached.articles;
  }

  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(source.rssUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "SportPourTous/1.0 RSS Reader" },
    });
    clearTimeout(tid);

    if (!response.ok) return [];
    const xml = await response.text();
    const parsed = parser.parse(xml);
    const channel = parsed?.rss?.channel || parsed?.feed;
    const rawItems: unknown = channel?.item || channel?.entry || [];
    const itemArray: any[] = Array.isArray(rawItems) ? rawItems : [rawItems];

    const articles: Article[] = itemArray.slice(0, 10).map((item: any) => {
      const rawLink = String(item.link || item.id || "").trim();
      const rawGuid = String(item.guid?.["#text"] ?? item.guid ?? item.id ?? "").trim();
      const stableKey = rawGuid || rawLink;
      const stableId = stableKey
        ? `${source.id}-${stableKey.slice(-48).replace(/[^a-zA-Z0-9_-]/g, "_")}`
        : `${source.id}-${Buffer.from(String(item.title ?? "")).toString("base64").slice(0, 24)}`;
      return {
        id: stableId,
        title: String(item.title || "").replace(/<[^>]+>/g, "").trim(),
        summary: String(item.description || item.summary || item.content || "").replace(/<[^>]+>/g, "").slice(0, 300),
        url: String(item.link || item.id || "#").trim(),
        imageUrl: item.enclosure?.["@_url"] ?? item["media:content"]?.["@_url"] ?? null,
        sourceName: source.name,
        sourceLogoUrl: null,
        sport: source.sport,
        publishedAt: item.pubDate || item.published || item.updated || new Date().toISOString(),
      };
    }).filter(a => a.title && a.url !== "#");

    newsCache[cacheKey] = { articles, fetchedAt: Date.now() };
    return articles;
  } catch {
    return [];
  }
}

router.get("/news", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, limit = "20" } = req.query as Record<string, string>;
    const maxLimit = Math.min(parseInt(limit) || 20, 100);

    const sources = await db.select().from(newsSourcesTable);
    const rssSources = sources.filter(s => s.rssUrl != null);

    const rssResults = await Promise.allSettled(rssSources.map(s => fetchRssFeed(s as any)));
    const rssArticles = rssResults.flatMap(r => r.status === "fulfilled" ? r.value : []);

    const sportsWithRss = new Set(rssArticles.map(a => a.sport));
    const supplemental = FALLBACK_NEWS.filter(f => !sportsWithRss.has(f.sport));
    const allArticles = [...rssArticles, ...supplemental];

    const sportKey = sport && sport !== "all" ? sport.toLowerCase() : null;
    const filtered = sportKey
      ? allArticles.filter(a => a.sport?.toLowerCase() === sportKey)
      : allArticles;

    filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    res.json(filtered.slice(0, maxLimit));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
});

router.post("/news/refresh", (_req: Request, res: Response): void => {
  const count = Object.keys(newsCache).length;
  for (const key of Object.keys(newsCache)) {
    delete newsCache[key];
  }
  res.json({ ok: true, cleared: count });
});

router.get("/news/sources", async (_req: Request, res: Response): Promise<void> => {
  try {
    const sources = await db.select().from(newsSourcesTable);
    res.json(sources.map(s => ({
      id: s.id,
      name: s.name,
      sport: s.sport,
      url: s.url,
      logoUrl: s.logoUrl,
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch news sources" });
  }
});

export default router;
