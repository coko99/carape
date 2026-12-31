"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { MenuProgram } from "@/components/mega-menu";

export function MobileNav({
  labels,
  programs,
}: {
  labels: {
    home: string;
    shop: string;
    about: string;
    custom: string;
    wholesale: string;
    contact: string;
    menu: string;
    viewAll: string;
    search: string;
    language: string;
    otherLocale: "sr" | "en";
  };
  programs: MenuProgram[];
}) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="lg:hidden">
      <button type="button" className="nav-link bg-transparent" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {labels.menu}
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-full z-50 max-h-[80vh] overflow-auto border-b border-line bg-paper-2 px-4 py-5 pb-24 shadow-lg">
          <div className="grid gap-3">
            <Link href="/" onClick={() => setOpen(false)}>{labels.home}</Link>
            <Link href="/proizvodi" onClick={() => setOpen(false)}>{labels.shop}</Link>
            {programs.map((program) => (
              <div key={program.slug} className="border-t border-line pt-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-between bg-transparent py-1 text-left"
                  aria-expanded={expanded === program.slug}
                  onClick={() => setExpanded((value) => (value === program.slug ? null : program.slug))}
                >
                  {program.label}
                  <span>{expanded === program.slug ? "−" : "+"}</span>
                </button>
                {expanded === program.slug ? (
                  <div className="grid gap-2 py-2 pl-3 text-sm">
                    <Link href={{ pathname: "/kategorija/[slug]", params: { slug: program.slug } }} onClick={() => setOpen(false)}>
                      {labels.viewAll}
                    </Link>
                    {program.children.map((child) => (
                      <Link key={child.slug} href={{ pathname: "/kategorija/[slug]", params: { slug: child.slug } }} onClick={() => setOpen(false)}>
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            <Link href="/po-meri" onClick={() => setOpen(false)}>{labels.custom}</Link>
            <Link href="/veleprodaja" onClick={() => setOpen(false)}>{labels.wholesale}</Link>
            <Link href="/o-nama" onClick={() => setOpen(false)}>{labels.about}</Link>
            <Link href="/kontakt" onClick={() => setOpen(false)}>{labels.contact}</Link>
            <Link href="/pretraga" onClick={() => setOpen(false)}>{labels.search}</Link>
            <Link href="/" locale={labels.otherLocale} onClick={() => setOpen(false)}>{labels.language}</Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
