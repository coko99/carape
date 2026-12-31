import { company } from "@/content/copy";
import { formatRsd } from "@/lib/commerce";

export type OrderMailItem = {
  productName: string;
  size: string;
  color: string | null;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type OrderMailInput = {
  locale: "sr" | "en";
  number: string;
  createdAt: Date;
  customerName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  postalCode: string;
  paymentMethod: string;
  goodsMinor: number;
  discountMinor: number;
  shippingMinor: number | null;
  totalMinor: number;
  totalKnown: boolean;
  items: OrderMailItem[];
  returning?: boolean;
  previousCount?: number;
  adminUrl?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function money(minor: number, locale: "sr" | "en") {
  return formatRsd(minor, locale);
}

function paymentLabel(method: string, locale: "sr" | "en") {
  if (method === "bank_transfer") return locale === "sr" ? "Uplatnica" : "Bank transfer";
  return locale === "sr" ? "Pouzećem" : "Cash on delivery";
}

function shippingLabel(shippingMinor: number | null, locale: "sr" | "en") {
  if (shippingMinor == null) return locale === "sr" ? "Biće potvrđena" : "To be confirmed";
  return money(shippingMinor, locale);
}

function itemLines(items: OrderMailItem[], locale: "sr" | "en") {
  return items.map((item) => {
    const color = item.color ? `, ${item.color}` : "";
    return `${item.productName} · ${item.size}${color} × ${item.quantity} · ${money(item.unitPriceMinor, locale)} · ${money(item.lineTotalMinor, locale)}`;
  });
}

export function customerOrderMail(input: OrderMailInput) {
  const sr = input.locale === "sr";
  const subject = sr ? `ŽA-JO KOMERC — porudžbina ${input.number}` : `ŽA-JO KOMERC — order ${input.number}`;
  const address = [input.line1, input.line2, `${input.postalCode} ${input.city}`].filter(Boolean).join(", ");
  const text = [
    sr ? `Poštovani/a ${input.customerName},` : `Dear ${input.customerName},`,
    sr ? `Porudžbina ${input.number} je primljena.` : `Order ${input.number} has been received.`,
    `${sr ? "Datum" : "Date"}: ${input.createdAt.toISOString()}`,
    ...itemLines(input.items, input.locale),
    `${sr ? "Proizvodi" : "Goods"}: ${money(input.goodsMinor, input.locale)}`,
    `${sr ? "Popust" : "Discount"}: ${money(input.discountMinor, input.locale)}`,
    `${sr ? "Dostava" : "Delivery"}: ${shippingLabel(input.shippingMinor, input.locale)}`,
    input.totalKnown
      ? `${sr ? "Ukupno" : "Total"}: ${money(input.totalMinor, input.locale)}`
      : `${sr ? "Ukupno za proizvode" : "Goods total"}: ${money(input.totalMinor, input.locale)}`,
    `${sr ? "Adresa" : "Address"}: ${address}`,
    `${sr ? "Plaćanje" : "Payment"}: ${paymentLabel(input.paymentMethod, input.locale)}`,
    `${company.legalName}, ${company.address}, ${company.postalCode} ${company.city}`,
    company.email,
    company.people.map((person) => `${person.name} ${person.phone}`).join(" · "),
    sr ? "Ovo nije fiskalni račun." : "This is not a fiscal receipt.",
  ].join("\n");
  const rows = input.items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.productName)}</td><td>${escapeHtml(item.size)}</td><td>${escapeHtml(item.color ?? "—")}</td><td>${item.quantity}</td><td>${escapeHtml(money(item.unitPriceMinor, input.locale))}</td><td>${escapeHtml(money(item.lineTotalMinor, input.locale))}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="font-family:Segoe UI,sans-serif;color:#111;background:#fff;padding:24px">
    <p style="letter-spacing:.16em;text-transform:uppercase;color:#5c5c5c">ŽA—JO KOMERC</p>
    <h1 style="font-size:28px">${escapeHtml(subject)}</h1>
    <p>${sr ? "Porudžbina je primljena." : "Your order has been received."}</p>
    <p>${sr ? "Broj" : "Number"}: ${escapeHtml(input.number)}<br>${sr ? "Datum" : "Date"}: ${escapeHtml(input.createdAt.toISOString())}</p>
    <table cellpadding="8" cellspacing="0" border="1" style="border-collapse:collapse;border-color:#e7e7e7;width:100%">
      <thead><tr><th>${sr ? "Proizvod" : "Product"}</th><th>${sr ? "Veličina" : "Size"}</th><th>${sr ? "Boja" : "Colour"}</th><th>${sr ? "Količina" : "Qty"}</th><th>${sr ? "Cena" : "Price"}</th><th>${sr ? "Iznos" : "Line"}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p>${sr ? "Proizvodi" : "Goods"}: ${escapeHtml(money(input.goodsMinor, input.locale))}<br>
    ${sr ? "Popust" : "Discount"}: ${escapeHtml(money(input.discountMinor, input.locale))}<br>
    ${sr ? "Dostava" : "Delivery"}: ${escapeHtml(shippingLabel(input.shippingMinor, input.locale))}<br>
    ${sr ? "Ukupno" : "Total"}: ${escapeHtml(money(input.totalMinor, input.locale))}</p>
    <p>${sr ? "Adresa dostave" : "Delivery address"}: ${escapeHtml(address)}<br>
    ${sr ? "Plaćanje" : "Payment"}: ${escapeHtml(paymentLabel(input.paymentMethod, input.locale))}</p>
    <p>${escapeHtml(company.legalName)}<br>${escapeHtml(company.address)}, ${escapeHtml(company.postalCode)} ${escapeHtml(company.city)}<br>${escapeHtml(company.email)}</p>
    <p>${sr ? "Ovo nije fiskalni račun." : "This is not a fiscal receipt."}</p>
  </body></html>`;
  return { subject, text, html };
}

export function adminOrderMail(input: OrderMailInput) {
  const sr = true;
  const customerKind = input.returning
    ? `Postojeći kupac · ${input.previousCount ?? 0} prethodnih porudžbina`
    : "Novi kupac";
  const subject = `Nova porudžbina ${input.number}`;
  const text = [
    `Nova porudžbina ${input.number}`,
    customerKind,
    `${input.customerName} · ${input.email} · ${input.phone}`,
    `${input.line1}, ${input.postalCode} ${input.city}`,
    ...itemLines(input.items, "sr"),
    `Ukupno: ${money(input.totalMinor, "sr")}`,
    input.adminUrl ? `Administracija: ${input.adminUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const html = `<!doctype html><html><body style="font-family:Segoe UI,sans-serif;color:#111;padding:24px">
    <p style="letter-spacing:.16em;text-transform:uppercase;color:#5c5c5c">ŽA—JO KOMERC</p>
    <h1>${escapeHtml(subject)}</h1>
    <p>${escapeHtml(customerKind)}</p>
    <p>${escapeHtml(input.customerName)} · ${escapeHtml(input.email)} · ${escapeHtml(input.phone)}<br>
    ${escapeHtml(input.line1)}, ${escapeHtml(input.postalCode)} ${escapeHtml(input.city)}</p>
    <pre>${escapeHtml(itemLines(input.items, "sr").join("\n"))}</pre>
    <p>Ukupno: ${escapeHtml(money(input.totalMinor, "sr"))}</p>
    ${input.adminUrl ? `<p><a href="${escapeHtml(input.adminUrl)}">Otvori porudžbinu u administraciji</a></p>` : ""}
  </body></html>`;
  return { subject, text, html, locale: sr };
}
