"use client";

import { useEffect } from "react";

export function ShopMemory() {
  useEffect(() => {
    sessionStorage.setItem("zajo-shop", `${window.location.pathname}${window.location.search}`);
  }, []);
  return null;
}

export function ShopBackLink({ locale }: { locale: "sr" | "en" }) {
  return (
    <a
      className="link-quiet text-sm"
      href={locale === "en" ? "/en/products" : "/proizvodi"}
      onClick={(event) => {
        const saved = sessionStorage.getItem("zajo-shop");
        if (saved) {
          event.preventDefault();
          window.location.href = saved;
        }
      }}
    >
      {locale === "sr" ? "Nazad u prodavnicu" : "Back to shop"}
    </a>
  );
}
