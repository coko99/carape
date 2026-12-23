import { readFileSync } from "node:fs";
import path from "node:path";

type ImageRecord = {
  sourceSrc?: string;
  src?: string;
  file?: string;
  ok?: boolean;
};

let localBySource: Map<string, string> | null = null;

function localFilesBySource() {
  if (localBySource) return localBySource;
  const images = JSON.parse(
    readFileSync(path.join(process.cwd(), "data", "migration", "images.json"), "utf8"),
  ) as ImageRecord[];
  localBySource = new Map();
  for (const image of images) {
    const source = image.sourceSrc || image.src;
    if (image.ok && image.file && source) localBySource.set(source, image.file);
  }
  return localBySource;
}

export function localCatalogImage(src: string) {
  if (!src.startsWith("http")) return src;
  return localFilesBySource().get(src) ?? src;
}
