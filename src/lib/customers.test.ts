import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupCustomers, normalizeEmail, previousCustomerStats, rankCustomers, realizedMinor, type CustomerOrder } from "./customers.ts";
import { colorDisplayName, compareSizes } from "./catalog-labels.ts";
import { customerOrderMail } from "./email-templates.ts";

function order(partial: Partial<CustomerOrder> & Pick<CustomerOrder, "id" | "email">): CustomerOrder {
  return {
    number: partial.id,
    customerName: "Ana",
    phone: "060000000",
    city: "Kruševac",
    channel: "retail",
    status: "placed",
    paymentStatus: "unpaid",
    goodsMinor: 10000,
    discountMinor: 0,
    shippingMinor: null,
    totalMinor: 10000,
    createdAt: new Date("2026-01-01"),
    itemQuantity: 1,
    refundedMinor: 0,
    ...partial,
  };
}

describe("customers", () => {
  it("normalizes email spacing and case", () => {
    assert.equal(normalizeEmail("  Ana@Zajo.RS "), "ana@zajo.rs");
  });

  it("links returning customers and ignores canceled turnover", () => {
    const orders = [
      order({ id: "1", email: "Ana@Shop.rs", createdAt: new Date("2026-01-01") }),
      order({ id: "2", email: " ana@shop.rs ", createdAt: new Date("2026-02-01"), goodsMinor: 20000, totalMinor: 20000 }),
      order({ id: "3", email: "ana@shop.rs", status: "canceled", createdAt: new Date("2026-03-01"), goodsMinor: 90000, totalMinor: 90000 }),
    ];
    const [customer] = groupCustomers(orders);
    assert.equal(customer?.orderCount, 2);
    assert.equal(customer?.realizedMinor, 30000);
    assert.equal(customer?.status, "returning");
    const previous = previousCustomerStats(orders, "2", "ANA@shop.rs");
    assert.equal(previous.existing, true);
    assert.equal(previous.previousCount, 1);
  });

  it("subtracts partial refunds and ranks by value", () => {
    const refunded = order({
      id: "r",
      email: "b@shop.rs",
      paymentStatus: "paid",
      totalMinor: 10000,
      refundedMinor: 2500,
    });
    assert.equal(realizedMinor(refunded), 7500);
    const ranked = rankCustomers(groupCustomers([
      order({ id: "a", email: "a@shop.rs", goodsMinor: 1000, totalMinor: 1000 }),
      refunded,
    ]), "value");
    assert.equal(ranked[0]?.email, "b@shop.rs");
  });
});

describe("catalog labels", () => {
  it("shows readable color names and numeric sizes", () => {
    assert.equal(colorDisplayName("bez", "bez", "sr"), "Bež");
    assert.equal(colorDisplayName("ljubicasta", "ljubicasta", "sr"), "Ljubičasta");
    assert.deepEqual(["10", "0", "8", "univerzalna", "35-38"].sort(compareSizes), ["0", "8", "10", "35-38", "univerzalna"]);
  });
});

describe("order mail", () => {
  it("includes order lines without inventing missing prices", () => {
    const mail = customerOrderMail({
      locale: "sr",
      number: "ZJ-2026-1001",
      createdAt: new Date("2026-12-23T10:00:00Z"),
      customerName: "Ana Anić",
      email: "ana@example.com",
      phone: "060000000",
      line1: "Ulica 1",
      city: "Kruševac",
      postalCode: "37000",
      paymentMethod: "cod",
      goodsMinor: 12000,
      discountMinor: 0,
      shippingMinor: null,
      totalMinor: 12000,
      totalKnown: false,
      items: [{ productName: "Crna sokna", size: "39-42", color: "crna", quantity: 2, unitPriceMinor: 6000, lineTotalMinor: 12000 }],
    });
    assert.match(mail.subject, /ZJ-2026-1001/);
    assert.match(mail.text, /Crna sokna/);
    assert.match(mail.html, /ŽA—JO/);
  });
});
