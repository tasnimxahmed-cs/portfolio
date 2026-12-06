"use server";

import { createHash } from "node:crypto";

import { headers } from "next/headers";

import { site } from "#content";
import { type ContactInput, type ContactState, contactSchema, type FieldName, topicLabel } from "@/lib/contact";
import { CONTACT_FROM, contactTransport, turnstileSecret } from "@/lib/env";
import { contactLimiters, VISITOR_LIMIT } from "@/lib/rate-limit";

const FIELDS: FieldName[] = ["name", "email", "company", "role", "group", "song", "voicing", "deadline", "budget", "message"];

const EMAIL_ME = `Email me at ${site.email}.`;
const ERRORS = {
  notConnected: `The form isn't connected yet. ${EMAIL_ME}`,
  botCheck: "The bot check didn't finish. Wait for the check mark, then send again.",
  visitorLimit: `That's ${VISITOR_LIMIT.max} messages in the last hour, the limit for now. Try again later, or ${EMAIL_ME.toLowerCase()}`,
  dailyCap: `The form has reached its daily limit. ${EMAIL_ME}`,
  delivery: `Your message didn't send. Try again, or ${EMAIL_ME.toLowerCase()}`,
};

/**
 * Contact form server action. Order matters: cheap checks first, and the
 * global daily cap is spent only when an email is about to go out.
 */
export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = Object.fromEntries(
    FIELDS.map((f) => [f, typeof formData.get(f) === "string" ? String(formData.get(f)) : ""]),
  ) as Record<FieldName, string>;

  // 1. Honeypot: people never see this field, bots fill it. Pretend it worked.
  if (String(formData.get("website") ?? "").trim()) return { status: "success" };

  // 2. Validation.
  const parsed = contactSchema.safeParse({ ...values, topic: formData.get("topic") });
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as FieldName;
      if (FIELDS.includes(field)) fieldErrors[field] ??= issue.message;
    }
    return { status: "error", fieldErrors, values };
  }

  const transport = contactTransport();
  const secret = turnstileSecret();
  if (transport.kind === "missing" || !secret) {
    console.error("Contact form is missing env vars:", [
      ...(transport.kind === "missing" ? transport.missing : []),
      ...(secret ? [] : ["TURNSTILE_SECRET_KEY"]),
    ]);
    return { status: "error", formError: ERRORS.notConnected, values };
  }

  const ip = await clientIp();

  // 3. Bot check.
  if (!(await verifyTurnstile(secret, String(formData.get("cf-turnstile-response") ?? ""), ip))) {
    return { status: "error", formError: ERRORS.botCheck, values };
  }

  // 4–5. Rate limits: per visitor, then the global daily cap.
  const limiters = contactLimiters();
  const visitorKey = createHash("sha256").update(ip ?? "unknown").digest("hex").slice(0, 32);
  if (!(await limiters.visitor.limit(visitorKey)).success) {
    return { status: "error", formError: ERRORS.visitorLimit, values };
  }
  if (!(await limiters.daily.limit("all")).success) {
    return { status: "error", formError: ERRORS.dailyCap, values };
  }

  // 6. Delivery.
  const message = parsed.data;
  if (transport.kind === "log") {
    console.info(`Contact form (log transport): ${topicLabel(message.topic)} from ${message.name}`);
    return { status: "success" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${transport.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [transport.to],
        reply_to: message.email,
        subject: `${topicLabel(message.topic)}: ${message.name}`,
        text: plainText(message),
        html: html(message),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Resend rejected the contact email:", res.status, await res.text());
      return { status: "error", formError: ERRORS.delivery, values };
    }
  } catch (error) {
    console.error("Contact email failed:", error);
    return { status: "error", formError: ERRORS.delivery, values };
  }
  return { status: "success" };
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || undefined;
}

async function verifyTurnstile(secret: string, token: string, ip?: string) {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8_000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("Turnstile verification failed:", error);
    return false;
  }
}

/** The submitted fields as label/value rows, in form order, skipping empty optional ones. */
function rows(m: ContactInput): [string, string][] {
  const out: [string, string][] = [
    ["Topic", topicLabel(m.topic)],
    ["Name", m.name],
    ["Email", m.email],
  ];
  if (m.topic === "job") out.push(["Company", m.company], ["Role or Job Link", m.role]);
  if (m.topic === "commission") {
    out.push(
      ["Group Name", m.group],
      ["Song and Artist", m.song],
      ["Voicing and Number of Parts", m.voicing],
      ["Deadline", m.deadline],
      ["Budget Range", m.budget],
    );
  }
  return out.filter(([, v]) => v);
}

function plainText(m: ContactInput) {
  return `${rows(m)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")}\n\n${m.message}\n\nSent from the contact form on ${site.domain}. Reply to answer ${m.name} directly.`;
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function html(m: ContactInput) {
  const table = rows(m)
    .map(([k, v]) => `<tr><th align="left" style="padding:4px 16px 4px 0;color:#586a63">${escape(k)}</th><td>${escape(v)}</td></tr>`)
    .join("");
  return `<table style="font:15px/1.5 system-ui,sans-serif;border-collapse:collapse">${table}</table>
<p style="font:15px/1.6 system-ui,sans-serif;white-space:pre-wrap">${escape(m.message)}</p>
<p style="font:13px system-ui,sans-serif;color:#586a63">Sent from the contact form on ${escape(site.domain)}. Reply to answer ${escape(m.name)} directly.</p>`;
}
