import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { CatalogView, parseQuery } from "@/app/[locale]/proizvodi/page";
import { groupChildCategories } from "@/lib/type-groups";
import { publicCategoryLabel } from "@/lib/program-tree";
import { takeLocale } from "@/i18n/locale";
import { categoryRedirect, getCategory } from "@/server/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await takeLocale(params);
  const data = await getCategory(slug);
  if (!data.category) return {};
  const name = publicCategoryLabel(data.category, locale);
  return { title: data.category.nameEn && locale === "en" ? name : name, description: data.category.description || name };
}

async function Body({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const locale = await takeLocale(params);
  const data = await getCategory(slug);
  if (!data.category) {
    const destination = await categoryRedirect(slug);
    if (destination) redirect(locale === "en" ? destination.replace("/kategorija/", "/en/category/") : destination);
    notFound();
  }
  const name = publicCategoryLabel(data.category, locale);
  const children = groupChildCategories(data.categories.filter((category) => category.parentSlug === slug && category.productCount > 0), locale);
  const path = locale === "en" ? `/en/category/${slug}` : `/kategorija/${slug}`;
  return (
    <>
      <div className="wrap pt-8">
        <Link className="link-quiet text-sm" href={{ pathname: "/kategorija/[slug]", params: { slug } }}>
          {locale === "sr" ? "Pogledaj sve" : "View all"}
        </Link>
      </div>
      {children.length ? (
        <div className="wrap type-board">
          {children.map((section) => {
            const lone = section.items.length === 1 && section.items[0]?.label === section.label ? section.items[0] : null;
            if (lone) {
              return (
                <Link key={section.id} className="type-lone-link" href={{ pathname: "/kategorija/[slug]", params: { slug: lone.slug } }}>
                  {section.label}
                </Link>
              );
            }
            return (
              <section key={section.id}>
                <h2>{section.label}</h2>
                <div>
                  {section.items.map((category) => (
                    <Link key={category.id} className="type-link" href={{ pathname: "/kategorija/[slug]", params: { slug: category.slug } }}>
                      {category.label}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : null}
      <CatalogView
        locale={locale}
        title={name}
        intro={data.category.description || undefined}
        query={{ ...parseQuery(await searchParams), category: slug }}
        locked={{ category: slug }}
        path={path}
      />
    </>
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="wrap py-16">…</div>}>
      <Body params={params} searchParams={searchParams} />
    </Suspense>
  );
}
