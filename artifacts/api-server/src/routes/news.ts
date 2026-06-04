import { Router } from "express";
import { db } from "@workspace/db";
import { newsSourcesTable } from "@workspace/db";
import { XMLParser } from "fast-xml-parser";

const router = Router();
const parser = new XMLParser({ ignoreAttributes: false });

// In-memory cache for news
const newsCache: Record<string, { articles: any[]; fetchedAt: number }> = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const MOCK_NEWS = [
  { id: "1", title: "FIFA 2026 : Le tirage au sort des groupes confirmé", summary: "La FIFA a officialisé les groupes pour la Coupe du Monde 2026. Découvrez les groupes A à L.", url: "https://fifa.com", imageUrl: null, sourceName: "FIFA.com", sourceLogoUrl: null, sport: "football", publishedAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "2", title: "Rugby : Les All Blacks en forme avant le championnat", summary: "La Nouvelle-Zélande affiche une préparation impressionnante pour la saison à venir.", url: "https://worldrugby.org", imageUrl: null, sourceName: "World Rugby", sourceLogoUrl: null, sport: "rugby", publishedAt: new Date(Date.now() - 7200000).toISOString() },
  { id: "3", title: "Basketball : La NBA annonce sa nouvelle saison", summary: "La saison NBA 2025-2026 commence avec de nouvelles règles et des transferts explosifs.", url: "https://nba.com", imageUrl: null, sourceName: "NBA.com", sourceLogoUrl: null, sport: "basketball", publishedAt: new Date(Date.now() - 10800000).toISOString() },
  { id: "4", title: "Athlétisme : Record du monde du 100m battu", summary: "Un nouvel athlète jamaïcain a établi un record historique lors des championnats mondiaux.", url: "https://worldathletics.org", imageUrl: null, sourceName: "World Athletics", sourceLogoUrl: null, sport: "athletics", publishedAt: new Date(Date.now() - 14400000).toISOString() },
  { id: "5", title: "Voile : La Vendée Globe ouvre ses inscriptions", summary: "La prochaine édition de la Vendée Globe attire déjà des navigateurs du monde entier.", url: "https://sailing.org", imageUrl: null, sourceName: "World Sailing", sourceLogoUrl: null, sport: "water", publishedAt: new Date(Date.now() - 18000000).toISOString() },
  { id: "6", title: "Parapente : Coupe du Monde FAI au Brésil", summary: "Les meilleurs parapentistes mondiaux s'affrontent au Brésil pour la Coupe du Monde FAI.", url: "https://fai.org", imageUrl: null, sourceName: "FAI", sourceLogoUrl: null, sport: "air", publishedAt: new Date(Date.now() - 21600000).toISOString() },
  { id: "7", title: "Cyclisme : Tour de France 2026 — Le parcours dévoilé", summary: "L'ASO a présenté le parcours complet du Tour de France 2026, avec des étapes mythiques.", url: "https://velo101.com", imageUrl: null, sourceName: "Vélo 101", sourceLogoUrl: null, sport: "cycling", publishedAt: new Date(Date.now() - 25200000).toISOString() },
  { id: "8", title: "Tennis : Roland Garros 2026 — Les favoris se préparent", summary: "Les meilleurs joueurs mondiaux s'entraînent intensément pour décrocher la victoire à Paris.", url: "https://rolandgarros.com", imageUrl: null, sourceName: "Roland Garros", sourceLogoUrl: null, sport: "tennis", publishedAt: new Date(Date.now() - 28800000).toISOString() },
  { id: "9", title: "Judo : Championnats du Monde — Médailles pour l'Afrique", summary: "Plusieurs pays africains décrochent des médailles lors des Championnats du Monde de Judo.", url: "https://ijf.org", imageUrl: null, sourceName: "IJF Judo", sourceLogoUrl: null, sport: "combat", publishedAt: new Date(Date.now() - 32400000).toISOString() },
  { id: "10", title: "Madagascar : Comité Olympique — Bilan positif", summary: "Le Comité Olympique Malagasy annonce une progression des performances aux Jeux Africains.", url: "https://cosafa.com", imageUrl: null, sourceName: "COSAFA", sourceLogoUrl: null, sport: "madagascar", publishedAt: new Date(Date.now() - 36000000).toISOString() },
  { id: "11", title: "Volley : La FIVB annonce les qualifications olympiques", summary: "Les équipes nationales connaissent désormais le calendrier des qualifications pour Paris.", url: "https://fivb.com", imageUrl: null, sourceName: "FIVB", sourceLogoUrl: null, sport: "volleyball", publishedAt: new Date(Date.now() - 39600000).toISOString() },
  { id: "12", title: "Canoë-Kayak : ICF World Cup — Résultats de la manche 1", summary: "Les résultats complets de la première manche de la Coupe du Monde ICF.", url: "https://canoeicf.com", imageUrl: null, sourceName: "ICF", sourceLogoUrl: null, sport: "river", publishedAt: new Date(Date.now() - 43200000).toISOString() },
];

router.get("/news", async (req, res) => {
  try {
    const { sport, limit = "20" } = req.query as Record<string, string>;
    let articles = MOCK_NEWS;
    if (sport && sport !== "all") {
      articles = articles.filter(a => a.sport === sport);
    }
    res.json(articles.slice(0, parseInt(limit)));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
});

router.get("/news/sources", async (_req, res) => {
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
