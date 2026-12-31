const COLOR_NAMES: Record<string, { sr: string; en: string }> = {
  bez: { sr: "Bež", en: "Beige" },
  ljubicasta: { sr: "Ljubičasta", en: "Purple" },
  sarena: { sr: "Šarena", en: "Multicolour" },
  narandzasta: { sr: "Narandžasta", en: "Orange" },
  bela: { sr: "Bela", en: "White" },
  crna: { sr: "Crna", en: "Black" },
  siva: { sr: "Siva", en: "Grey" },
  teget: { sr: "Teget", en: "Navy" },
  plava: { sr: "Plava", en: "Blue" },
  braon: { sr: "Braon", en: "Brown" },
  crvena: { sr: "Crvena", en: "Red" },
  roze: { sr: "Roze", en: "Pink" },
  zelena: { sr: "Zelena", en: "Green" },
  bordo: { sr: "Bordo", en: "Burgundy" },
};

export function colorDisplayName(slug: string, storedName: string | null | undefined, locale: "sr" | "en") {
  const mapped = COLOR_NAMES[slug];
  if (mapped) return locale === "en" ? mapped.en : mapped.sr;
  if (storedName && storedName !== slug) return storedName;
  return slug;
}

function sizeParts(label: string) {
  if (label === "univerzalna") return { kind: 2, start: Number.POSITIVE_INFINITY, end: Number.POSITIVE_INFINITY };
  const range = label.match(/^(\d+)\s*[-–]\s*(\d+)$/);
  if (range) return { kind: 1, start: Number(range[1]), end: Number(range[2]) };
  if (/^\d+$/.test(label)) return { kind: 0, start: Number(label), end: Number(label) };
  return { kind: 3, start: Number.POSITIVE_INFINITY, end: Number.POSITIVE_INFINITY };
}

export function compareSizes(a: string, b: string) {
  const left = sizeParts(a);
  const right = sizeParts(b);
  return left.kind - right.kind || left.start - right.start || left.end - right.end || a.localeCompare(b, "sr");
}

export function sizeDisplayName(label: string, locale: "sr" | "en") {
  if (label === "univerzalna") return locale === "en" ? "One size" : "Univerzalna";
  return label;
}

export function sortSizeLabels(labels: string[]) {
  return [...labels].sort(compareSizes);
}
