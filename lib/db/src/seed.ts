import { db } from "./index";
import {
  matchesTable, newsSourcesTable, associationsTable,
  eventsTable, sponsorshipsTable, blogArticlesTable, donationConfigTable
} from "./schema";
import { fetchWorldCup2026Matches } from "./schedule";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // ── Clear existing data ───────────────────────────────────────────────────
  await db.execute(sql`TRUNCATE matches, news_sources, associations, sport_events, sponsorships, blog_articles, donation_config RESTART IDENTITY CASCADE`);

  // ── FIFA 2026 Matches — real schedule + results ───────────────────────────
  // Pulled live from the public fixturedownload.com feed (104 matches: 72 group
  // stage + 32 knockout), including venues, the post-draw groups, and scores as
  // matches are played.
  const matchRows = await fetchWorldCup2026Matches();
  await db.insert(matchesTable).values(matchRows);
  console.log(`✅ Inserted ${matchRows.length} real WC2026 matches`);

  // ── News Sources ─────────────────────────────────────────────────────────
  await db.insert(newsSourcesTable).values([
    { name: "L'Équipe", sport: "football", url: "https://www.lequipe.fr", rssUrl: "https://www.lequipe.fr/rss/actu_rss.xml", logoUrl: null },
    { name: "FIFA.com", sport: "football", url: "https://www.fifa.com", rssUrl: null, logoUrl: null },
    { name: "World Rugby", sport: "rugby", url: "https://www.world.rugby", rssUrl: null, logoUrl: null },
    { name: "NBA.com", sport: "basketball", url: "https://www.nba.com", rssUrl: null, logoUrl: null },
    { name: "World Athletics", sport: "athletics", url: "https://www.worldathletics.org", rssUrl: null, logoUrl: null },
    { name: "World Sailing", sport: "water", url: "https://www.sailing.org", rssUrl: null, logoUrl: null },
    { name: "FAI (Air Sports)", sport: "air", url: "https://www.fai.org", rssUrl: null, logoUrl: null },
    { name: "Vélo 101", sport: "cycling", url: "https://www.velo101.com", rssUrl: null, logoUrl: null },
    { name: "Roland Garros", sport: "tennis", url: "https://www.rolandgarros.com", rssUrl: null, logoUrl: null },
    { name: "IJF Judo", sport: "combat", url: "https://www.ijf.org", rssUrl: null, logoUrl: null },
    { name: "FIVB", sport: "volleyball", url: "https://www.fivb.com", rssUrl: null, logoUrl: null },
    { name: "ICF Canoe", sport: "river", url: "https://www.canoeicf.com", rssUrl: null, logoUrl: null },
    { name: "COSAFA", sport: "madagascar", url: "https://www.cosafa.com", rssUrl: null, logoUrl: null },
  ]);
  console.log("✅ Inserted news sources");

  // ── Associations ──────────────────────────────────────────────────────────
  await db.insert(associationsTable).values([
    { name: "Fédération Malgache de Football", sport: "football", region: "Afrique", country: "Madagascar", description: "Organe dirigeant du football à Madagascar, affilié à la FIFA et à la CAF.", contactEmail: "contact@fmf.mg", website: "https://fmf.mg", memberCount: 25000, status: "approved" },
    { name: "Comité Olympique Malagasy", sport: "multisport", region: "Afrique", country: "Madagascar", description: "Le COM coordonne la participation des athlètes malgaches aux Jeux Olympiques.", contactEmail: "com@olympic.mg", website: null, memberCount: 500, status: "approved" },
    { name: "Association Sportive de Marseille", sport: "football", region: "Europe", country: "France", description: "Club historique de football basé à Marseille, champion de France et d'Europe.", contactEmail: "contact@om.fr", website: "https://www.om.fr", memberCount: 800, status: "approved" },
    { name: "Ligue Nationale de Rugby", sport: "rugby", region: "Europe", country: "France", description: "Organise les compétitions professionnelles de rugby à XV en France.", contactEmail: "contact@lnr.fr", website: "https://www.lnr.fr", memberCount: 300000, status: "approved" },
    { name: "Surf Club de Toamasina", sport: "water", region: "Afrique", country: "Madagascar", description: "Club de surf côtier malgache sur l'Océan Indien, ouvert à tous les niveaux.", contactEmail: "surf@toamasina.mg", website: null, memberCount: 120, status: "approved" },
    { name: "Club d'Escalade de Lyon", sport: "climbing", region: "Europe", country: "France", description: "Club d'escalade indoor et outdoor basé à Lyon, toutes disciplines.", contactEmail: "escalade@lyon.fr", website: null, memberCount: 450, status: "approved" },
    { name: "Association Kayak Rivière Ikopa", sport: "river", region: "Afrique", country: "Madagascar", description: "Pratique du kayak et canoe-kayak sur la rivière Ikopa à Antananarivo.", contactEmail: "kayak@ikopa.mg", website: null, memberCount: 80, status: "approved" },
    { name: "Club Parapente Réunion", sport: "air", region: "Afrique", country: "France (DOM)", description: "Club de parapente basé à La Réunion, vols en thermique et cross.", contactEmail: "parapente@reunion.fr", website: null, memberCount: 200, status: "approved" },
  ]);
  console.log("✅ Inserted associations");

  // ── Events ────────────────────────────────────────────────────────────────
  await db.insert(eventsTable).values([
    { title: "FIFA World Cup 2026 — Inauguration", description: "Cérémonie d'ouverture officielle de la Coupe du Monde FIFA 2026 au MetLife Stadium.", sport: "football", surface: "land", location: "MetLife Stadium", country: "USA", startDate: new Date("2026-06-11T19:00:00Z"), endDate: new Date("2026-06-11T22:00:00Z"), organizerName: "FIFA", contactEmail: "events@fifa.com", website: "https://fifa.com", isPinned: true, status: "approved" },
    { title: "Championnat de France de Rugby — Finale", description: "Finale du Top 14 au Stade de France. Les deux meilleures équipes de France s'affrontent.", sport: "rugby", surface: "land", location: "Stade de France", country: "France", startDate: new Date("2026-06-27T20:45:00Z"), endDate: null, organizerName: "LNR", contactEmail: "contact@lnr.fr", website: "https://www.lnr.fr", isPinned: true, status: "approved" },
    { title: "Tournoi de Surf — Côte Est de Madagascar", description: "Compétition de surf ouverte à tous niveaux sur les plages de Toamasina.", sport: "water", surface: "water", location: "Toamasina Beach", country: "Madagascar", startDate: new Date("2026-07-10T08:00:00Z"), endDate: new Date("2026-07-12T18:00:00Z"), organizerName: "Surf Club Toamasina", contactEmail: "surf@toamasina.mg", website: null, isPinned: false, status: "approved" },
    { title: "Coupe du Monde de Parapente FAI", description: "Étape de la Coupe du Monde FAI de parapente en montagne dans les Alpes françaises.", sport: "air", surface: "air", location: "Chamonix", country: "France", startDate: new Date("2026-07-20T06:00:00Z"), endDate: new Date("2026-07-25T18:00:00Z"), organizerName: "FAI / FFVL", contactEmail: "para@ffvl.fr", website: "https://fai.org", isPinned: false, status: "approved" },
    { title: "Rallye Kayak Rivière Ikopa", description: "Descente en kayak de la rivière Ikopa, 3 niveaux : débutant, intermédiaire, expert.", sport: "river", surface: "river", location: "Antananarivo", country: "Madagascar", startDate: new Date("2026-08-01T07:00:00Z"), endDate: new Date("2026-08-01T17:00:00Z"), organizerName: "Association Kayak Ikopa", contactEmail: "kayak@ikopa.mg", website: null, isPinned: false, status: "approved" },
    { title: "Tournoi International de Basketball 3x3", description: "Compétition internationale de basketball 3x3 en plein air à Antananarivo.", sport: "basketball", surface: "land", location: "Antananarivo", country: "Madagascar", startDate: new Date("2026-07-04T09:00:00Z"), endDate: new Date("2026-07-06T20:00:00Z"), organizerName: "FIBA Afrique", contactEmail: "info@fiba.basketball", website: "https://fiba.basketball", isPinned: false, status: "approved" },
  ]);
  console.log("✅ Inserted events");

  // ── Sponsorships ──────────────────────────────────────────────────────────
  await db.insert(sponsorshipsTable).values([
    { eventOrAssociation: "FIFA World Cup 2026 — Communauté Fans Madagascar", sport: "football", audienceSize: 50000, packageDetails: "Sponsoring du village des supporters malgaches au USA. Logo sur les banderoles, mentions dans toutes les communications, stand de promotion.", contactEmail: "partenariats@sportpourtous.mg", website: "https://sportpourtous.mg", status: "open" },
    { eventOrAssociation: "Tournoi de Surf Côte Est Madagascar", sport: "water", audienceSize: 5000, packageDetails: "Pack Platine : logo sur combinaisons, podium brandé, 30s spot vidéo diffusé sur réseaux sociaux de l'association.", contactEmail: "surf@toamasina.mg", website: null, status: "open" },
    { eventOrAssociation: "Rallye Kayak Rivière Ikopa", sport: "river", audienceSize: 2000, packageDetails: "Sponsoring de l'équipement de sécurité. Logo sur kayaks et palettes. Mentions radio locale et réseaux sociaux.", contactEmail: "kayak@ikopa.mg", website: null, status: "open" },
    { eventOrAssociation: "Club Parapente Réunion — Saison 2026", sport: "air", audienceSize: 8000, packageDetails: "Sponsoring voile principale. Mentions Instagram (15k abonnés), sticker logo sur toutes les sellettes.", contactEmail: "parapente@reunion.fr", website: null, status: "open" },
  ]);
  console.log("✅ Inserted sponsorships");

  // ── Blog Articles ─────────────────────────────────────────────────────────
  await db.insert(blogArticlesTable).values([
    {
      title: "FIFA 2026 : Tout ce que vous devez savoir sur la Coupe du Monde",
      slug: "guide-complet-fifa-2026",
      excerpt: "La Coupe du Monde FIFA 2026 s'annonce comme la plus grande jamais organisée. Découvrez le format, les stades, les équipes qualifiées et le calendrier complet.",
      content: `## Un tournoi inédit dans l'histoire du football\n\nLa Coupe du Monde FIFA 2026 est historique à plus d'un titre. Pour la première fois, l'épreuve se déroulera dans trois pays hôtes simultanément : les États-Unis, le Canada et le Mexique. Elle accueillera 48 équipes nationales réparties en 12 groupes de 4.\n\n### Format inédit\n\n- **48 équipes** (contre 32 en 2022)\n- **12 groupes** de 4 équipes\n- **104 matches** au total\n- **16 stades** dans 3 pays\n- **80 000 spectateurs** en finale au MetLife Stadium\n\n### Les stades\n\nLe MetLife Stadium de New York accueillera la finale le 19 juillet 2026. Parmi les stades mythiques : l'Estadio Azteca (Mexico), SoFi Stadium (Los Angeles), et AT&T Stadium (Dallas).\n\n### Les favoris\n\nL'Argentine, championne en titre, abordera le tournoi avec Messi pour ce qui sera certainement sa dernière Coupe du Monde. La France, le Brésil, l'Angleterre et l'Allemagne seront également au rendez-vous.`,
      sport: "football",
      imageUrl: null,
      authorName: "Rédaction Sport Pour Tous",
      tags: ["FIFA 2026", "Coupe du Monde", "football"],
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Sport et solidarité : quand les terrains deviennent des salles de classe",
      slug: "sport-solidarite-madagascar",
      excerpt: "À Madagascar, des associations utilisent le sport comme vecteur d'éducation et de santé pour les enfants défavorisés.",
      content: `## Le sport, bien plus qu'un jeu\n\nÀ Antananarivo, des centaines d'enfants font face à des défis immenses : pauvreté, accès difficile aux soins, manque d'infrastructures éducatives. Mais des associations locales utilisent le sport pour changer leur quotidien.\n\n### Des terrains de football en terre battue comme salles de classe\n\nLe projet "Sport = Éducation" réunit chaque week-end plus de 200 enfants dans les quartiers périphériques de la capitale malgache.\n\n### L'impact sur la santé\n\nLe sport régulier améliore significativement la santé physique et mentale des enfants. Dans un contexte où l'accès aux soins médicaux reste difficile, l'activité physique constitue un premier rempart contre de nombreuses maladies.\n\n### Comment aider\n\nVotre don sur Sport Pour Tous permet de financer les équipements sportifs, les frais médicaux et les activités éducatives de ces enfants. Chaque euro compte.`,
      sport: "madagascar",
      imageUrl: null,
      authorName: "Marie Andriamahefa",
      tags: ["Madagascar", "solidarité", "sport social"],
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Rugby : Le Top 14 2026 promet d'être exceptionnel",
      slug: "top14-2026-preview",
      excerpt: "La saison 2025-2026 du Top 14 bat son plein. Retour sur les forces en présence, les surprises et les prétendants au titre.",
      content: `## Une saison de tous les records\n\nLe championnat de France de rugby à XV 2025-2026 s'annonce comme l'un des plus disputés de l'histoire. Toulouse, toujours dominant, est challengé par La Rochelle, Bordeaux-Bègles et le surprenant Clermont-Ferrand.\n\n### Les favoris\n\nToulouse reste la référence avec son rugby total et ses internationaux de classe mondiale. La Rochelle, finaliste des deux dernières éditions, a renforcé son pack.\n\n### La révélation de la saison\n\nPau surprend tout le monde avec un jeu offensif brillant et de nombreux jeunes talents issus du centre de formation.\n\n### Le programme des finales\n\nLa grande finale aura lieu le 27 juin 2026 au Stade de France, devant 80 000 spectateurs.`,
      sport: "rugby",
      imageUrl: null,
      authorName: "Jean-Baptiste Dupont",
      tags: ["rugby", "Top 14", "France"],
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Guide des sports nautiques à Madagascar : les meilleurs spots",
      slug: "sports-nautiques-madagascar-guide",
      excerpt: "Madagascar, entourée par l'Océan Indien, offre des conditions exceptionnelles pour les sports nautiques.",
      content: `## Une île bénie des dieux pour les sportifs nautiques\n\nAvec plus de 5 000 km de côtes et des rivières sauvages à l'intérieur des terres, Madagascar est un paradis pour les sports nautiques encore largement méconnu.\n\n### Surf — Les meilleurs spots\n\n- **Toamasina (Tamatave)** : Des vagues régulières sur la côte est, idéales pour les débutants et intermédiaires\n- **Antongil Bay** : Des spots plus engagés pour les surfeurs expérimentés\n- **Ifaty** : Côte sud-ouest, conditions parfaites d'octobre à mars\n\n### Kayak de rivière — Ikopa et Tsiribihina\n\nLa rivière Tsiribihina offre des descentes multi-jours à travers des gorges spectaculaires.\n\n### Plongée — Archipel de Nosy Be\n\nLes eaux cristallines de Nosy Be accueillent requins baleines, dugongs et tortues marines. La visibilité peut dépasser 30 mètres.`,
      sport: "water",
      imageUrl: null,
      authorName: "Thomas Randrianasolo",
      tags: ["Madagascar", "surf", "nautique", "kayak"],
      publishedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    },
  ]);
  console.log("✅ Inserted blog articles");

  // ── Donation Config ───────────────────────────────────────────────────────
  await db.insert(donationConfigTable).values({
    totalCollectedEuros: 3247.5,
    campaignTitle: "Aidons les enfants malades à Madagascar",
    campaignDescription: "Des centaines d'enfants sont hospitalisés chaque année à Madagascar sans ressources suffisantes pour leur traitement. Votre don, même modeste, finance des soins médicaux, des médicaments et un soutien psychologique pour ces enfants et leurs familles. Chaque euro compte, chaque geste de solidarité sauve des vies.",
    testimonials: [
      "Grâce aux dons reçus, nous avons pu payer les médicaments de 23 enfants ce mois-ci. — Sœur Marie, CHU Antananarivo",
      "Mon fils était hospitalisé depuis 3 semaines. Sans votre aide, je n'aurais pas pu payer les soins. Merci du fond du cœur. — Maman Volana",
      "L'association a financé deux opérations chirurgicales urgentes grâce aux contributions de la diaspora. — Dr Rakoto, chirurgien pédiatrique",
      "Ces enfants ont retrouvé le sourire. Le sport et la solidarité peuvent vraiment changer des vies. — Équipe bénévole Sport Pour Tous",
    ],
    weroPhone: process.env["WERO_PHONE"] || "+33753334545",
  });
  console.log("✅ Inserted donation config");

  console.log("🎉 Seeding complete!");
}

seed().catch((e) => { console.error("Seed error:", e); process.exit(1); });
