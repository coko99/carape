import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { homepageBanners, homepagePicks, partners, products, realizedWorks, testimonials } from "@/db/schema";
import { activeCampaign } from "@/server/features";
import { getCatalog } from "@/server/catalog";
import type { ProductDTO } from "@/lib/catalog";

export async function homepageContent() {
  const catalog = await getCatalog();
  const db = await getDb();
  const banners = db
    ? await db.select().from(homepageBanners).where(eq(homepageBanners.active, true)).orderBy(asc(homepageBanners.sortOrder))
    : [];
  const partnerRows = db
    ? (await db.select().from(partners).where(eq(partners.active, true)).orderBy(asc(partners.sortOrder))).filter((row) => row.logo)
    : [];
  const quoteRows = db
    ? (await db.select().from(testimonials).orderBy(asc(testimonials.sortOrder))).filter((row) => row.active && row.approved)
    : [];
  const picks = db ? await db.select().from(homepagePicks).orderBy(asc(homepagePicks.sortOrder)) : [];
  const works = db
    ? (await db.select().from(realizedWorks).orderBy(asc(realizedWorks.sortOrder))).filter((row) => row.published)
    : [];
  let packsOn = false;
  try {
    packsOn = Boolean(await activeCampaign());
  } catch {
    packsOn = false;
  }
  return { catalog, banners, partners: partnerRows, testimonials: quoteRows, picks, works, packsOn };
}

export function productsForSlot(
  catalogProducts: ProductDTO[],
  picks: { slot: string; productId: string }[],
  slot: string,
  fallback: ProductDTO[],
) {
  const chosen = picks
    .filter((pick) => pick.slot === slot)
    .map((pick) => catalogProducts.find((product) => product.id === pick.productId))
    .filter((product): product is ProductDTO => Boolean(product));
  return chosen.length ? chosen : fallback;
}

export async function salesQuantities() {
  const db = await getDb();
  const sales = new Map<string, number>();
  if (!db) return sales;
  const { orderItems, productVariants } = await import("@/db/schema");
  const { orders } = await import("@/db/schema");
  const orderRows = await db.select({ id: orders.id, status: orders.status, paymentStatus: orders.paymentStatus }).from(orders);
  const counted = new Set(
    orderRows
      .filter((order) => order.status !== "canceled" && order.paymentStatus !== "failed" && order.paymentStatus !== "refunded")
      .map((order) => order.id),
  );
  const rows = await db.select({ orderId: orderItems.orderId, variantId: orderItems.variantId, quantity: orderItems.quantity }).from(orderItems);
  const variants = await db.select({ id: productVariants.id, productId: productVariants.productId }).from(productVariants);
  const productByVariant = new Map(variants.map((variant) => [variant.id, variant.productId]));
  for (const row of rows) {
    if (!row.variantId || !counted.has(row.orderId)) continue;
    const productId = productByVariant.get(row.variantId);
    if (!productId) continue;
    sales.set(productId, (sales.get(productId) ?? 0) + row.quantity);
  }
  return sales;
}

export async function publishedProductOptions() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ id: products.id, name: products.name, slug: products.slug }).from(products).where(eq(products.status, "published"));
}
