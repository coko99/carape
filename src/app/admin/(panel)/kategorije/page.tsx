import { createCategory, listCategoriesAdmin, saveCategory } from "@/server/catalog-admin";

export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ greska?: string; poruka?: string }> }) {
  const notice = await searchParams;
  const categories = await listCategoriesAdmin();
  const roots = categories.filter((category) => !category.parentId);
  const children = (parentId: string) => categories.filter((category) => category.parentId === parentId);

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <h1>Kategorije</h1>
          <p>Naziv, slug, SEO, nadređena kategorija, redosled, vidljivost i slika. Prazne potkategorije ostaju u administraciji, a na sajtu se skrivaju dok nemaju proizvode.</p>
        </div>
      </header>
      {notice.greska ? <p className="admin-note bad">{notice.greska}</p> : null}
      {notice.poruka ? <p className="admin-note">{notice.poruka}</p> : null}

      <form className="admin-panel" action={createCategory}>
        <h2>Nova kategorija</h2>
        <div className="admin-form-grid">
          <label className="field"><span>Naziv</span><input name="name" required /></label>
          <label className="field"><span>Naziv na engleskom</span><input name="nameEn" /></label>
          <label className="field"><span>Slug</span><input name="slug" /></label>
          <label className="field">
            <span>Unutar</span>
            <select name="parent" defaultValue="">
              <option value="">Glavna kategorija</option>
              {roots.map((category) => <option key={category.id} value={category.id}>{category.nameSr}</option>)}
            </select>
          </label>
          <label className="field"><span>Redosled</span><input name="sort" type="number" defaultValue={0} /></label>
          <label className="field"><span>Slika</span><input name="file" type="file" accept="image/*" /></label>
        </div>
        <label className="field"><span>Opis</span><textarea name="description" rows={2} /></label>
        <label className="field"><span>Opis na engleskom</span><textarea name="descriptionEn" rows={2} /></label>
        <label className="field"><span>SEO naslov</span><input name="seoTitle" /></label>
        <label className="field"><span>Meta opis</span><textarea name="seoDescription" rows={2} /></label>
        <button className="btn" type="submit">Dodaj kategoriju</button>
      </form>

      <div className="admin-categories">
        {roots.map((root) => (
          <section key={root.id} className="admin-panel">
            <CategoryForm category={root} roots={roots} />
            <div className="admin-subcategories">
              {children(root.id).map((category) => <CategoryForm key={category.id} category={category} roots={roots} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function CategoryForm({
  category,
  roots,
}: {
  category: Awaited<ReturnType<typeof listCategoriesAdmin>>[number];
  roots: Awaited<ReturnType<typeof listCategoriesAdmin>>;
}) {
  return (
    <form className="admin-category" action={saveCategory}>
      <input type="hidden" name="id" value={category.id} />
      {category.image ? <img src={category.image} alt="" /> : <span className="admin-photo-empty">Nema slike</span>}
      <div className="admin-category-fields">
        <label className="field"><span>Naziv</span><input name="name" required defaultValue={category.nameSr} /></label>
        <label className="field"><span>Naziv na engleskom</span><input name="nameEn" defaultValue={category.nameEn ?? ""} /></label>
        <label className="field"><span>Slug</span><input name="slug" required defaultValue={category.slug} /></label>
        <label className="field">
          <span>Nadređena</span>
          <select name="parent" defaultValue={category.parentId ?? ""}>
            <option value="">Glavna kategorija</option>
            {roots.filter((root) => root.id !== category.id).map((root) => <option key={root.id} value={root.id}>{root.nameSr}</option>)}
          </select>
        </label>
        <label className="field"><span>Redosled</span><input name="sort" type="number" defaultValue={category.sortOrder} /></label>
        <label className="field">
          <span>Status</span>
          <select name="status" defaultValue={category.status === "draft" ? "draft" : "published"}>
            <option value="published">Objavljena</option>
            <option value="draft">Skrivena</option>
          </select>
        </label>
        <label className="field admin-span"><span>Opis</span><textarea name="description" rows={2} defaultValue={category.descriptionSr} /></label>
        <label className="field admin-span"><span>Opis na engleskom</span><textarea name="descriptionEn" rows={2} defaultValue={category.descriptionEn ?? ""} /></label>
        <label className="field"><span>SEO naslov</span><input name="seoTitle" defaultValue={category.seoTitleSr ?? ""} /></label>
        <label className="field"><span>SEO naslov EN</span><input name="seoTitleEn" defaultValue={category.seoTitleEn ?? ""} /></label>
        <label className="field admin-span"><span>Meta opis</span><textarea name="seoDescription" rows={2} defaultValue={category.seoDescriptionSr ?? ""} /></label>
        <label className="field admin-span"><span>Meta opis EN</span><textarea name="seoDescriptionEn" rows={2} defaultValue={category.seoDescriptionEn ?? ""} /></label>
        <label className="field"><span>Nova slika</span><input name="file" type="file" accept="image/*" /></label>
        <div className="admin-row-actions">
          <small>{category.productCount} artikala</small>
          <button className="btn" type="submit">Sačuvaj</button>
        </div>
      </div>
    </form>
  );
}
