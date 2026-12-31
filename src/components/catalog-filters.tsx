"use client";

import { useMemo, useState } from "react";
import { formatRsd } from "@/lib/commerce";
import { sizeDisplayName } from "@/lib/catalog-labels";

type ColorOption = { slug: string; name: string; hex: string | null };
type SizeOption = { label: string; available: boolean };
type CategoryOption = { slug: string; label: string; parentSlug: string | null };

export function CatalogFilters({
  colors,
  sizes,
  categories,
  selected,
  bounds,
  total,
  resetHref,
  locale,
}: {
  colors: ColorOption[];
  sizes: SizeOption[];
  categories: CategoryOption[];
  selected: {
    q?: string;
    colors: string[];
    sizes: string[];
    category?: string;
    subcategory?: string;
    min?: number;
    max?: number;
    available?: boolean;
    sale?: boolean;
    availableSizes?: boolean;
    sort?: string;
  };
  bounds: { min: number; max: number };
  total: number;
  resetHref: string;
  locale: "sr" | "en";
}) {
  const sr = locale === "sr";
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(selected.min != null ? String(selected.min / 100) : "");
  const [max, setMax] = useState(selected.max != null ? String(selected.max / 100) : "");
  const [category, setCategory] = useState(selected.category ?? "");
  const [count, setCount] = useState(total);
  const [baseline, setBaseline] = useState(total);
  if (baseline !== total) {
    setBaseline(total);
    setCount(total);
  }
  const [suggestions, setSuggestions] = useState<{ name: string; slug: string; priceMinor: number; image: string | null }[]>([]);
  const roots = categories.filter((item) => !item.parentSlug);
  const children = useMemo(
    () => categories.filter((item) => item.parentSlug && (!category || item.parentSlug === category)),
    [categories, category],
  );
  const active =
    selected.colors.length +
    selected.sizes.length +
    (selected.category ? 1 : 0) +
    (selected.subcategory ? 1 : 0) +
    (selected.min != null || selected.max != null ? 1 : 0) +
    (selected.available ? 1 : 0) +
    (selected.sale ? 1 : 0) +
    (selected.q ? 1 : 0);
  const low = Math.floor(bounds.min / 100);
  const high = Math.ceil(bounds.max / 100);

  async function preview(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string" && value !== "") params.append(key, value);
    }
    params.delete("page");
    const response = await fetch(`/api/pretraga?${params.toString()}`);
    if (!response.ok) return;
    const payload = (await response.json()) as { total: number; suggestions: typeof suggestions };
    setCount(payload.total);
    const query = String(params.get("q") ?? "");
    setSuggestions(query.trim().length >= 2 ? payload.suggestions ?? [] : []);
  }

  return (
    <div>
      <button type="button" className="btn filter-toggle sticky top-20 z-20 mb-4 md:hidden" aria-expanded={open} aria-controls="filteri" onClick={() => setOpen(true)}>
        {sr ? "Filteri" : "Filters"}{active ? ` (${active})` : ""}
      </button>
      <form
        id="filteri"
        method="get"
        className={`${open ? "fixed inset-0 z-50 overflow-auto bg-paper p-4" : "hidden"} md:static md:block md:glass-panel md:p-4`}
        onChange={(event) => preview(event.currentTarget)}
      >
        <div className="mb-4 flex items-center justify-between md:hidden">
          <h2 className="text-2xl">{sr ? "Filteri" : "Filters"}</h2>
          <button type="button" className="underline" onClick={() => setOpen(false)}>{sr ? "Zatvori" : "Close"}</button>
        </div>
        <div className="grid gap-6">
          <label className="field relative">
            <span>{sr ? "Pretraga" : "Search"}</span>
            <input name="q" defaultValue={selected.q ?? ""} placeholder={sr ? "Naziv, boja, veličina" : "Name, colour, size"} autoComplete="off" />
            {suggestions.length ? (
              <ul className="absolute z-10 mt-1 w-full border border-line bg-paper">
                {suggestions.map((item) => (
                  <li key={item.slug}>
                    <a className="flex items-center gap-2 px-2 py-2 no-underline" href={locale === "en" ? `/en/product/${item.slug}` : `/proizvod/${item.slug}`}>
                      {item.image ? <img src={item.image} alt="" className="h-10 w-10 object-cover" /> : null}
                      <span>{item.name}<br /><span className="text-muted">{formatRsd(item.priceMinor, locale)}</span></span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </label>
          <label className="field">
            <span>{sr ? "Kategorija" : "Category"}</span>
            <select
              name="kategorija"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                const form = event.currentTarget.form;
                const sub = form?.elements.namedItem("potkategorija");
                if (sub instanceof HTMLSelectElement) sub.value = "";
              }}
            >
              <option value="">{sr ? "Sve" : "All"}</option>
              {roots.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{sr ? "Potkategorija" : "Subcategory"}</span>
            <select name="potkategorija" defaultValue={selected.subcategory ?? ""}>
              <option value="">{sr ? "Sve" : "All"}</option>
              {children.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}
            </select>
          </label>
          <details open className="border-t border-line pt-4">
            <summary className="cursor-pointer">{sr ? "Veličina" : "Size"}</summary>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((size) => (
                <label key={size.label} className={size.available ? "" : "opacity-40"}>
                  <input className="peer sr-only" type="checkbox" name="velicina" value={size.label} defaultChecked={selected.sizes.includes(size.label)} />
                  <span className="inline-block border border-line px-3 py-2 peer-checked:border-ink peer-checked:bg-paper-2">{sizeDisplayName(size.label, locale)}</span>
                </label>
              ))}
            </div>
          </details>
          <details open className="border-t border-line pt-4">
            <summary className="cursor-pointer">{sr ? "Boja" : "Colour"}</summary>
            {colors.length === 0 ? <p className="mt-2 text-sm text-muted">{sr ? "Boje trenutno nisu dostupne za ovaj izbor." : "No colours are available for this selection."}</p> : (
              <div className="mt-3 flex flex-wrap gap-2">
                {colors.map((color) => (
                  <label key={color.slug} className="grid justify-items-center gap-1 text-xs has-[:checked]:outline has-[:checked]:outline-offset-2">
                    <input className="sr-only" type="checkbox" name="boja" value={color.slug} defaultChecked={selected.colors.includes(color.slug)} />
                    <span className="block h-8 w-8 rounded-full border border-line" style={{ background: color.hex ?? "transparent" }} />
                    {color.name}
                  </label>
                ))}
              </div>
            )}
          </details>
          <details open className="border-t border-line pt-4">
            <summary className="cursor-pointer">{sr ? "Cena" : "Price"}</summary>
            <p className="mt-2 text-sm text-muted">{sr ? "Cena" : "Price"}: {formatRsd(bounds.min, locale)} – {formatRsd(bounds.max, locale)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="field"><span>{sr ? "Od" : "From"}</span><input name="min" inputMode="numeric" value={min} onChange={(event) => setMin(event.target.value)} /></label>
              <label className="field"><span>{sr ? "Do" : "To"}</span><input name="max" inputMode="numeric" value={max} onChange={(event) => setMax(event.target.value)} /></label>
            </div>
            <input className="mt-3 w-full" type="range" min={low} max={high || low} value={min || String(low)} aria-label={sr ? "Najniža cena" : "Lowest price"} onChange={(event) => setMin(event.target.value)} />
            <input className="mt-2 w-full" type="range" min={low} max={high || low} value={max || String(high)} aria-label={sr ? "Najviša cena" : "Highest price"} onChange={(event) => setMax(event.target.value)} />
          </details>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" name="available" value="1" defaultChecked={selected.available} />
            {sr ? "Dostupnost" : "Availability"}
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" name="sale" value="1" defaultChecked={selected.sale} />
            {sr ? "Akcije" : "Sale"}
          </label>
          <label className="field">
            <span>{sr ? "Redosled" : "Sort"}</span>
            <select name="sort" defaultValue={selected.sort ?? "featured"}>
              <option value="featured">{sr ? "Preporučeno" : "Featured"}</option>
              <option value="newest">{sr ? "Najnovije" : "Newest"}</option>
              <option value="price-asc">{sr ? "Cena: od najniže" : "Price: low to high"}</option>
              <option value="price-desc">{sr ? "Cena: od najviše" : "Price: high to low"}</option>
              <option value="popular">{sr ? "Najprodavanije" : "Bestsellers"}</option>
              <option value="name">{sr ? "Naziv: A–Š" : "Name: A–Z"}</option>
              <option value="name-desc">{sr ? "Naziv: Š–A" : "Name: Z–A"}</option>
            </select>
          </label>
          <button className="btn" type="submit">{sr ? "Prikaži rezultate" : "Show results"} ({count})</button>
          <a className="text-sm underline" href={resetHref}>{sr ? "Poništi filtere" : "Reset filters"}</a>
        </div>
      </form>
    </div>
  );
}
