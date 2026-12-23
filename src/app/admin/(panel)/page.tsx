import { formatRsd } from "@/lib/commerce";
import { dashboardData } from "@/server/admin";
import { customerDashboard } from "@/server/customers";
import { can } from "@/lib/commerce";
import { requireStaff } from "@/server/admin";

export default async function Page() {
  const { role } = await requireStaff("dashboard");
  const data = await dashboardData();
  const customers = can(role, "customers.read") ? await customerDashboard() : null;
  const cards = [
    ["Danas", String(data.today)],
    ["7 dana", String(data.week)],
    ["Mesec", String(data.month)],
    ["Bruto proizvodi", formatRsd(data.gross)],
    ["Povraćaji", formatRsd(data.refunds)],
    ["Neto", formatRsd(data.net)],
    ["Prosek", formatRsd(data.average)],
    ["Zaliha bez broja", String(data.unverifiedStock[0]?.count ?? 0)],
  ];
  return (
    <>
      <h1 className="text-4xl">Pregled</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Neto = plaćene porudžbine (status plaćanja paid ili refunded, bez otkazanih) minus iznos refundiranih porudžbina.
        Konverzija se ne prikazuje jer analitika nije povezana.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <article key={label} className="border border-line bg-paper-2 p-4">
            <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
            <p className="mt-2 text-2xl">{value}</p>
          </article>
        ))}
      </div>
      {customers ? (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <article className="border border-line bg-paper-2 p-4"><p className="text-xs uppercase tracking-wider text-muted">Kupci</p><p className="mt-2 text-2xl">{customers.total}</p></article>
            <article className="border border-line bg-paper-2 p-4"><p className="text-xs uppercase tracking-wider text-muted">Novi kupci</p><p className="mt-2 text-2xl">{customers.newcomers}</p></article>
            <article className="border border-line bg-paper-2 p-4"><p className="text-xs uppercase tracking-wider text-muted">Ponovljena kupovina</p><p className="mt-2 text-2xl">{customers.returning}</p></article>
            <article className="border border-line bg-paper-2 p-4"><p className="text-xs uppercase tracking-wider text-muted">Prosek porudžbine</p><p className="mt-2 text-2xl">{formatRsd(customers.average)}</p></article>
          </div>
          <h2 className="mt-10 text-2xl">TOP 5 kupaca</h2>
          <ol className="mt-3 grid gap-2">
            {customers.top.map((customer) => (
              <li key={customer.key}><a href={`/admin/kupci/${encodeURIComponent(customer.key)}`}>{customer.name}</a> · {formatRsd(customer.realizedMinor)}</li>
            ))}
            {customers.top.length === 0 ? <li>Još nema kupaca.</li> : null}
          </ol>
        </>
      ) : null}
      <h2 className="mt-10 text-2xl">Poslednje porudžbine</h2>
      <ul className="mt-3 divide-y divide-line">
        {data.recent.map((order) => (
          <li key={order.id} className="flex justify-between py-2">
            <a href={`/admin/porudzbine/${order.id}`}>{order.number}</a>
            <span>{order.status} · {formatRsd(order.totalMinor)}</span>
          </li>
        ))}
        {data.recent.length === 0 ? <li>Nema porudžbina.</li> : null}
      </ul>
    </>
  );
}
