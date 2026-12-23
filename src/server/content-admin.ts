"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireDb } from "@/db";
import { homepageBanners, homepagePicks, partners, realizedWorks, testimonials } from "@/db/schema";
import { requireStaff } from "@/server/admin";

function refresh() {
  revalidatePath("/", "layout");
}

function text(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

export async function saveBanner(formData: FormData) {
  await requireStaff("content");
  const db = await requireDb();
  const id = text(formData.get("id")) || crypto.randomUUID();
  const desktopImage = text(formData.get("desktopImage"));
  const titleSr = text(formData.get("titleSr"));
  if (!desktopImage || !titleSr) redirect("/admin/pocetna?greska=Baner%20tra%C5%BEi%20sliku%20i%20naslov.");
  const values = {
    desktopImage,
    mobileImage: text(formData.get("mobileImage")) || null,
    titleSr,
    titleEn: text(formData.get("titleEn")) || null,
    descriptionSr: text(formData.get("descriptionSr")) || null,
    descriptionEn: text(formData.get("descriptionEn")) || null,
    showLogo: formData.get("showLogo") === "on",
    buttonTextSr: text(formData.get("buttonTextSr")) || null,
    buttonTextEn: text(formData.get("buttonTextEn")) || null,
    buttonHref: text(formData.get("buttonHref")) || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
    active: formData.get("active") === "on",
    updatedAt: new Date(),
  };
  const [existing] = await db.select().from(homepageBanners).where(eq(homepageBanners.id, id));
  if (existing) await db.update(homepageBanners).set(values).where(eq(homepageBanners.id, id));
  else await db.insert(homepageBanners).values({ id, ...values, createdAt: new Date() });
  refresh();
  redirect("/admin/pocetna?poruka=Baner%20je%20sa%C4%8Duvan.");
}

export async function savePartner(formData: FormData) {
  await requireStaff("content");
  const db = await requireDb();
  const name = text(formData.get("name"));
  if (!name) redirect("/admin/pocetna?greska=Unesite%20naziv%20partnera.");
  await db.insert(partners).values({
    id: crypto.randomUUID(),
    name,
    logo: text(formData.get("logo")) || null,
    href: text(formData.get("href")) || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
    active: formData.get("active") === "on",
  });
  refresh();
  redirect("/admin/pocetna?poruka=Partner%20je%20sa%C4%8Duvan.");
}

export async function saveTestimonial(formData: FormData) {
  await requireStaff("content");
  const db = await requireDb();
  const authorName = text(formData.get("authorName"));
  const quoteSr = text(formData.get("quoteSr"));
  if (!authorName || !quoteSr) redirect("/admin/pocetna?greska=Utisak%20tra%C5%BEi%20ime%20i%20tekst.");
  await db.insert(testimonials).values({
    id: crypto.randomUUID(),
    authorName,
    quoteSr,
    quoteEn: text(formData.get("quoteEn")) || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
    active: formData.get("active") === "on",
    approved: formData.get("approved") === "on",
  });
  refresh();
  redirect("/admin/pocetna?poruka=Utisak%20je%20sa%C4%8Duvan.");
}

export async function savePick(formData: FormData) {
  await requireStaff("content");
  const db = await requireDb();
  const slot = text(formData.get("slot"));
  const productId = text(formData.get("productId"));
  if (!slot || !productId) redirect("/admin/pocetna?greska=Izaberite%20proizvod.");
  await db.insert(homepagePicks).values({
    id: crypto.randomUUID(),
    slot,
    productId,
    sortOrder: Number(formData.get("sortOrder")) || 0,
  }).onConflictDoNothing();
  refresh();
  redirect("/admin/pocetna?poruka=Izdvojeni%20proizvod%20je%20sa%C4%8Duvan.");
}

export async function saveWork(formData: FormData) {
  await requireStaff("content");
  const db = await requireDb();
  const titleSr = text(formData.get("titleSr"));
  if (!titleSr) redirect("/admin/pocetna?greska=Unesite%20naslov%20rada.");
  await db.insert(realizedWorks).values({
    id: crypto.randomUUID(),
    titleSr,
    titleEn: text(formData.get("titleEn")) || null,
    descriptionSr: text(formData.get("descriptionSr")) || null,
    descriptionEn: text(formData.get("descriptionEn")) || null,
    image: text(formData.get("image")) || null,
    clientName: text(formData.get("clientName")) || null,
    clientLogo: text(formData.get("clientLogo")) || null,
    clientApproved: formData.get("clientApproved") === "on",
    sortOrder: Number(formData.get("sortOrder")) || 0,
    published: formData.get("published") === "on",
  });
  refresh();
  redirect("/admin/pocetna?poruka=Rad%20je%20sa%C4%8Duvan.");
}
