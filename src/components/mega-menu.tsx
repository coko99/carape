"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

export type MenuProgram = {
  slug: string;
  label: string;
  children: { slug: string; label: string }[];
};

const CLOSE_DELAY_MS = 180;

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
  const closeTimer = useRef<number | null>(null);

  function cancelClose() {
    if (closeTimer.current != null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function close() {
    cancelClose();
    setOpen(false);
    setPinned(false);
  }

  function openMenu() {
    cancelClose();
    setOpen(true);
  }

  function scheduleClose() {
    if (pinned) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setOpen(false);
    }, CLOSE_DELAY_MS);
  }

  useEffect(() => {
    function closeNow() {
      if (closeTimer.current != null) {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      setOpen(false);
      setPinned(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeNow();
    }
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) closeNow();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, []);

  return (
    <div
      ref={root}
      className="mega-root"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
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
            openMenu();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        {shopLabel}
      </button>
      {open ? (
        <>
          <div className="mega-bridge" aria-hidden="true" />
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
        </>
      ) : null}
    </div>
  );
}
