import { Suspense } from "react";
import { CatalogView, parseQuery } from "@/app/[locale]/proizvodi/page";
import { takeLocale } from "@/i18n/locale";
import { getCatalog } from "@/server/catalog";
import { salesQuantities } from "@/server/home";
import { ProductGrid } from "@/components/product-card";
import { Link } from "@/i18n/navigation";

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <Suspense fallback={<div className="wrap py-16">…</div>}><Body params={params} searchParams={searchParams} /></Suspense>;
}

async function Body({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await takeLocale(params);
  const catalog = await getCatalog();
  const sales = await salesQuantities();
  const sold = catalog.products.filter((product) => (sales.get(product.id) ?? 0) > 0);
  if (sold.length === 0) {
    const featured = catalog.products.filter((product) => product.featured);
    return (
      <div className="wrap py-10">
        <p className="kicker">{locale === "sr" ? "Katalog" : "Catalog"}</p>
        <h1 className="mt-3 text-5xl">{locale === "sr" ? "Najprodavanije" : "Bestsellers"}</h1>
        <p className="mt-4 max-w-2xl text-muted">
          {locale === "sr"
            ? "Još nema dovoljno realizovanih porudžbina. Prikazani su ručno izdvojeni proizvodi."
            : "There are not enough completed orders yet. Manually selected products are shown."}
        </p>
        <div className="mt-8">
          <ProductGrid products={featured} locale={locale} commerce={catalog.commerce} />
        </div>
        <p className="mt-8"><Link href="/proizvodi">{locale === "sr" ? "Svi proizvodi" : "All products"}</Link></p>
      </div>
    );
  }
  return <CatalogView locale={locale} title={locale === "sr" ? "Najprodavanije" : "Bestsellers"} query={{ ...parseQuery(await searchParams), sort: "popular" }} path={locale === "en" ? "/en/bestsellers" : "/najtrazenije"} />;
}
