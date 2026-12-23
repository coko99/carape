import { formatRsd } from "@/lib/commerce";
import { topCustomers } from "@/server/customers";
import type { RankMetric } from "@/lib/customers";

export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ metric?: string; period?: string; from?: string; to?: string; channel?: string; limit?: string }>;
}) {
  const query = await searchParams;
  const metric = (["value", "orders", "items", "average"].includes(query.metric ?? "") ? query.metric : "value") as RankMetric;
  const period = query.period || "all";
  const channel = query.channel === "wholesale" || query.channel === "retail" ? query.channel : "all";
  const limit = [10, 20, 50].includes(Number(query.limit)) ? Number(query.limit) : 10;
  const rows = await topCustomers({ metric, period, from: query.from, to: query.to, channel, limit });
  const exportHref = `/admin/top-kupci/izvoz?metric=${metric}&period=${period}&channel=${channel}&limit=${limit}${query.from ? `&from=${query.from}` : ""}${query.to ? `&to=${query.to}` : ""}`;
  return (
    <div className="admin-page">
      <h1>Top kupci</h1>
      <form className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="field"><span>Rang</span>
          <select name="metric" defaultValue={metric}>
            <option value="value">Ukupna vrednost</option>
            <option value="orders">Broj porudžbina</option>
            <option value="items">Broj artikala</option>
            <option value="average">Prosečna vrednost</option>
          </select>
        </label>
        <label className="field"><span>Period</span>
          <select name="period" defaultValue={period}>
            <option value="today">Danas</option>
            <option value="7d">Poslednjih 7 dana</option>
            <option value="30d">Poslednjih 30 dana</option>
            <option value="month">Ovaj mesec</option>
            <option value="year">Ova godina</option>
            <option value="all">Sve vreme</option>
            <option value="custom">Prilagođeni period</option>
          </select>
        </label>
        <label className="field"><span>Kanal</span>
          <select name="channel" defaultValue={channel}>
            <option value="all">Svi</option>
            <option value="retail">Maloprodaja</option>
            <option value="wholesale">Veleprodaja</option>
          </select>
        </label>
        <label className="field"><span>Prikaz</span>
          <select name="limit" defaultValue={String(limit)}>
            <option value="10">TOP 10</option>
            <option value="20">TOP 20</option>
            <option value="50">TOP 50</option>
          </select>
        </label>
        <label className="field"><span>Od</span><input type="date" name="from" defaultValue={query.from} /></label>
        <label className="field"><span>Do</span><input type="date" name="to" defaultValue={query.to} /></label>
        <button className="btn" type="submit">Prikaži</button>
      </form>
      <p className="mt-4"><a href={exportHref}>Izvezi CSV</a></p>
      <ol className="mt-4 grid gap-2">
        {rows.map((customer, index) => (
          <li key={customer.key}>
            {index + 1}. <a href={`/admin/kupci/${encodeURIComponent(customer.key)}`}>{customer.name}</a> · {customer.orderCount} · {formatRsd(customer.realizedMinor)}
          </li>
        ))}
      </ol>
      {rows.length === 0 ? <p>Nema kupaca u ovom periodu.</p> : null}
    </div>
  );
}
