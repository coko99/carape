import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getCartLines } from "@/server/cart";
import { MobileNav } from "@/components/mobile-nav";
import { MegaMenu, type MenuProgram } from "@/components/mega-menu";
import { getCatalog } from "@/server/catalog";
import { isProgramSlug, publicCategoryLabel } from "@/lib/program-tree";

async function CartCount() {
  let count = 0;
  try {
    const lines = await getCartLines();
    count = lines.reduce((sum, line) => sum + line.quantity, 0);
  } catch {
    count = 0;
  }
  return <span className="tabular-nums">{count}</span>;
}

async function shopPrograms(locale: "sr" | "en"): Promise<MenuProgram[]> {
  const catalog = await getCatalog();
  return catalog.categories
    .filter((category) => !category.parentSlug && isProgramSlug(category.slug))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((program) => ({
      slug: program.slug,
      label: publicCategoryLabel(program, locale),
      children: catalog.categories
        .filter((category) => category.parentSlug === program.slug && category.productCount > 0)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((child) => ({ slug: child.slug, label: publicCategoryLabel(child, locale) })),
    }));
}

export async function SiteHeader({ locale }: { locale: "sr" | "en" }) {
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  const other = locale === "sr" ? "en" : "sr";
  const programs = await shopPrograms(locale);
  return (
    <header className="site-header">
      <div className="wrap grid grid-cols-[1fr_auto] items-center gap-4 py-4 lg:grid-cols-[auto_1fr_auto]">
        <Link href="/" className="wordmark" aria-label="ŽA-JO KOMERC">ŽA—JO</Link>
        <nav className="hidden items-center justify-center gap-6 lg:flex" aria-label="Main">
          <Link className="nav-link" href="/">{locale === "sr" ? "Početna" : "Home"}</Link>
          <MegaMenu
            shopLabel={t("shop")}
            viewAll={locale === "sr" ? "Pogledaj sve" : "View all"}
            programs={programs}
            extras={[
              { href: "/proizvodi", label: locale === "sr" ? "Svi proizvodi" : "All products" },
              { href: "/najtrazenije", label: locale === "sr" ? "Najprodavanije" : "Bestsellers" },
              { href: "/snizenje", label: locale === "sr" ? "Akcije" : "Sale" },
              { href: "/paketi", label: locale === "sr" ? "Paketi čarapa" : "Sock packs" },
            ]}
          />
          <Link className="nav-link" href="/po-meri">{locale === "sr" ? "Čarape po meri" : "Custom socks"}</Link>
          <Link className="nav-link" href="/veleprodaja">{t("wholesale")}</Link>
          <Link className="nav-link" href="/o-nama">{locale === "sr" ? "O nama" : "About"}</Link>
          <Link className="nav-link" href="/kontakt">{t("contact")}</Link>
        </nav>
        <div className="flex items-center justify-end gap-5 text-sm">
          <Link href="/pretraga" className="nav-link hidden sm:inline">{t("search")}</Link>
          <Link href="/korpa" className="nav-link">
            {t("cart")} (<Suspense fallback={<span>0</span>}><CartCount /></Suspense>)
          </Link>
          <Link href="/" locale={other} className="nav-link hidden lg:inline">{t("language")}</Link>
          <MobileNav
            programs={programs}
            labels={{
              home: locale === "sr" ? "Početna" : "Home",
              shop: t("shop"),
              about: locale === "sr" ? "O nama" : "About",
              custom: locale === "sr" ? "Čarape po meri" : "Custom socks",
              wholesale: t("wholesale"),
              contact: t("contact"),
              menu: t("menu"),
              viewAll: locale === "sr" ? "Pogledaj sve" : "View all",
              search: t("search"),
              language: t("language"),
              otherLocale: other,
            }}
          />
        </div>
      </div>
    </header>
  );
}
