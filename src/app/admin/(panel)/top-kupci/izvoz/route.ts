import { requireStaff } from "@/server/admin";
import { topCustomers } from "@/server/customers";
import type { RankMetric } from "@/lib/customers";

export async function GET(request: Request) {
  await requireStaff("customers");
  const url = new URL(request.url);
  const metric = (["value", "orders", "items", "average"].includes(url.searchParams.get("metric") ?? "") ? url.searchParams.get("metric") : "value") as RankMetric;
  const channel = url.searchParams.get("channel") === "wholesale" || url.searchParams.get("channel") === "retail" ? url.searchParams.get("channel") as "retail" | "wholesale" : "all";
  const limit = [10, 20, 50].includes(Number(url.searchParams.get("limit"))) ? Number(url.searchParams.get("limit")) : 10;
  const rows = await topCustomers({
    metric,
    period: url.searchParams.get("period") || "all",
    from: url.searchParams.get("from") || undefined,
    to: url.searchParams.get("to") || undefined,
    channel,
    limit,
  });
  const header = "rang,ime,email,porudzbine,artikli,promet,prosek,kanal";
  const lines = rows.map((customer, index) =>
    [index + 1, customer.name, customer.email, customer.orderCount, customer.itemCount, customer.realizedMinor, customer.averageMinor, customer.wholesale ? "veleprodaja" : "maloprodaja"].join(","),
  );
  return new Response([header, ...lines].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=top-kupci.csv" },
  });
}
