import { and, eq, inArray } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import { categories, productCategories } from "@/db/schema";
import {
  CATEGORY_LABELS,
  NEW_PROGRAM_CATEGORIES,
  PROGRAM_SORT,
  REPARENT,
} from "@/lib/program-tree";

export async function applyProgramTree(db: AppDatabase) {
  const now = new Date();
  const existing = await db.select().from(categories);
  if (existing.length === 0) return { applied: false as const };
  const bySlug = new Map(existing.map((row) => [row.slug, row]));

  let createdRoots = false;
  for (const seed of NEW_PROGRAM_CATEGORIES) {
    if (bySlug.has(seed.slug)) continue;
    if (!seed.parentSlug) createdRoots = true;
    const parent = seed.parentSlug ? bySlug.get(seed.parentSlug) : null;
    await db.insert(categories).values({
      id: seed.id,
      slug: seed.slug,
      nameSr: seed.nameSr,
      nameEn: seed.nameEn,
      parentId: parent?.id ?? null,
      descriptionSr: seed.descriptionSr || null,
      seoTitleSr: seed.nameSr,
      seoDescriptionSr: seed.descriptionSr || seed.nameSr,
      sortOrder: seed.sortOrder,
      status: "published",
      createdAt: now,
      updatedAt: now,
    });
    bySlug.set(seed.slug, {
      id: seed.id,
      sourceId: null,
      sourceUrl: null,
      parentId: parent?.id ?? null,
      slug: seed.slug,
      nameSr: seed.nameSr,
      nameEn: seed.nameEn,
      descriptionSr: seed.descriptionSr || null,
      descriptionEn: null,
      image: null,
      sortOrder: seed.sortOrder,
      seoTitleSr: seed.nameSr,
      seoTitleEn: null,
      seoDescriptionSr: seed.descriptionSr || seed.nameSr,
      seoDescriptionEn: null,
      status: "published",
      createdAt: now,
      updatedAt: now,
    });
  }

  const refreshed = await db.select().from(categories);
  const latest = new Map(refreshed.map((row) => [row.slug, row]));

  const previousParent: Record<string, string> = {
    "lovacka-termo-carapa": "muski-program",
    "lovacka-termo-dokolenica": "muski-program",
    "folklorna-dokolenica": "zenski-pamucni-program",
  };
  for (const [childSlug, parentSlug] of Object.entries(REPARENT)) {
    const child = latest.get(childSlug);
    const parent = latest.get(parentSlug);
    const oldParent = latest.get(previousParent[childSlug] ?? "");
    if (!child || !parent || child.parentId === parent.id) continue;
    if (oldParent && child.parentId !== oldParent.id) continue;
    await db.update(categories).set({ parentId: parent.id, updatedAt: now }).where(eq(categories.id, child.id));
  }

  const legacyNames: Record<string, string[]> = {
    nadkolenica: ["Nadkolenica"],
    "sport-kids": ["Sport kids"],
  };
  for (const [slug, labels] of Object.entries(CATEGORY_LABELS)) {
    const row = latest.get(slug);
    if (!row) continue;
    const legacy = legacyNames[slug] ?? [];
    const rename = legacy.includes(row.nameSr);
    const nextNameSr = rename ? labels.sr : row.nameSr;
    const nextNameEn = rename || !row.nameEn ? labels.en : row.nameEn;
    const nextSort = createdRoots && PROGRAM_SORT[slug] != null ? PROGRAM_SORT[slug]! : row.sortOrder;
    if (row.nameSr === nextNameSr && row.nameEn === nextNameEn && row.sortOrder === nextSort) continue;
    await db
      .update(categories)
      .set({
        nameSr: nextNameSr,
        nameEn: nextNameEn,
        sortOrder: nextSort,
        seoTitleSr: row.seoTitleSr || nextNameSr,
        updatedAt: now,
      })
      .where(eq(categories.id, row.id));
  }

  const after = await db.select().from(categories);
  const ids = new Map(after.map((row) => [row.slug, row.id]));
  const huntingRoot = ids.get("lovacki-program");
  const folkRoot = ids.get("folklorni-program");
  const huntingChildren = ["lovacka-termo-carapa", "lovacka-termo-dokolenica"]
    .map((slug) => ids.get(slug))
    .filter((id): id is string => Boolean(id));
  const folkChild = ids.get("folklorna-dokolenica");
  const links = await db.select().from(productCategories);

  const addRoot = async (rootId: string | undefined, childIds: string[]) => {
    if (!rootId || childIds.length === 0) return;
    const productIds = [...new Set(links.filter((link) => childIds.includes(link.categoryId)).map((link) => link.productId))];
    const already = new Set(links.filter((link) => link.categoryId === rootId).map((link) => link.productId));
    const missing = productIds.filter((productId) => !already.has(productId));
    if (missing.length) {
      await db.insert(productCategories).values(missing.map((productId) => ({ productId, categoryId: rootId })));
    }
  };

  await addRoot(huntingRoot, huntingChildren);
  await addRoot(folkRoot, folkChild ? [folkChild] : []);

  const emptyParents = ["deciji-program", "program-za-bebe"]
    .map((slug) => ids.get(slug))
    .filter((id): id is string => Boolean(id));
  if (emptyParents.length) {
    await db
      .update(categories)
      .set({ updatedAt: now })
      .where(and(inArray(categories.parentId, emptyParents)));
  }

  return { applied: true as const };
}
