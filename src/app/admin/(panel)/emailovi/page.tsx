import { desc } from "drizzle-orm";
import { requireDb } from "@/db";
import { emailOutbox } from "@/db/schema";
import { requireStaff } from "@/server/admin";
import { sendTransactional } from "@/lib/email";
import { revalidatePath } from "next/cache";

export const instant = false;

export default async function Page() {
  await requireStaff("orders");
  const db = await requireDb();
  const rows = await db.select().from(emailOutbox).orderBy(desc(emailOutbox.createdAt));
  return (
    <div className="admin-page">
      <h1>Emailovi</h1>
      <p>Evidencija poruka. Ponovno slanje ne pravi novu porudžbinu.</p>
      <ul className="mt-6 divide-y divide-line">
        {rows.map((row) => (
          <li key={row.id} className="py-3">
            <p>{row.createdAt.toISOString()} · {row.template} · {row.toAddress} · {row.status}</p>
            <p className="text-sm text-muted">{row.subject}</p>
            {row.error ? <p className="text-sm">{row.error}</p> : null}
            {row.status === "failed" || row.status === "skipped_unconfigured" ? (
              <form
                action={async () => {
                  "use server";
                  await requireStaff("orders");
                  await sendTransactional({
                    to: row.toAddress,
                    template: row.template,
                    subject: row.subject,
                    body: row.body,
                    html: row.html ?? undefined,
                    relatedId: row.relatedId ?? undefined,
                    allowDuplicate: true,
                  });
                  revalidatePath("/admin/emailovi");
                }}
              >
                <button className="btn mt-2" type="submit">Pošalji ponovo</button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
      {rows.length === 0 ? <p>Još nema poruka u evidenciji.</p> : null}
    </div>
  );
}
