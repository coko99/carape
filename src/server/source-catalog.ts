import { readFileSync } from "node:fs";
import path from "node:path";
import type { CategoryDTO, ProductDTO } from "@/lib/catalog";
import { canonicalTypeKey, isTypeCategory, typeKey } from "@/lib/search";
import { localCatalogImage } from "@/lib/catalog-images";
import { decodeBasicEntities } from "@/lib/text";
import {
  CATEGORY_LABELS,
  NEW_PROGRAM_CATEGORIES,
  PROGRAM_AUDIENCE,
  PROGRAM_SORT,
  REPARENT,
} from "@/lib/program-tree";

type SourceCategory = {
  sourceId: number;
  sourceUrl: string;
  name: string;
  slug: string;
  parentSourceId: number;
  descriptionText: string;
  image: string | null;
};

type SourceProduct = {
  sourceId: number;
  sourceUrl: string;
  name: string;
  slug: string;
  shortDescriptionText: string;
  descriptionText: string;
  priceMinor: number | null;
  regularPriceMinor: number | null;
  isInStock: boolean;
  images: { src: string; alt: string }[];
  categorySourceIds: number[];
  sizes: { slug: string; label: string }[];
};

type ImageRecord = {
  slug: string;
  index: number;
  sourceSrc: string;
  file?: string;
  ok: boolean;
};

type ImageColorFile = { files: Record<string, string> };

const imageColors = JSON.parse(
  readFileSync(path.join(process.cwd(), "data", "image-colors.json"), "utf8"),
) as ImageColorFile;

function colorForImage(src: string | undefined) {
  if (!src) return null;
  const file = src.split("/").pop() ?? "";
  return imageColors.files[file] ?? null;
}

const AUDIENCE = PROGRAM_AUDIENCE;

const ENGLISH: Record<string, string> = {
  "muski-program": "Men",
  "zenski-pamucni-program": "Women",
  "deciji-program": "Children",
  "program-za-bebe": "Baby",
  "sportski-program": "Sport",
  "medicinski-program": "Medical",
  "najtrazeniji-proizvodi": "Bestsellers",
  "biciklisticka-carapa": "Cycling socks",
  dokolenica: "Knee-highs",
  "dokolenica-deciji-program": "Knee-highs",
  "dokolenica-program-za-bebe": "Knee-highs",
  "dokolenica-muski-program": "Knee-highs",
  "fitnes-carapa": "Fitness socks",
  "folklorna-dokolenica": "Folk knee-highs",
  "klasicna-carapa": "Classic socks",
  "klasicna-carapa-bez-gumice": "Classic socks, soft cuff",
  "klasicna-sportska": "Classic sport socks",
  "lovacka-termo-carapa": "Hunting thermal socks",
  "lovacka-termo-dokolenica": "Hunting thermal knee-highs",
  nadkolenica: "Over-the-knee socks",
  nazuvice: "Ankle socks",
  "nazuvica-muski-program": "Ankle socks",
  "odbojkaska-dokolenica": "Volleyball knee-highs",
  "m-sport-punija": "Ski thermal socks",
  sokna: "Socks",
  "sokna-deciji-program": "Socks",
  sokne: "Socks",
  "sport-kids": "Sport kids",
  "m-sport-polutermo-duza": "Mid-thermal sport socks",
  stucna: "Shin socks",
  "termo-bez-gumice": "Thermal socks, soft cuff",
};

const ROOT_ORDER = [
  "zenski-pamucni-program",
  "muski-program",
  "deciji-program",
  "program-za-bebe",
  "sportski-program",
  "medicinski-program",
  "lovacki-program",
  "folklorni-program",
  "najtrazeniji-proizvodi",
];

const FEATURED_NAMES = new Set([
  "crna sa jezičkom i silikonom",
  "beli karnerić",
  "ananas plava",
  "mediko čarapa bez stezanja-teget",
]);

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(path.join(process.cwd(), "data/migration", file), "utf8")) as T;
}

