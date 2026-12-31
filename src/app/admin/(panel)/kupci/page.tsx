import { formatDate, formatRsd } from "@/lib/commerce";
import { listCustomers } from "@/server/customers";

export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const customers = await listCustomers(q);
  return (
    <div className="admin-page">
      <h1>Kupci</h1>
      <form className="mt-4 flex gap-2">
        <input name="q" defaultValue={q ?? ""} placeholder="Ime, telefon, email ili broj porudžbine" />
        <button className="btn" type="submit">Traži</button>
      </form>
      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="py-2">Kupac</th><th>Kontakt</th><th>Grad</th><th>Porudžbine</th><th>Promet</th><th>Prosek</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.key} className="border-b border-line">
              <td className="py-2"><a href={`/admin/kupci/${encodeURIComponent(customer.key)}`}>{customer.name}</a></td>
              <td>{customer.email}<br />{customer.phone}</td>
              <td>{customer.city}</td>
              <td>{customer.orderCount}<br />{formatDate(customer.firstOrderAt)} – {formatDate(customer.lastOrderAt)}</td>
              <td>{formatRsd(customer.realizedMinor)}</td>
              <td>{formatRsd(customer.averageMinor)}</td>
              <td>{customer.status === "returning" ? "Ponovljen" : "Novi"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 ? <p className="mt-4">Nema kupaca za ovaj izbor.</p> : null}
    </div>
  );
}
