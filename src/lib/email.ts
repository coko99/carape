import { Resend } from "resend";
import { and, eq } from "drizzle-orm";
import { requireDb } from "@/db";
import { emailOutbox } from "@/db/schema";

export function adminInbox() {
  return process.env.ADMIN_EMAIL || process.env.ORDERS_EMAIL || "";
}

export function mailFrom() {
  return process.env.EMAIL_FROM || process.env.SMTP_FROM || "";
}

async function alreadyQueued(relatedId: string | undefined, template: string) {
  if (!relatedId) return false;
  if (!template.startsWith("order_placed")) return false;
  const db = await requireDb();
  const rows = await db
    .select({ id: emailOutbox.id, status: emailOutbox.status })
    .from(emailOutbox)
    .where(and(eq(emailOutbox.relatedId, relatedId), eq(emailOutbox.template, template)));
  return rows.some((row) => row.status === "sent" || row.status === "queued");
}

async function writeOutbox(row: {
  id: string;
  to: string;
  template: string;
  subject: string;
  body: string;
  html?: string;
  status: string;
  error?: string | null;
  relatedId?: string;
}) {
  const db = await requireDb();
  await db.insert(emailOutbox).values({
    id: row.id,
    toAddress: row.to,
    template: row.template,
    subject: row.subject,
    body: row.body,
    html: row.html ?? null,
    status: row.status,
    error: row.error ?? null,
    relatedId: row.relatedId,
  });
}

async function sendSmtp(input: { to: string; subject: string; text: string; html?: string; from: string }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) throw new Error("SMTP is not fully configured");
  const { createTransport } = await import("nodemailer");
  const transporter = createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  await transporter.sendMail({
    from: input.from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
}

export async function sendTransactional(input: {
  to: string;
  template: string;
  subject: string;
  body: string;
  html?: string;
  relatedId?: string;
  allowDuplicate?: boolean;
}) {
  const id = crypto.randomUUID();
  try {
    if (!input.allowDuplicate && (await alreadyQueued(input.relatedId, input.template))) {
      return { id, delivered: false as const, status: "duplicate_skipped" as const };
    }
  } catch {
    // Outbox lookup must not block the caller after an order is saved.
  }

  const from = mailFrom();
  const apiKey = process.env.RESEND_API_KEY;
  const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && from);

  if ((!apiKey || !from) && !smtpReady) {
    try {
      await writeOutbox({
        id,
        to: input.to,
        template: input.template,
        subject: input.subject,
        body: input.body,
        html: input.html,
        status: "skipped_unconfigured",
        error: "Mail provider is not configured",
        relatedId: input.relatedId,
      });
    } catch (error) {
      console.error(error);
    }
    return { id, delivered: false as const, status: "skipped_unconfigured" as const };
  }

  try {
    if (apiKey && from) {
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        text: input.body,
        html: input.html,
      });
      await writeOutbox({
        id,
        to: input.to,
        template: input.template,
        subject: input.subject,
        body: input.body,
        html: input.html,
        status: result.error ? "failed" : "sent",
        error: result.error ? result.error.message : null,
        relatedId: input.relatedId,
      });
      return { id, delivered: !result.error, status: result.error ? "failed" : "sent" };
    }
    await sendSmtp({ to: input.to, subject: input.subject, text: input.body, html: input.html, from });
    await writeOutbox({
      id,
      to: input.to,
      template: input.template,
      subject: input.subject,
      body: input.body,
      html: input.html,
      status: "sent",
      relatedId: input.relatedId,
    });
    return { id, delivered: true as const, status: "sent" as const };
  } catch (error) {
    try {
      await writeOutbox({
        id,
        to: input.to,
        template: input.template,
        subject: input.subject,
        body: input.body,
        html: input.html,
        status: "failed",
        error: error instanceof Error ? error.message : "send failed",
        relatedId: input.relatedId,
      });
    } catch (outboxError) {
      console.error(outboxError);
    }
    return { id, delivered: false as const, status: "failed" as const };
  }
}
