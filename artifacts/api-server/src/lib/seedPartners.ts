import { db, partnersTable } from "@workspace/db";
import { logger } from "./logger";

const SEED_PARTNERS = [
  {
    name: "UNICEF",
    category: "Protection de l'enfance",
    logoUrl: "/images/partners/unicef.png",
    website: "https://www.unicef.org",
    description:
      "Le Fonds des Nations Unies pour l'enfance œuvre pour la santé, la nutrition et la protection des enfants les plus vulnérables, notamment à Madagascar.",
    displayOrder: 1,
  },
  {
    name: "Médecins Sans Frontières",
    category: "Aide médicale d'urgence",
    logoUrl: "/images/partners/msf.png",
    website: "https://www.msf.fr",
    description:
      "Organisation médicale humanitaire internationale qui apporte des soins aux populations en détresse, en particulier aux enfants malades.",
    displayOrder: 2,
  },
  {
    name: "Organisation Mondiale de la Santé",
    category: "Santé mondiale",
    logoUrl: "/images/partners/who.png",
    website: "https://www.who.int",
    description:
      "L'OMS coordonne l'action sanitaire mondiale et soutient le renforcement des systèmes de santé, dont ceux de Madagascar.",
    displayOrder: 3,
  },
  {
    name: "Croix-Rouge & Croissant-Rouge",
    category: "Aide humanitaire",
    logoUrl: "/images/partners/redcross.jpg",
    website: "https://www.ifrc.org",
    description:
      "Le plus grand réseau humanitaire au monde, présent à Madagascar pour faciliter l'accès aux soins et l'aide d'urgence.",
    displayOrder: 4,
  },
  {
    name: "UNESCO",
    category: "Éducation & culture",
    logoUrl: "/images/partners/unesco.png",
    website: "https://www.unesco.org",
    description:
      "L'Organisation des Nations Unies pour l'éducation, la science et la culture soutient l'accès des enfants à l'éducation et au sport.",
    displayOrder: 5,
  },
  {
    name: "SOS Villages d'Enfants",
    category: "Aide à l'enfance",
    logoUrl: "/images/partners/sos.webp",
    website: "https://www.sos-childrensvillages.org",
    description:
      "SOS Villages d'Enfants offre un foyer et un accompagnement durable aux enfants privés de soutien familial, y compris à Madagascar.",
    displayOrder: 6,
  },
  {
    name: "CHU d'Antananarivo",
    category: "Hôpital partenaire",
    logoUrl: null,
    website: null,
    description:
      "Le Centre Hospitalier Universitaire d'Antananarivo accueille et soigne les enfants malades pris en charge dans le cadre de notre action.",
    displayOrder: 7,
  },
  {
    name: "Akamasoa — Père Pedro",
    category: "Association à Madagascar",
    logoUrl: null,
    website: "https://www.perepedro.com",
    description:
      "L'association humanitaire fondée par le Père Pedro accompagne les familles et les enfants démunis de la région d'Antananarivo.",
    displayOrder: 8,
  },
];

export async function seedPartners(): Promise<void> {
  try {
    const existing = await db
      .select({ id: partnersTable.id })
      .from(partnersTable)
      .limit(1);
    if (existing.length > 0) return;
    await db.insert(partnersTable).values(SEED_PARTNERS);
    logger.info({ count: SEED_PARTNERS.length }, "Seeded example partners");
  } catch (e) {
    logger.error({ err: e }, "Failed to seed partners");
  }
}
