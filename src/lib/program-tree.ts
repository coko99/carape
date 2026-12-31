export const PROGRAM_SLUGS = [
  "zenski-pamucni-program",
  "muski-program",
  "deciji-program",
  "program-za-bebe",
  "sportski-program",
  "medicinski-program",
  "lovacki-program",
  "folklorni-program",
] as const;

export type ProgramSlug = (typeof PROGRAM_SLUGS)[number];

export const PROGRAM_AUDIENCE: Record<string, string> = {
  "muski-program": "men",
  "zenski-pamucni-program": "women",
  "deciji-program": "children",
  "program-za-bebe": "baby",
  "sportski-program": "sport",
  "medicinski-program": "medical",
  "lovacki-program": "hunting",
  "folklorni-program": "folk",
};

export const AUDIENCE_PROGRAM: Record<string, string> = Object.fromEntries(
  Object.entries(PROGRAM_AUDIENCE).map(([slug, audience]) => [audience, slug]),
);

export const MERCHANDISING_ROOTS = new Set(["najtrazeniji-proizvodi"]);

export const ROOT_CATEGORY_SLUGS = new Set<string>([...PROGRAM_SLUGS, ...MERCHANDISING_ROOTS]);

export const PROGRAM_LABELS: Record<string, { sr: string; en: string }> = {
  "zenski-pamucni-program": { sr: "Ženski pamučni program", en: "Women's cotton range" },
  "muski-program": { sr: "Muški program", en: "Men's range" },
  "deciji-program": { sr: "Dečiji program", en: "Children's range" },
  "program-za-bebe": { sr: "Program za bebe", en: "Baby range" },
  "sportski-program": { sr: "Sportski program", en: "Sport range" },
  "medicinski-program": { sr: "Medicinski program", en: "Medical range" },
  "lovacki-program": { sr: "Lovački program", en: "Hunting range" },
  "folklorni-program": { sr: "Folklorni program", en: "Folk range" },
};

export const CATEGORY_LABELS: Record<string, { sr: string; en: string }> = {
  ...PROGRAM_LABELS,
  "najtrazeniji-proizvodi": { sr: "Najtraženiji proizvodi", en: "Most requested" },
  sokna: { sr: "Sokne", en: "Socks" },
  nazuvice: { sr: "Nazuvice", en: "Ankle socks" },
  dokolenica: { sr: "Dokolenice", en: "Knee-highs" },
  nadkolenica: { sr: "Natkolenice", en: "Over-the-knee socks" },
  "klasicna-carapa": { sr: "Klasične čarape", en: "Classic socks" },
  "nazuvica-muski-program": { sr: "Nazuvice", en: "Ankle socks" },
  "dokolenica-muski-program": { sr: "Dokolenice", en: "Knee-highs" },
  "termo-neklizajuce": { sr: "Termo neklizajuće", en: "Thermal anti-slip" },
  nazuvica: { sr: "Nazuvice", en: "Ankle socks" },
  "sokna-deciji-program": { sr: "Sokne", en: "Socks" },
  "dokolenica-deciji-program": { sr: "Dokolenice", en: "Knee-highs" },
  "termo-neklizajuca": { sr: "Termo neklizajuće", en: "Thermal anti-slip" },
  sokne: { sr: "Sokne", en: "Socks" },
  "dokolenica-program-za-bebe": { sr: "Dokolenice", en: "Knee-highs" },
  "hulahop-program-za-bebe": { sr: "Hulahop", en: "Tights" },
  "m-sport-polutermo-duza": { sr: "Sportske sa polutermo stopalom", en: "Sport socks with mid-thermal sole" },
  "m-sport-punija": { sr: "Skijaške termo", en: "Ski thermal socks" },
  "sport-kids": { sr: "Dečije sportske", en: "Kids' sport socks" },
  "klasicna-sportska": { sr: "Klasične sportske", en: "Classic sport socks" },
  stucna: { sr: "Štucne", en: "Shin socks" },
  "odbojkaska-dokolenica": { sr: "Odbojkaške dokolenice", en: "Volleyball knee-highs" },
  "biciklisticka-carapa": { sr: "Biciklističke čarape", en: "Cycling socks" },
  "fitnes-carapa": { sr: "Fitnes čarape", en: "Fitness socks" },
  "klasicna-carapa-bez-gumice": { sr: "Klasične čarape bez gumice", en: "Classic socks without elastic" },
  "termo-bez-gumice": { sr: "Termo čarape bez gumice", en: "Thermal socks without elastic" },
  "lovacka-termo-carapa": { sr: "Lovačke termo čarape", en: "Hunting thermal socks" },
  "lovacka-termo-dokolenica": { sr: "Lovačke termo dokolenice", en: "Hunting thermal knee-highs" },
  "folklorna-dokolenica": { sr: "Folklorne dokolenice", en: "Folk knee-highs" },
};

