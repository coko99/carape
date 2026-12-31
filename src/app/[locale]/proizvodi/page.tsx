import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product-card";
import { CatalogFilters } from "@/components/catalog-filters";
import { ShopMemory } from "@/components/shop-memory";
import { categoryLabel, type CatalogQuery } from "@/lib/catalog";
import { catalogHref } from "@/lib/search";
import { colorDisplayName } from "@/lib/catalog-labels";
import { isProgramSlug, publicCategoryLabel } from "@/lib/program-tree";
import { searchCatalog } from "@/server/shop-search";
import { Link } from "@/i18n/navigation";
import { takeLocale } from "@/i18n/locale";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function many(value: string | string[] | undefined) {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean);
}

function money(value: string | undefined) {
  if (!value) return undefined;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return undefined;
  return Math.round(amount * 100);
}

export function parseQuery(raw: Record<string, string | string[] | undefined>): CatalogQuery {
  const page = Number(one(raw.page) || "1");
  const sort = one(raw.sort);
  return {
    q: one(raw.q),
    category: one(raw.kategorija) || one(raw.category),
    subcategory: one(raw.potkategorija),
    audience: one(raw.audience),
    size: one(raw.size),
    sizes: many(raw.velicina ?? raw.size),
    colors: many(raw.boja),
    types: many(raw.tip),
    sort: (sort as CatalogQuery["sort"]) || "featured",
    available: one(raw.available) === "1",
    availableSizes: one(raw.dostupno) === "1",
    sale: one(raw.sale) === "1",
    min: money(one(raw.min)),
    max: money(one(raw.max)),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

export async function CatalogView({
  title,
  intro,
  query,
  locked,
  locale,
  path,
}: {
  title: string;
  intro?: string;
  query: CatalogQuery;
  locked?: Partial<CatalogQuery>;
  locale: "sr" | "en";
  path: string;
}) {
  const t = await getTranslations("shop");
  const merged = { ...query, ...locked, page: query.page };
  const result = await searchCatalog(merged);
  const colorName = (slug: string) => colorDisplayName(slug, result.colorOptions.find((color) => color.slug === slug)?.name, locale);
  const chips = [
    ...(merged.category && !locked?.category ? [{ label: (() => { const category = result.catalog.categories.find((item) => item.slug === merged.category); return category ? publicCategoryLabel(category, locale) : merged.category!; })(), href: catalogHref(path, merged, { category: undefined, page: 1 }) }] : []),
    ...(merged.subcategory ? [{ label: (() => { const category = result.catalog.categories.find((item) => item.slug === merged.subcategory); return category ? publicCategoryLabel(category, locale) : merged.subcategory!; })(), href: catalogHref(path, merged, { subcategory: undefined, page: 1 }) }] : []),
    ...(merged.colors ?? []).map((value) => ({ label: colorName(value), href: catalogHref(path, merged, { colors: (merged.colors ?? []).filter((item) => item !== value), page: 1 }) })),
    ...(merged.sizes ?? []).map((value) => ({ label: value, href: catalogHref(path, merged, { sizes: (merged.sizes ?? []).filter((item) => item !== value), page: 1 }) })),
    ...(merged.min != null || merged.max != null ? [{ label: locale === "sr" ? "Cena" : "Price", href: catalogHref(path, merged, { min: undefined, max: undefined, page: 1 }) }] : []),
    ...(merged.available ? [{ label: locale === "sr" ? "Dostupnost" : "Availability", href: catalogHref(path, merged, { available: undefined, page: 1 }) }] : []),
    ...(merged.sale && !locked?.sale ? [{ label: locale === "sr" ? "Akcije" : "Sale", href: catalogHref(path, merged, { sale: undefined, page: 1 }) }] : []),
  ];
  const filterCategories = result.catalog.categories
    .filter((category) => isProgramSlug(category.slug) || Boolean(category.parentSlug))
    .map((category) => {
      const label = publicCategoryLabel(category, locale) || categoryLabel(category, locale);
      const parent = category.parentSlug
        ? result.catalog.categories.find((item) => item.slug === category.parentSlug)
        : null;
      return {
        slug: category.slug,
        label: parent ? `${publicCategoryLabel(parent, locale)} · ${label}` : label,
        parentSlug: category.parentSlug,
      };
    });
  return (
    <div className="wrap py-10">
      <ShopMemory />
      <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
        <CatalogFilters
          colors={result.colorOptions.map((color) => ({ ...color, name: colorDisplayName(color.slug, color.name, locale) }))}
          sizes={result.sizeOptions}
          categories={filterCategories}
          selected={{
            q: merged.q,
            colors: merged.colors ?? [],
            sizes: merged.sizes ?? [],
            category: merged.category,
            subcategory: merged.subcategory,
            min: merged.min,
            max: merged.max,
            available: merged.available,
            sale: merged.sale,
            availableSizes: merged.availableSizes,
            sort: merged.sort,
          }}
          bounds={result.bounds}
          total={result.total}
          resetHref={path}
          locale={locale}
        />
        <div>
          <p className="kicker">{locale === "sr" ? "Katalog" : "Catalog"}</p>
          <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
          {intro ? <p className="mt-4 max-w-2xl leading-7">{intro}</p> : null}
          <p className="mt-3 text-sm text-muted">{result.total} {t("results")}</p>
          {chips.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li key={chip.href + chip.label}>
                  <a className="border border-line px-3 py-1 text-sm no-underline" href={chip.href}>{chip.label} ×</a>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-8">
            {result.products.length ? (
              <ProductGrid products={result.products} locale={locale} colors={result.colorOptions} commerce={result.catalog.commerce} />
            ) : (
              <div className="border border-line bg-paper-2 p-8">
                <p>{t("empty")}</p>
                <a className="btn mt-4" href={path}>{locale === "sr" ? "Poništi filtere" : "Reset filters"}</a>
              </div>
            )}
          </div>
          {result.pages > 1 ? (
            <nav className="mt-8 flex flex-wrap gap-2" aria-label={locale === "sr" ? "Stranice" : "Pages"}>
              {Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => (
                <a key={page} className={`page-pill ${page === result.page ? "is-current" : ""}`} href={catalogHref(path, merged, { page })}>{page}</a>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
      <p className="mt-8 text-sm">
        <Link href="/snizenje">{t("sale")}</Link>
      </p>
    </div>
  );
}

export default function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="wrap py-16">…</div>}>
      <ShopBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopBody({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await takeLocale(params);
  const t = await getTranslations("shop");
  const raw = await searchParams;
  return <CatalogView locale={locale} title={t("title")} query={parseQuery(raw)} path={locale === "en" ? "/en/products" : "/proizvodi"} />;
}
