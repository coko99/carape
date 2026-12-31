import { redirect } from "next/navigation";
import { takeLocale } from "@/i18n/locale";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  redirect(locale === "en" ? "/en/custom" : "/po-meri");
}
