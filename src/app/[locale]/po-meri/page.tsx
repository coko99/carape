import { headers } from "next/headers";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { takeLocale } from "@/i18n/locale";
import { InquiryForm } from "@/components/inquiry-form";
import { DesignStudio } from "@/components/design-studio";
import { getDb } from "@/db";
import { designProjects } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { designModels } from "@/server/features";
import { homepageContent } from "@/server/home";

async function Body({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const sr = locale === "sr";
  let models: Awaited<ReturnType<typeof designModels>> = [];
  let mine: (typeof designProjects.$inferSelect)[] = [];
  let email = "";
  try {
    models = await designModels();
    const session = await (await getAuth()).api.getSession({ headers: await headers() });
    email = session?.user.email ?? "";
    const db = await getDb();
    mine = session && db ? await db.select().from(designProjects).where(eq(designProjects.email, session.user.email)) : [];
  } catch {
    models = [];
  }
  const home = await homepageContent();
  return (
    <div className="wrap py-12">
      <p className="kicker">{sr ? "Personalizacija" : "Personalisation"}</p>
      <h1 className="mt-3 text-5xl md:text-6xl">{sr ? "Čarape po meri" : "Custom socks"}</h1>
      <p className="mt-4 max-w-2xl leading-7">
        {sr
          ? "Izrada čarapa sa logotipom kompanije, grbom sportskog kluba, natpisom, posebnim dezenom ili personalizovanom porukom. Upit nije automatska porudžbina iz kataloga."
          : "Socks with a company logo, club crest, lettering, a special pattern or a personal message. An enquiry is not a catalog order."}
      </p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {(sr
          ? ["Logotip kompanije", "Grb sportskog kluba", "Natpis", "Poseban dezen", "Personalizovana poruka"]
          : ["Company logo", "Sports club crest", "Lettering", "Special pattern", "Personal message"]
        ).map((item) => (
          <li key={item} className="border border-line px-4 py-3">{item}</li>
        ))}
      </ul>
      <p className="mt-6 max-w-2xl text-sm text-muted">
        {sr
          ? "Tehnike izrade potvrđujemo uz svaki upit. Pošaljite logo ili dizajn i javićemo šta je moguće izraditi."
          : "Production techniques are confirmed with each enquiry. Send a logo or design and we will say what can be made."}
      </p>

      <section className="mt-12">
        <h2 className="text-3xl">{sr ? "Konfigurator" : "Configurator"}</h2>
        <p className="mt-2 max-w-2xl text-muted">{sr ? "Prikaz je ilustracija. Pošaljite upit za ponudu." : "The preview is an illustration. Send an enquiry for a quote."}</p>
        {models.length === 0 ? (
          <p className="mt-6">{sr ? "Modeli za konfigurator biće prikazani kada ih proizvođač unese." : "Configurator models appear after the maker enters them."}</p>
        ) : (
          <div className="mt-6"><DesignStudio models={models} email={email} /></div>
        )}
        {mine.length ? (
          <ul className="mt-6">{mine.map((project) => <li key={project.id}>{project.modelName} · {project.status} · {project.quantity}</li>)}</ul>
        ) : null}
      </section>

      {home.works.length ? (
        <section className="mt-12">
          <h2 className="text-3xl">{sr ? "Realizovani radovi" : "Completed work"}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {home.works.map((work) => (
              <article key={work.id} className="border border-line p-4">
                {work.image ? <img src={work.image} alt="" className="mb-3 aspect-[4/5] w-full object-cover" /> : null}
                <h3>{locale === "en" && work.titleEn ? work.titleEn : work.titleSr}</h3>
                <p className="mt-2 text-sm text-muted">{locale === "en" && work.descriptionEn ? work.descriptionEn : work.descriptionSr}</p>
                {work.clientApproved && work.clientName ? <p className="mt-2 text-sm">{work.clientName}</p> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl">{sr ? "Pošaljite upit" : "Send an enquiry"}</h2>
        <InquiryForm locale={locale} type="custom" />
      </section>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<div className="wrap py-16">…</div>}>
      <Body params={params} />
    </Suspense>
  );
}
