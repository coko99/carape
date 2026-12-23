import { desc } from "drizzle-orm";
import { requireDb } from "@/db";
import { orderItems, orders, payments } from "@/db/schema";
import { requireStaff } from "@/server/admin";
import {
  groupCustomers,
  inPeriod,
  periodBounds,
  previousCustomerStats,
  rankCustomers,
  type CustomerOrder,
  type RankMetric,
} from "@/lib/customers";

async function loadOrders(): Promise<CustomerOrder[]> {
  const db = await requireDb();
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const items = await db.select().from(orderItems);
  const pays = await db.select().from(payments);
  return rows.map((order) => ({
    id: order.id,
    number: order.number,
    email: order.email,
    customerName: order.customerName,
    phone: order.phone,
    city: order.city,
    channel: order.channel,
    status: order.status,
    paymentStatus: order.paymentStatus,
    goodsMinor: order.goodsMinor,
    discountMinor: order.discountMinor,
    shippingMinor: order.shippingMinor,
    totalMinor: order.totalMinor,
    createdAt: order.createdAt,
    itemQuantity: items.filter((item) => item.orderId === order.id).reduce((sum, item) => sum + item.quantity, 0),
    refundedMinor: pays.filter((payment) => payment.orderId === order.id).reduce((sum, payment) => sum + payment.refundedMinor, 0),
  }));
}

export async function listCustomers(query?: string) {
  await requireStaff("customers.read");
  const customers = groupCustomers(await loadOrders());
  const needle = (query ?? "").trim().toLowerCase();
  if (!needle) return customers.sort((a, b) => b.lastOrderAt.getTime() - a.lastOrderAt.getTime());
  return customers.filter((customer) =>
    [customer.name, customer.email, customer.phone, customer.city, ...customer.orders.map((order) => order.number)]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
}

export async function getCustomer(key: string) {
  await requireStaff("customers.read");
  return groupCustomers(await loadOrders()).find((customer) => customer.key === decodeURIComponent(key).trim().toLowerCase()) ?? null;
}

export async function orderCustomerContext(orderId: string) {
  await requireStaff("orders");
  const all = await loadOrders();
  const current = all.find((order) => order.id === orderId);
  if (!current) return null;
  return { order: current, ...previousCustomerStats(all, orderId, current.email), key: current.email.trim().toLowerCase() };
}

export async function topCustomers(input: {
  metric: RankMetric;
  period: string;
  from?: string;
  to?: string;
  channel: "retail" | "wholesale" | "all";
  limit: number;
}) {
  await requireStaff("customers");
  const bounds = periodBounds(input.period, new Date(), input.from, input.to);
  const ordersInRange = (await loadOrders()).filter((order) => inPeriod(order.createdAt, bounds.from, bounds.to));
  const grouped = groupCustomers(ordersInRange).filter((customer) => {
    if (input.channel === "all") return true;
    return input.channel === "wholesale" ? customer.wholesale : !customer.wholesale;
  });
  return rankCustomers(grouped, input.metric).slice(0, input.limit);
}

export async function customerDashboard() {
  await requireStaff("dashboard");
  const customers = groupCustomers(await loadOrders());
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  return {
    total: customers.length,
    newcomers: customers.filter((customer) => customer.firstOrderAt >= monthStart).length,
    returning: customers.filter((customer) => customer.status === "returning").length,
    average: (() => {
      const orders = customers.reduce((sum, customer) => sum + customer.orderCount, 0);
      const realized = customers.reduce((sum, customer) => sum + customer.realizedMinor, 0);
      return orders ? Math.round(realized / orders) : 0;
    })(),
    top: rankCustomers(customers, "value").slice(0, 5),
  };
}
