"use client";

import { useState } from "react";
import { ProductGrid } from "@/components/product-card";
import type { ProductDTO } from "@/lib/catalog";

export function FeaturedTabs({
  locale,
  commerce,
  tabs,
}: {
  locale: "sr" | "en";
  commerce: boolean;
  tabs: { id: string; label: string; note?: string; products: ProductDTO[] }[];
}) {
  const available = tabs.filter((tab) => tab.products.length > 0);
  const [active, setActive] = useState(available[0]?.id ?? "");
  const current = available.find((tab) => tab.id === active) ?? available[0];
  if (!current) return null;
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {available.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`page-pill ${tab.id === current.id ? "is-current" : ""}`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <ProductGrid products={current.products} locale={locale} commerce={commerce} />
      {current.note ? <p className="mt-4 max-w-2xl text-sm text-muted">{current.note}</p> : null}
    </div>
  );
}
