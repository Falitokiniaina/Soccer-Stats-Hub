/**
 * Maps FIFA team names to ISO 3166-1 alpha-2 country codes for flag images.
 * Uses https://flagcdn.com/w{size}/{code}.png
 */
const TEAM_TO_CODE: Record<string, string> = {
  // Americas
  "Argentina": "ar",
  "Brazil": "br",
  "Uruguay": "uy",
  "Colombia": "co",
  "Chile": "cl",
  "Peru": "pe",
  "Ecuador": "ec",
  "Bolivia": "bo",
  "Paraguay": "py",
  "Venezuela": "ve",
  "USA": "us",
  "United States": "us",
  "Canada": "ca",
  "Mexico": "mx",
  "Costa Rica": "cr",
  "Panama": "pa",
  "Honduras": "hn",
  "Guatemala": "gt",
  "El Salvador": "sv",
  "Jamaica": "jm",
  "Haiti": "ht",
  "Trinidad and Tobago": "tt",
  "Cuba": "cu",

  // Europe
  "France": "fr",
  "Germany": "de",
  "Spain": "es",
  "Portugal": "pt",
  "Italy": "it",
  "England": "gb-eng",
  "Netherlands": "nl",
  "Belgium": "be",
  "Croatia": "hr",
  "Switzerland": "ch",
  "Poland": "pl",
  "Austria": "at",
  "Denmark": "dk",
  "Sweden": "se",
  "Norway": "no",
  "Serbia": "rs",
  "Ukraine": "ua",
  "Turkey": "tr",
  "Greece": "gr",
  "Czech Republic": "cz",
  "Czechia": "cz",
  "Türkiye": "tr",
  "Curaçao": "cw",
  "Slovakia": "sk",
  "Hungary": "hu",
  "Romania": "ro",
  "Bulgaria": "bg",
  "Slovenia": "si",
  "Albania": "al",
  "North Macedonia": "mk",
  "Bosnia": "ba",
  "Bosnia and Herzegovina": "ba",
  "Montenegro": "me",
  "Scotland": "gb-sct",
  "Wales": "gb-wls",
  "Finland": "fi",
  "Iceland": "is",
  "Ireland": "ie",
  "Russia": "ru",
  "Georgia": "ge",

  // Africa
  "Morocco": "ma",
  "Senegal": "sn",
  "Nigeria": "ng",
  "Ghana": "gh",
  "Cameroon": "cm",
  "Egypt": "eg",
  "Algeria": "dz",
  "Tunisia": "tn",
  "Mali": "ml",
  "Ivory Coast": "ci",
  "Côte d'Ivoire": "ci",
  "South Africa": "za",
  "DR Congo": "cd",
  "Congo DR": "cd",
  "Cabo Verde": "cv",
  "Angola": "ao",
  "Kenya": "ke",
  "Tanzania": "tz",
  "Ethiopia": "et",
  "Uganda": "ug",
  "Zambia": "zm",
  "Zimbabwe": "zw",
  "Madagascar": "mg",
  "Mozambique": "mz",
  "Liberia": "lr",
  "Guinea": "gn",
  "Rwanda": "rw",
  "Benin": "bj",
  "Cape Verde": "cv",
  "Gabon": "ga",
  "Comoros": "km",
  "Mauritania": "mr",
  "Sudan": "sd",

  // Asia & Middle East
  "Japan": "jp",
  "South Korea": "kr",
  "Korea Republic": "kr",
  "Australia": "au",
  "Saudi Arabia": "sa",
  "Iran": "ir",
  "IR Iran": "ir",
  "Qatar": "qa",
  "UAE": "ae",
  "Iraq": "iq",
  "Jordan": "jo",
  "Lebanon": "lb",
  "Bahrain": "bh",
  "Kuwait": "kw",
  "Oman": "om",
  "China": "cn",
  "India": "in",
  "Thailand": "th",
  "Vietnam": "vn",
  "Indonesia": "id",
  "Malaysia": "my",
  "Philippines": "ph",
  "Uzbekistan": "uz",
  "Kazakhstan": "kz",
  "Tajikistan": "tj",
  "Palestine": "ps",
  "New Zealand": "nz",
  "Fiji": "fj",
  "Papua New Guinea": "pg",
  "Solomon Islands": "sb",

  // Caribbean / Others
  "Trinidad": "tt",
};

export function getCountryCode(teamName: string): string | null {
  if (!teamName) return null;
  const direct = TEAM_TO_CODE[teamName];
  if (direct) return direct;
  // Fuzzy: try starts-with match
  const lower = teamName.toLowerCase();
  for (const [key, code] of Object.entries(TEAM_TO_CODE)) {
    if (lower.startsWith(key.toLowerCase()) || key.toLowerCase().startsWith(lower)) {
      return code;
    }
  }
  return null;
}

/** Returns a flagcdn.com image URL for the given team name */
export function getFlagImageUrl(teamName: string, size: 40 | 80 | 160 = 40): string | null {
  const code = getCountryCode(teamName);
  if (!code) return null;
  return `https://flagcdn.com/w${size}/${code}.png`;
}
