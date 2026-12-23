import { notFound } from "next/navigation";
import { formatDate, formatRsd } from "@/lib/commerce";
import { getCustomer } from "@/server/customers";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const customer = await getCustomer(key);
  if (!customer) notFound();
  return (
    <div className="admin-page">
      <h1>{customer.name}</h1>
      <p>{customer.email} · {customer.phone} · {customer.city}</p>
      <p>Prva porudžbina: {formatDate(customer.firstOrderAt)} · Poslednja: {formatDate(customer.lastOrderAt)}</p>
      <p>Porudžbine: {customer.orderCount} · Promet: {formatRsd(customer.realizedMinor)} · Prosek: {formatRsd(customer.averageMinor)}</p>
      <h2 className="mt-8 text-2xl">Istorija</h2>
      <ul className="mt-3 divide-y divide-line">
        {customer.orders.map((order) => (
          <li key={order.id} className="py-2">
            <a href={`/admin/porudzbine/${order.id}`}>{order.number}</a> · {order.status} · {formatRsd(order.totalMinor)} · {formatDate(order.createdAt)}
          </li>
        ))}
      </ul>
    </div>
  );
}
