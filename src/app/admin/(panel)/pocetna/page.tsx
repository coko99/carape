import { requireDb } from "@/db";
import { homepageBanners, homepagePicks, partners, realizedWorks, testimonials } from "@/db/schema";
import { requireStaff } from "@/server/admin";
import { saveBanner, savePartner, savePick, saveTestimonial, saveWork } from "@/server/content-admin";
import { publishedProductOptions } from "@/server/home";

export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ greska?: string; poruka?: string }> }) {
  await requireStaff("content");
  const notice = await searchParams;
  const db = await requireDb();
  const banners = await db.select().from(homepageBanners);
  const partnerRows = await db.select().from(partners);
  const quotes = await db.select().from(testimonials);
  const picks = await db.select().from(homepagePicks);
  const works = await db.select().from(realizedWorks);
  const products = await publishedProductOptions();
  return (
    <div className="admin-page">
      <h1>Početna strana</h1>
      <p>Baneri, izdvojeni proizvodi, partneri i utisci. Partneri i utisci se na sajtu prikazuju samo kada postoje aktivni i odobreni unosi.</p>
      {notice.greska ? <p className="admin-note bad">{notice.greska}</p> : null}
      {notice.poruka ? <p className="admin-note">{notice.poruka}</p> : null}

      <form className="admin-panel" action={saveBanner}>
        <h2>Baner</h2>
        <label className="field"><span>Desktop slika</span><input name="desktopImage" required placeholder="/media/home/home-hero.jpg" /></label>
        <label className="field"><span>Mobilna slika</span><input name="mobileImage" /></label>
        <label className="field"><span>Naslov</span><input name="titleSr" required /></label>
        <label className="field"><span>Naslov EN</span><input name="titleEn" /></label>
        <label className="field"><span>Opis</span><textarea name="descriptionSr" rows={2} /></label>
        <label className="field"><span>Opis EN</span><textarea name="descriptionEn" rows={2} /></label>
        <label className="field"><span>Tekst dugmeta</span><input name="buttonTextSr" /></label>
        <label className="field"><span>Tekst dugmeta EN</span><input name="buttonTextEn" /></label>
        <label className="field"><span>Link dugmeta</span><input name="buttonHref" placeholder="/proizvodi" /></label>
        <label className="field"><span>Redosled</span><input name="sortOrder" type="number" defaultValue={0} /></label>
        <label><input type="checkbox" name="showLogo" /> Prikaži logo</label>
        <label><input type="checkbox" name="active" defaultChecked /> Aktivan</label>
        <button className="btn" type="submit">Sačuvaj baner</button>
      </form>
      <ul>{banners.map((banner) => <li key={banner.id}>{banner.titleSr} · {banner.active ? "aktivan" : "skriven"}</li>)}</ul>

      <form className="admin-panel" action={savePick}>
        <h2>Izdvojeni proizvodi</h2>
        <label className="field">
          <span>Prikaz</span>
          <select name="slot">
            <option value="featured">Izdvajamo</option>
            <option value="bestsellers">Najprodavanije</option>
            <option value="new">Novo u ponudi</option>
            <option value="sale">Akcije</option>
          </select>
        </label>
        <label className="field">
          <span>Proizvod</span>
          <select name="productId">
            {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
          </select>
        </label>
        <button className="btn" type="submit">Dodaj</button>
      </form>
      <ul>{picks.map((pick) => <li key={pick.id}>{pick.slot} · {pick.productId}</li>)}</ul>

      <form className="admin-panel" action={savePartner}>
        <h2>Partner</h2>
        <label className="field"><span>Naziv</span><input name="name" required /></label>
        <label className="field"><span>Logo</span><input name="logo" /></label>
        <label className="field"><span>Link</span><input name="href" /></label>
        <label><input type="checkbox" name="active" /> Aktivan</label>
        <button className="btn" type="submit">Sačuvaj partnera</button>
      </form>
      <ul>{partnerRows.map((partner) => <li key={partner.id}>{partner.name}</li>)}</ul>

      <form className="admin-panel" action={saveTestimonial}>
        <h2>Utisak kupca</h2>
        <label className="field"><span>Ime</span><input name="authorName" required /></label>
        <label className="field"><span>Tekst</span><textarea name="quoteSr" required rows={3} /></label>
        <label className="field"><span>Tekst EN</span><textarea name="quoteEn" rows={3} /></label>
        <label><input type="checkbox" name="approved" /> Odobreno za objavu</label>
        <label><input type="checkbox" name="active" /> Aktivan</label>
        <button className="btn" type="submit">Sačuvaj utisak</button>
      </form>
      <ul>{quotes.map((quote) => <li key={quote.id}>{quote.authorName}</li>)}</ul>

      <form className="admin-panel" action={saveWork}>
        <h2>Realizovani rad</h2>
        <label className="field"><span>Naslov</span><input name="titleSr" required /></label>
        <label className="field"><span>Naslov EN</span><input name="titleEn" /></label>
        <label className="field"><span>Opis</span><textarea name="descriptionSr" rows={2} /></label>
        <label className="field"><span>Slika</span><input name="image" /></label>
        <label className="field"><span>Klijent</span><input name="clientName" /></label>
        <label><input type="checkbox" name="clientApproved" /> Klijent odobren za prikaz</label>
        <label><input type="checkbox" name="published" /> Objavljen</label>
        <button className="btn" type="submit">Sačuvaj rad</button>
      </form>
      <ul>{works.map((work) => <li key={work.id}>{work.titleSr}</li>)}</ul>
    </div>
  );
}
