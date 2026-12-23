import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { company } from "@/content/copy";

export async function SiteFooter({ locale }: { locale: "sr" | "en" }) {
  setRequestLocale(locale);
  const t = await getTranslations();
  const sr = locale === "sr";
  return (
    <footer className="site-footer">
      <div className="wrap grid gap-10 py-16 md:grid-cols-4">
        <div>
          <p className="wordmark">ŽA—JO</p>
          <p className="mt-4 text-sm leading-6 text-muted">
            {company.address}, {company.postalCode} {company.city}
            <br />
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </p>
          <ul className="mt-3 text-sm leading-6 text-muted">
            {company.people.map((person) => (
              <li key={person.phone}>
                {person.name} · <a href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex gap-4 text-sm">
            <a href={company.facebook}>Facebook</a>
            <a href={company.instagram}>Instagram</a>
          </p>
        </div>
        <div className="grid content-start gap-2 text-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{t("nav.shop")}</p>
          <Link href="/proizvodi">{sr ? "Svi proizvodi" : "All products"}</Link>
          <Link href="/najtrazenije">{sr ? "Najprodavanije" : "Bestsellers"}</Link>
          <Link href="/snizenje">{sr ? "Akcije" : "Sale"}</Link>
          <Link href="/paketi">{sr ? "Paketi čarapa" : "Sock packs"}</Link>
          <Link href="/veleprodaja">{t("nav.wholesale")}</Link>
        </div>
        <div className="grid content-start gap-2 text-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{sr ? "O nama" : "About"}</p>
          <Link href="/o-nama">{sr ? "O nama" : "About"}</Link>
          <Link href="/po-meri">{sr ? "Čarape po meri" : "Custom socks"}</Link>
          <Link href="/kontakt">{t("nav.contact")}</Link>
        </div>
        <div className="grid content-start gap-2 text-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{sr ? "Podrška" : "Support"}</p>
          <Link href="/dostava">{sr ? "Dostava" : "Delivery"}</Link>
          <Link href="/reklamacije">{sr ? "Reklamacije" : "Returns"}</Link>
          <Link href="/privatnost">{sr ? "Privatnost" : "Privacy"}</Link>
          <Link href="/uslovi">{sr ? "Uslovi kupovine" : "Terms"}</Link>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-3 border-t border-line py-4 text-xs text-muted">
        <p>© 2026 {company.shortName}</p>
        <p>{company.people.map((person) => `${person.name} ${person.phone}`).join(" · ")}</p>
      </div>
    </footer>
  );
}
