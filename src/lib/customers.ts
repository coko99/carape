export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export type CustomerOrder = {
  id: string;
  number: string;
  email: string;
  customerName: string;
  phone: string;
  city: string;
  channel: string;
  status: string;
  paymentStatus: string;
  goodsMinor: number;
  discountMinor: number;
  shippingMinor: number | null;
  totalMinor: number;
  createdAt: Date;
  itemQuantity: number;
  refundedMinor: number;
};

export function isCountedOrder(order: Pick<CustomerOrder, "status" | "paymentStatus" | "refundedMinor" | "totalMinor">) {
  if (order.status === "canceled") return false;
  if (order.paymentStatus === "failed") return false;
  if (order.paymentStatus === "refunded" && order.refundedMinor >= order.totalMinor) return false;
  return true;
}

export function realizedMinor(order: CustomerOrder) {
  if (!isCountedOrder(order)) return 0;
  const paid = order.paymentStatus === "paid" || order.paymentStatus === "partially_refunded" || order.paymentStatus === "refunded";
  const base = paid ? order.totalMinor : Math.max(0, order.goodsMinor - order.discountMinor);
  return Math.max(0, base - order.refundedMinor);
}

export type CustomerRecord = {
  key: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  firstOrderAt: Date;
  lastOrderAt: Date;
  orderCount: number;
  realizedMinor: number;
  averageMinor: number;
  itemCount: number;
  wholesale: boolean;
  status: "new" | "returning";
  orders: CustomerOrder[];
};

export function groupCustomers(orders: CustomerOrder[]): CustomerRecord[] {
  const groups = new Map<string, CustomerOrder[]>();
  for (const order of orders) {
    const key = normalizeEmail(order.email);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }
  return [...groups.entries()].map(([key, rows]) => {
    const sorted = [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const counted = sorted.filter(isCountedOrder);
    const realized = counted.reduce((sum, order) => sum + realizedMinor(order), 0);
    const latest = sorted[sorted.length - 1]!;
    return {
      key,
      email: key,
      name: latest.customerName,
      phone: latest.phone,
      city: latest.city,
      firstOrderAt: sorted[0]!.createdAt,
      lastOrderAt: latest.createdAt,
      orderCount: counted.length,
      realizedMinor: realized,
      averageMinor: counted.length ? Math.round(realized / counted.length) : 0,
      itemCount: counted.reduce((sum, order) => sum + order.itemQuantity, 0),
      wholesale: counted.some((order) => order.channel === "wholesale"),
      status: counted.length > 1 ? "returning" : "new",
      orders: [...sorted].reverse(),
    };
  });
}

export type RankMetric = "value" | "orders" | "items" | "average";

export function rankCustomers(customers: CustomerRecord[], metric: RankMetric) {
  return [...customers].sort((a, b) => {
    if (metric === "orders") return b.orderCount - a.orderCount || b.realizedMinor - a.realizedMinor;
    if (metric === "items") return b.itemCount - a.itemCount || b.realizedMinor - a.realizedMinor;
    if (metric === "average") return b.averageMinor - a.averageMinor || b.realizedMinor - a.realizedMinor;
    return b.realizedMinor - a.realizedMinor || b.orderCount - a.orderCount;
  });
}

export function inPeriod(date: Date, from: Date | null, to: Date | null) {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

export function periodBounds(kind: string, now = new Date(), customFrom?: string, customTo?: string) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (kind === "today") return { from: start, to: now };
  if (kind === "7d") return { from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), to: now };
  if (kind === "30d") return { from: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), to: now };
  if (kind === "month") return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
  if (kind === "year") return { from: new Date(now.getFullYear(), 0, 1), to: now };
  if (kind === "custom") {
    const from = customFrom ? new Date(`${customFrom}T00:00:00`) : null;
    const to = customTo ? new Date(`${customTo}T23:59:59`) : null;
    return { from, to };
  }
  return { from: null, to: null };
}

export function previousCustomerStats(orders: CustomerOrder[], currentOrderId: string, email: string) {
  const key = normalizeEmail(email);
  const previous = orders.filter((order) => order.id !== currentOrderId && normalizeEmail(order.email) === key);
  const counted = previous.filter(isCountedOrder);
  return {
    existing: previous.length > 0,
    previousCount: counted.length,
    previousTurnoverMinor: counted.reduce((sum, order) => sum + realizedMinor(order), 0),
    lastPurchaseAt: counted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]?.createdAt ?? null,
  };
}