export function categoryId(sourceId: number) {
  return `src-category-${sourceId}`;
}

export function productId(sourceId: number) {
  return `src-product-${sourceId}`;
}

export function variantId(sourceId: number, size: string) {
  return `src-variant-${sourceId}-${size}`;
}

export function loadSourceCatalog() {
  const sourceCategories = readJson<SourceCategory[]>("categories.json");
  const sourceProducts = readJson<SourceProduct[]>("products.json");
  const images = readJson<ImageRecord[]>("images.json");
  const imageByKey = new Map(images.filter((image) => image.ok && image.file).map((image) => [`${image.slug}:${image.index}`, image.file!]));

  const bySource = new Map(sourceCategories.map((category) => [category.sourceId, category]));
  const ordered = [...sourceCategories].sort((a, b) => {
    const ar = ROOT_ORDER.indexOf(a.slug);
    const br = ROOT_ORDER.indexOf(b.slug);
    if (a.parentSourceId === 0 && b.parentSourceId === 0) return (ar < 0 ? 99 : ar) - (br < 0 ? 99 : br);
    return a.name.localeCompare(b.name, "sr");
  });

  const categoryRecords = ordered.map((category, index) => ({
    id: categoryId(category.sourceId),
    sourceId: category.sourceId as number | null,
    sourceUrl: category.sourceUrl as string | null,
    parentId: category.parentSourceId ? categoryId(category.parentSourceId) : null,
    slug: category.slug,
    nameSr: CATEGORY_LABELS[category.slug]?.sr ?? category.name,
    nameEn: CATEGORY_LABELS[category.slug]?.en ?? ENGLISH[category.slug] ?? null,
    descriptionSr: category.descriptionText || null,
    image: null as string | null,
    sortOrder: PROGRAM_SORT[category.slug] ?? index,
    status: "published",
  }));

  const slugToId = new Map(categoryRecords.map((category) => [category.slug, category.id]));
  for (const seed of NEW_PROGRAM_CATEGORIES) {
    if (slugToId.has(seed.slug)) continue;
    const parentId = seed.parentSlug ? slugToId.get(seed.parentSlug) ?? null : null;
    categoryRecords.push({
      id: seed.id,
      sourceId: null,
      sourceUrl: null,
      parentId,
      slug: seed.slug,
      nameSr: seed.nameSr,
      nameEn: seed.nameEn,
      descriptionSr: seed.descriptionSr || null,
      image: null,
      sortOrder: seed.sortOrder,
      status: "published",
    });
    slugToId.set(seed.slug, seed.id);
  }
  for (const [childSlug, parentSlug] of Object.entries(REPARENT)) {
    const child = categoryRecords.find((category) => category.slug === childSlug);
    const parentId = slugToId.get(parentSlug);
    if (child && parentId) child.parentId = parentId;
  }

  const recordBySlug = new Map(categoryRecords.map((category) => [category.slug, category]));
  const rootSlugFor = (slug: string) => {
    let current = recordBySlug.get(slug);
    const guard = new Set<string>();
    while (current?.parentId && !guard.has(current.slug)) {
      guard.add(current.slug);
      current = categoryRecords.find((item) => item.id === current?.parentId);
    }
    return current?.slug ?? slug;
  };

  const products = sourceProducts.map((product) => {
    const price = product.priceMinor ?? product.regularPriceMinor;
    if (price == null) return null;
    const sizes = product.sizes.length ? product.sizes : [{ slug: "unspecified", label: "—" }];
    const categorySlugs = product.categorySourceIds
      .map((id) => bySource.get(id)?.slug)
      .filter((slug): slug is string => Boolean(slug));
    if (categorySlugs.some((slug) => slug === "lovacka-termo-carapa" || slug === "lovacka-termo-dokolenica") && !categorySlugs.includes("lovacki-program")) {
      categorySlugs.push("lovacki-program");
    }
    if (categorySlugs.includes("folklorna-dokolenica") && !categorySlugs.includes("folklorni-program")) {
      categorySlugs.push("folklorni-program");
    }
    const categoryNames = categorySlugs.map((slug) => recordBySlug.get(slug)?.nameSr ?? slug);
    const audiences = [
      ...new Set(
        categorySlugs
          .map((slug) => AUDIENCE[rootSlugFor(slug)])
          .filter((value): value is string => Boolean(value)),
      ),
    ];
    const gallery = product.images.map((image, index) => {
      const local = imageByKey.get(`${product.slug}:${index}`);
      const primaryCategory = categoryNames[0] ?? "čarape";
      return {
        src: localCatalogImage(local ?? image.src),
        sourceSrc: image.src,
        alt: image.alt?.trim() || `${product.name}, ${primaryCategory}, ŽA-JO KOMERC`,
      };
    });
    const featured =
      categorySlugs.includes("najtrazeniji-proizvodi") ||
      FEATURED_NAMES.has(product.name.toLocaleLowerCase("sr"));
    const variants = sizes.map((size) => ({
      id: variantId(product.sourceId, size.slug || size.label),
      size: size.label,
      color: colorForImage(gallery[0]?.src),
      image: null,
      sku: null,
      priceMinor: price,
      regularPriceMinor: product.regularPriceMinor ?? price,
      inStock: product.isInStock,
      stockQuantity: null,
      reservedQuantity: 0,
      stockState: "not_published",
    }));
    const dto: ProductDTO = {
      id: productId(product.sourceId),
      slug: product.slug,
      name: decodeBasicEntities(product.name),
      shortDescription: decodeBasicEntities(product.shortDescriptionText),
      description: decodeBasicEntities(product.descriptionText),
      material: null,
      washing: null,
      featured,
      isNew: false,
      sourceUrl: product.sourceUrl,
      priceMinor: price,
      regularPriceMinor: product.regularPriceMinor ?? price,
      onSale: false,
      inStock: product.isInStock,
      stockKnown: false,
      images: gallery.map(({ src, alt }) => ({ src, alt })),
      categorySlugs,
      categoryNames,
      typeKeys: [...new Set(categorySlugs.filter(isTypeCategory).map((slug) => canonicalTypeKey(typeKey(categoryNames[categorySlugs.indexOf(slug)] ?? slug))))],
      audiences,
      variants,
      createdAt: "2026-08-10T09:17:21.000Z",
    };
    return {
      dto,
      gallery,
      categoryIds: categorySlugs.map((slug) => slugToId.get(slug)).filter((id): id is string => Boolean(id)),
      sourceId: product.sourceId,
    };
  }).filter((product): product is NonNullable<typeof product> => product != null);

  const firstImage = new Map<string, string>();
  for (const product of products) {
    const image = product.gallery[0]?.src;
    if (!image) continue;
    for (const slug of product.dto.categorySlugs) {
      if (!firstImage.has(slug)) firstImage.set(slug, image);
    }
  }
  for (const category of categoryRecords) category.image = firstImage.get(category.slug) ?? null;

  const counts = new Map<string, number>();
  for (const product of products) {
    for (const slug of product.dto.categorySlugs) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  const categoryDtos: CategoryDTO[] = categoryRecords
    .map((category) => ({
      id: category.id,
      slug: category.slug,
      nameSr: category.nameSr,
      nameEn: category.nameEn,
      parentSlug: category.parentId
        ? (categoryRecords.find((item) => item.id === category.parentId)?.slug ?? null)
        : null,
      description: category.descriptionSr ?? "",
      image: category.image,
      sourceUrl: category.sourceUrl,
      sortOrder: category.sortOrder,
      productCount: counts.get(category.slug) ?? 0,
    }))
    .filter((category) => !(category.parentSlug && category.productCount === 0));

  return { categoryRecords, categoryDtos, products };
}