export const PROGRAM_ART: Record<string, string> = {
  "deciji-program": "/media/home/collection-children.jpg",
  "muski-program": "/media/home/collection-men.jpg",
  "medicinski-program": "/media/home/collection-medical.jpg",
  "sportski-program": "/media/home/collection-sport.jpg",
  "program-za-bebe": "/media/home/collection-baby.jpg",
  "zenski-pamucni-program": "/media/home/collection-women.jpg",
};

export type ProgramCategorySeed = {
  id: string;
  slug: string;
  nameSr: string;
  nameEn: string;
  parentSlug: string | null;
  descriptionSr: string;
  sortOrder: number;
};

export const NEW_PROGRAM_CATEGORIES: ProgramCategorySeed[] = [
  {
    id: "program-lovacki",
    slug: "lovacki-program",
    nameSr: "Lovački program",
    nameEn: "Hunting range",
    parentSlug: null,
    descriptionSr: "Termo čarape i dokolenice za lov i ribolov.",
    sortOrder: 6,
  },
  {
    id: "program-folklorni",
    slug: "folklorni-program",
    nameSr: "Folklorni program",
    nameEn: "Folk range",
    parentSlug: null,
    descriptionSr: "Folklorne dokolenice u tanjoj i termo varijanti.",
    sortOrder: 7,
  },
  {
    id: "program-deciji-termo-neklizajuce",
    slug: "termo-neklizajuce",
    nameSr: "Termo neklizajuće",
    nameEn: "Thermal anti-slip",
    parentSlug: "deciji-program",
    descriptionSr: "",
    sortOrder: 40,
  },
  {
    id: "program-deciji-nazuvica",
    slug: "nazuvica",
    nameSr: "Nazuvice",
    nameEn: "Ankle socks",
    parentSlug: "deciji-program",
    descriptionSr: "",
    sortOrder: 41,
  },
  {
    id: "program-bebe-termo-neklizajuca",
    slug: "termo-neklizajuca",
    nameSr: "Termo neklizajuće",
    nameEn: "Thermal anti-slip",
    parentSlug: "program-za-bebe",
    descriptionSr: "",
    sortOrder: 42,
  },
  {
    id: "program-bebe-hulahop",
    slug: "hulahop-program-za-bebe",
    nameSr: "Hulahop",
    nameEn: "Tights",
    parentSlug: "program-za-bebe",
    descriptionSr: "",
    sortOrder: 43,
  },
];

export const REPARENT: Record<string, string> = {
  "lovacka-termo-carapa": "lovacki-program",
  "lovacka-termo-dokolenica": "lovacki-program",
  "folklorna-dokolenica": "folklorni-program",
};

export const PROGRAM_SORT: Record<string, number> = {
  "zenski-pamucni-program": 0,
  "muski-program": 1,
  "deciji-program": 2,
  "program-za-bebe": 3,
  "sportski-program": 4,
  "medicinski-program": 5,
  "lovacki-program": 6,
  "folklorni-program": 7,
  "najtrazeniji-proizvodi": 90,
};

export function isProgramSlug(slug: string): slug is ProgramSlug {
  return (PROGRAM_SLUGS as readonly string[]).includes(slug);
}

export function publicCategoryLabel(
  category: { slug: string; nameSr: string; nameEn: string | null },
  locale: string,
) {
  const labeled = CATEGORY_LABELS[category.slug];
  if (labeled) return locale === "en" ? labeled.en : labeled.sr;
  return locale === "en" && category.nameEn ? category.nameEn : category.nameSr;
}

export function hideEmptyChild(category: { parentSlug: string | null; productCount: number }) {
  return Boolean(category.parentSlug) && category.productCount === 0;
}
