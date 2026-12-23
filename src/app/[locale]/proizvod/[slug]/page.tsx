import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BuyBox } from "@/components/buy-box";
import { ProductGrid } from "@/components/product-card";
import { RecentView } from "@/components/recent-view";
import { WishButton } from "@/components/wish-button";
import { ShopBackLink } from "@/components/shop-memory";
import { formatRsd } from "@/lib/commerce";
import { filterCatalog } from "@/lib/catalog";
import { takeLocale } from "@/i18n/locale";
import { getProduct } from "@/server/catalog";
import { colorDisplayName, sizeDisplayName } from "@/lib/catalog-labels";
import { isProgramSlug, publicCategoryLabel } from "@/lib/program-tree";
import { Link } from "@/i18n/navigation";
import { getDb } from "@/db";
import { readSettings } from "@/server/seed";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await takeLocale(params);
  const data = await getProduct(slug);
  if (!data.product) return {};
  const product = data.product;
  return {
    title: product.name,
    description: product.shortDescription || product.name,
    alternates: { canonical: `/proizvod/${product.slug}` },
    openGraph: { images: product.images[0] ? [product.images[0].src] : [] },
  };
}

async function shippingNote(locale: "sr" | "en") {
  try {
    const db = await getDb();
    if (!db) {
      return locale === "sr"
        ? "Cena dostave biće potvrđena pre slanja."
        : "Delivery cost is confirmed before dispatch.";
    }
    const settings = await readSettings(db);
    if (settings.shippingFlatMinor == null) {
      return locale === "sr" ? settings.announcementSr : settings.announcementEn;
    }
    return locale === "sr"
      ? `Dostava: ${(settings.shippingFlatMinor / 100).toFixed(2)} RSD.`
      : `Delivery: RSD ${(settings.shippingFlatMinor / 100).toFixed(2)}.`;
  } catch {
    return locale === "sr" ? "Cena dostave biće potvrđena pre slanja." : "Delivery cost is confirmed before dispatch.";
  }
}

async function Body({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const locale = await takeLocale(params);
  const t = await getTranslations("product");
  const checkout = await getTranslations("checkout");
  const data = await getProduct(slug);
  if (!data.product) notFound();
  const product = data.product;
  const catalog = await (await import("@/server/catalog")).getCatalog();
  const program = catalog.categories.find((category) => product.categorySlugs.includes(category.slug) && isProgramSlug(category.slug));
  const child = catalog.categories.find((category) => product.categorySlugs.includes(category.slug) && category.parentSlug);
  const more = filterCatalog(catalog.products, { category: child?.slug ?? program?.slug ?? product.categorySlugs[0] })
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  const sku = product.variants.find((variant) => variant.sku)?.sku;
  const colors = [...new Set(product.variants.map((variant) => variant.color).filter(Boolean))];
  const sizes = [...new Set(product.variants.map((variant) => variant.size))];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.name,
    image: product.images.map((image) => image.src),
    sku: sku ?? undefined,
    brand: { "@type": "Brand", name: "ŽA-JO KOMERC" },
    offers: {
      "@type": "Offer",
      priceCurrency: "RSD",
      price: (product.priceMinor / 100).toFixed(2),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  const [lead, ...rest] = product.images;
  const delivery = await shippingNote(locale);

  return (
    <article className="wrap py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="mb-4"><ShopBackLink locale={locale} /></p>
      <div className="grid items-start gap-8 md:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-3">
          {lead ? (
            <figure className="hero-frame min-h-[28rem] md:min-h-[36rem]">
              <img src={lead.src} alt={lead.alt} className="product-photo" />
            </figure>
          ) : null}
          {rest.length ? (
            <div className="grid grid-cols-2 gap-3">
              {rest.map((image) => (
                <div key={image.src} className="card-media">
                  <img src={image.src} alt={image.alt} className="product-photo" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="buy-panel md:sticky md:top-24">
          <p className="kicker">
            {program ? (
              <Link href={{ pathname: "/kategorija/[slug]", params: { slug: program.slug } }}>{publicCategoryLabel(program, locale)}</Link>
            ) : locale === "sr" ? "Katalog" : "Catalog"}
            {child ? <> · <Link href={{ pathname: "/kategorija/[slug]", params: { slug: child.slug } }}>{publicCategoryLabel(child, locale)}</Link></> : null}
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold tracking-tight">
            {formatRsd(product.priceMinor, locale)}
            {product.onSale ? <span className="ml-3 text-base text-muted line-through">{formatRsd(product.regularPriceMinor, locale)}</span> : null}
          </p>
          {product.shortDescription ? <p className="mt-4 leading-7 text-muted">{product.shortDescription}</p> : null}
          {locale === "en" ? (
            <p className="mt-3 text-sm text-muted">The product description is shown in Serbian.</p>
          ) : null}
          <div className="mt-6">
            <BuyBox
              product={product}
              locale={locale}
              labels={{
                size: t("size"),
                add: t("add"),
                added: t("added"),
                priceNote: t("priceNote"),
                quantity: locale === "sr" ? "Količina" : "Quantity",
                stockUnknown: product.variants.some((variant) => variant.stockQuantity != null) ? t("stockKnown") : t("stockUnknown"),
                stockOut: t("stockOut"),
                disabled: checkout("disabled"),
                commerce: data.commerce,
              }}
            />
            <WishButton slug={product.slug} label={locale === "sr" ? "Sačuvaj" : "Save"} />
          </div>
          <dl className="mt-8 grid gap-3 border-t border-line pt-5 text-sm">
            {sku ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("sku")}</dt>
                <dd>{sku}</dd>
              </div>
            ) : null}
            {product.material ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("material")}</dt>
                <dd className="text-right">{product.material}</dd>
              </div>
            ) : null}
            {product.washing ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{locale === "sr" ? "Održavanje" : "Care"}</dt>
                <dd className="text-right">{product.washing}</dd>
              </div>
            ) : null}
            {sizes.length ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("size")}</dt>
                <dd className="text-right">{sizes.map((size) => sizeDisplayName(size, locale)).join(", ")}</dd>
              </div>
            ) : null}
            {colors.length ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{locale === "sr" ? "Boja" : "Colour"}</dt>
                <dd className="text-right">{colors.map((color) => colorDisplayName(color ?? "", color, locale)).join(", ")}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{locale === "sr" ? "Dostupnost" : "Availability"}</dt>
              <dd>{product.inStock ? t("stockKnown") : t("stockOut")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{locale === "sr" ? "Dostava" : "Delivery"}</dt>
              <dd className="text-right">{delivery}</dd>
            </div>
          </dl>
          {product.description ? <p className="mt-6 leading-7">{product.description}</p> : null}
        </div>
      </div>
      <div className="mt-16">
        <p className="kicker">{locale === "sr" ? "Isti program" : "Same programme"}</p>
        <h2 className="mt-3 text-4xl">{t("related")}</h2>
        <div className="mt-8">
          <ProductGrid products={more} locale={locale} commerce={data.commerce} />
        </div>
        <RecentView slug={product.slug} label={t("recent")} />
      </div>
    </article>
  );
}

export default function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  return (
    <Suspense fallback={<div className="wrap py-16">…</div>}>
      <Body params={params} />
    </Suspense>
  );
}
