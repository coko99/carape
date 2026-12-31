import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SockRail } from "@/components/sock-rail";
import { FeaturedTabs } from "@/components/featured-tabs";
import { company, copy } from "@/content/copy";
import { takeLocale } from "@/i18n/locale";
import { homepageContent, productsForSlot, salesQuantities } from "@/server/home";
import { isProgramSlug, PROGRAM_ART, publicCategoryLabel } from "@/lib/program-tree";

async function HomeContent({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const t = await getTranslations("home");
  const home = await homepageContent();
  const catalog = home.catalog;
  const programs = catalog.categories
    .filter((category) => !category.parentSlug && isProgramSlug(category.slug))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const featuredFallback = catalog.products.filter((product) => product.featured).slice(0, 8);
  const sales = await salesQuantities();
  const sold = [...catalog.products]
    .filter((product) => (sales.get(product.id) ?? 0) > 0)
    .sort((a, b) => (sales.get(b.id) ?? 0) - (sales.get(a.id) ?? 0))
    .slice(0, 8);
  const newest = catalog.products.filter((product) => product.isNew).slice(0, 8);
  const sale = catalog.products.filter((product) => product.onSale).slice(0, 8);
  const story = copy[locale].about.split("\n\n")[0];
  const ribbon = programs.map((category) => publicCategoryLabel(category, locale));
  const loop = ribbon.length ? [...ribbon, ...ribbon] : [];
  const rail = catalog.products
    .filter((product) => product.images[0] && product.variants.some((variant) => variant.inStock))
    .slice(0, 8)
    .map((product) => ({
      slug: product.slug,
      name: product.name,
      priceMinor: product.priceMinor,
      image: product.images[0]?.src ?? null,
      alt: product.images[0]?.alt ?? product.name,
      variants: product.variants.map((variant) => ({ id: variant.id, size: variant.size, inStock: variant.inStock })),
    }));
  const banner = home.banners[0];
  const heroImage = banner?.desktopImage || "/media/home/home-hero.jpg?v=2";
  const heroMobile = banner?.mobileImage || heroImage;
  const heroTitle = locale === "en" ? banner?.titleEn || t("title") : banner?.titleSr || t("title");
  const heroText = locale === "en" ? banner?.descriptionEn || t("text") : banner?.descriptionSr || t("text");

  return (
    <>
      <section className="wrap pt-6">
        <div className="hero-stage">
          <img src={heroImage} alt="" className="hero-desktop" />
          <img src={heroMobile} alt="" className="hero-mobile" />
          <div className="hero-glass">
            {banner?.showLogo ? <p className="wordmark">ŽA—JO</p> : <p className="kicker">{company.city} · {company.founded}</p>}
            <h1 className="mt-4 max-w-xl text-4xl leading-[0.95] md:text-6xl">{heroTitle}</h1>
            <p className="mt-5 max-w-md text-[1.02rem] leading-7 text-muted">{heroText}</p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link className="btn" href="/proizvodi">{banner?.buttonTextSr && locale === "sr" ? banner.buttonTextSr : banner?.buttonTextEn && locale === "en" ? banner.buttonTextEn : t("cta")}</Link>
              <Link className="link-quiet" href="/po-meri">{t("secondary")}</Link>
            </div>
          </div>
          <ul className="hero-stats">
            <li>
              <strong>{company.founded}</strong>
              <span>{company.city}</span>
            </li>
            <li>
              <strong>{catalog.products.length}</strong>
              <span>{locale === "sr" ? "artikala" : "styles"}</span>
            </li>
            <li>
              <strong>{locale === "sr" ? "Pamuk" : "Cotton"}</strong>
              <span>{locale === "sr" ? "češljani program" : "combed cotton"}</span>
            </li>
          </ul>
        </div>
      </section>

      {loop.length ? (
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {loop.map((name, index) => <span key={`${name}-${index}`}>{name}</span>)}
          </div>
        </div>
      ) : null}

      <SockRail products={rail} locale={locale} commerce={catalog.commerce} />

      <section id="asortiman" className="wrap py-16">
        <p className="kicker">{locale === "sr" ? "Programi" : "Programmes"}</p>
        <h2 className="mt-3 text-4xl md:text-5xl">{t("categories")}</h2>
        <div className="collection-grid mt-8">
          {programs.map((category) => (
            <Link
              key={category.id}
              href={{ pathname: "/kategorija/[slug]", params: { slug: category.slug } }}
              className="category-tile group"
            >
              <img src={PROGRAM_ART[category.slug] || category.image || catalog.products.find((product) => product.categorySlugs.includes(category.slug))?.images[0]?.src || "/media/home/home-hero.jpg?v=2"} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/55 to-transparent" />
              <div className="absolute bottom-4 left-4 z-10">
                <h3 className="glass-label text-lg">{publicCategoryLabel(category, locale)}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="kicker">{locale === "sr" ? "Katalog" : "Catalog"}</p>
            <h2 className="mt-3 text-4xl md:text-5xl">{locale === "sr" ? "Izdvojeni proizvodi" : "Selected products"}</h2>
          </div>
          <Link href="/proizvodi" className="link-quiet text-sm">{t("cta")}</Link>
        </div>
        <FeaturedTabs
          locale={locale}
          commerce={catalog.commerce}
          tabs={[
            {
              id: "featured",
              label: locale === "sr" ? "Izdvajamo" : "Featured",
              products: productsForSlot(catalog.products, home.picks, "featured", featuredFallback),
            },
            {
              id: "bestsellers",
              label: locale === "sr" ? "Najprodavanije" : "Bestsellers",
              note: sold.length
                ? undefined
                : locale === "sr"
                  ? "Još nema dovoljno realizovanih porudžbina. Prikazani su ručno izdvojeni proizvodi."
                  : "There are not enough completed orders yet. Manually selected products are shown.",
              products: productsForSlot(catalog.products, home.picks, "bestsellers", sold.length ? sold : featuredFallback),
            },
            {
              id: "new",
              label: locale === "sr" ? "Novo u ponudi" : "New in the range",
              products: productsForSlot(catalog.products, home.picks, "new", newest),
            },
            {
              id: "sale",
              label: locale === "sr" ? "Akcije" : "Sale",
              products: productsForSlot(catalog.products, home.picks, "sale", sale),
            },
          ]}
        />
      </section>

      <section className="wrap py-10">
        <div className="band grid items-center gap-8 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-12">
          <div>
            <p className="kicker text-white/80">{locale === "sr" ? "Čarape po meri" : "Custom socks"}</p>
            <h2 className="mt-4 text-4xl text-white md:text-6xl">{locale === "sr" ? "Vaša ideja. Naše čarape." : "Your idea. Our socks."}</h2>
            <p className="mt-4 max-w-md leading-7 text-[#f4efe6]/80">
              {locale === "sr"
                ? "Izrada personalizovanih čarapa za kompanije, sportske klubove, udruženja i posebne prilike."
                : "Personalised socks for companies, sports clubs, associations and special occasions."}
            </p>
            <Link className="link-quiet mt-6 inline-block text-[#f4efe6]" href="/po-meri">{locale === "sr" ? "Kreirajte svoje čarape" : "Create your socks"}</Link>
          </div>
          <img src="/media/home/home-workshop.jpg?v=2" alt="" className="aspect-[5/4] w-full object-cover" />
        </div>
      </section>

      {home.packsOn ? (
        <section className="wrap py-10">
          <div className="band grid items-center gap-8 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-12">
            <div>
              <p className="kicker text-white/80">{locale === "sr" ? "Paketi" : "Packs"}</p>
              <h2 className="mt-4 text-4xl text-white md:text-6xl">{locale === "sr" ? "Napravi svoj paket." : "Build your pack."}</h2>
              <p className="mt-4 max-w-md leading-7 text-[#f4efe6]/80">
                {locale === "sr"
                  ? "Izaberite parove iz kataloga. Pogodnosti, sastav i ušteda prikazuju se dok je kampanja aktivna."
                  : "Choose pairs from the catalog. Benefits, contents and savings appear while a campaign is active."}
              </p>
              <Link className="link-quiet mt-6 inline-block text-[#f4efe6]" href="/paketi">{locale === "sr" ? "Kreiraj paket" : "Create a pack"}</Link>
            </div>
            <img src="/media/home/home-bundle.jpg?v=2" alt="" className="aspect-[5/4] w-full object-cover" />
          </div>
        </section>
      ) : null}

      <section className="wrap grid items-center gap-12 py-20 md:grid-cols-2">
        <figure className="hero-frame min-h-[460px]">
          <img src="/media/home/home-workshop.jpg?v=2" alt="" />
        </figure>
        <div>
          <p className="kicker">{locale === "sr" ? "Radionica" : "Workshop"}</p>
          <h2 className="mt-3 text-4xl md:text-5xl">{locale === "sr" ? "O nama i proizvodnja." : "About us and production."}</h2>
          <p className="mt-2 font-display text-3xl">{company.founded}</p>
          <p className="mt-5 leading-7 text-muted">{story}</p>
          <ul className="mt-8 grid gap-3">
            {t.raw("quality").map((item: string) => (
              <li key={item} className="border border-line px-4 py-3 text-sm">{item}</li>
            ))}
          </ul>
          <Link className="btn mt-8" href="/o-nama">{t("story")}</Link>
        </div>
      </section>

      {home.partners.length ? (
        <section className="wrap py-12">
          <p className="kicker">{locale === "sr" ? "Saradnja" : "Partners"}</p>
          <h2 className="mt-3 text-4xl">{locale === "sr" ? "Naši klijenti i partneri" : "Clients and partners"}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {home.partners.map((partner) => (
              <li key={partner.id} className="border border-line p-4">
                {partner.href ? <a href={partner.href}><img src={partner.logo!} alt={partner.name} /></a> : <img src={partner.logo!} alt={partner.name} />}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {home.testimonials.length ? (
        <section className="wrap py-12">
          <p className="kicker">{locale === "sr" ? "Kupci" : "Customers"}</p>
          <h2 className="mt-3 text-4xl">{locale === "sr" ? "Utisci kupaca" : "Customer notes"}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {home.testimonials.map((item) => (
              <blockquote key={item.id} className="border border-line p-5">
                <p>{locale === "en" && item.quoteEn ? item.quoteEn : item.quoteSr}</p>
                <footer className="mt-3 text-sm text-muted">{item.authorName}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      <section className="wrap py-16">
        <p className="kicker">{locale === "sr" ? "Kontakt" : "Contact"}</p>
        <h2 className="mt-3 text-4xl md:text-5xl">{locale === "sr" ? "Javite nam se." : "Get in touch."}</h2>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          {company.address}, {company.postalCode} {company.city}
          <br />
          {company.people.map((person) => `${person.name} ${person.phone}`).join(" · ")}
          <br />
          <a href={`mailto:${company.email}`}>{company.email}</a>
        </p>
        <Link className="btn mt-6" href="/kontakt">{locale === "sr" ? "Kontakt" : "Contact"}</Link>
      </section>
    </>
  );
}

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<div className="wrap py-20">…</div>}>
      <HomeContent params={params} />
    </Suspense>
  );
}
