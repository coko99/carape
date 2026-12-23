"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

export type MenuProgram = {
  slug: string;
  label: string;
  children: { slug: string; label: string }[];
};

export function MegaMenu({
  shopLabel,
  viewAll,
  programs,
  extras,
}: {
  shopLabel: string;
  viewAll: string;
  programs: MenuProgram[];
  extras: { href: "/proizvodi" | "/najtrazenije" | "/snizenje" | "/paketi"; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  function close() {
    setOpen(false);
    setPinned(false);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, []);

  return (
    <div
      ref={root}
      className="mega-root"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
    >
      <button
        type="button"
        className="nav-link bg-transparent"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (pinned) close();
          else {
            setPinned(true);
            setOpen(true);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {shopLabel}
      </button>
      {open ? (
        <div id={panelId} className="mega-panel" role="region" aria-label={shopLabel}>
          <div className="mega-grid">
            {programs.map((program) => (
              <div key={program.slug}>
                <Link className="mega-title" href={{ pathname: "/kategorija/[slug]", params: { slug: program.slug } }}>
                  {program.label}
                </Link>
                <ul>
                  {program.children.map((child) => (
                    <li key={child.slug}>
                      <Link href={{ pathname: "/kategorija/[slug]", params: { slug: child.slug } }}>{child.label}</Link>
                    </li>
                  ))}
                </ul>
                <Link className="mega-all" href={{ pathname: "/kategorija/[slug]", params: { slug: program.slug } }}>
                  {viewAll}
                </Link>
              </div>
            ))}
          </div>
          <div className="mega-extras">
            {extras.map((item) => (
              <Link key={item.href} href={item.href}>{item.label}</Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
