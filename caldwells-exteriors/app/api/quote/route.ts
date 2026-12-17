import { NextResponse } from "next/server";
import { Buffer } from "node:buffer";
import { quoteSchema } from "@/lib/quote-schema";
import { services } from "@/lib/services";

export const runtime = "nodejs";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_RATE_LIMIT_ENTRIES = 10_000;
const rateLimit = new Map<string, { count: number; resetAt: number }>();

function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  return request.headers.get("x-real-ip") ?? forwarded?.at(-1) ?? "unknown";
}

function consumeRateLimit(key: string) {
  const now = Date.now();
  for (const [address, entry] of rateLimit) {
    if (entry.resetAt <= now) rateLimit.delete(address);
  }
  const current = rateLimit.get(key);
  if (!current || current.resetAt <= now) {
    if (rateLimit.size >= MAX_RATE_LIMIT_ENTRIES) {
      const oldestAddress = rateLimit.keys().next().value;
      if (oldestAddress) rateLimit.delete(oldestAddress);
    }
    rateLimit.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_REQUESTS) return false;
  current.count += 1;
  return true;
}

async function verifyTurnstile(token: string, remoteIp: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;

  const body = new URLSearchParams({
    secret,
    response: token,
    ...(remoteIp !== "unknown" ? { remoteip: remoteIp } : {}),
  });
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
    cache: "no-store",
  });
  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

type DeliveryResult = { ok: boolean; status: number };

async function sendQuoteEmail(input: {
  apiKey: string;
  to: string;
  from: string;
  replyTo: string;
  subject: string;
  body: string;
}): Promise<DeliveryResult> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from,
        to: [input.to],
        reply_to: input.replyTo,
        subject: input.subject,
        text: input.body,
      }),
      cache: "no-store",
    });
    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

function splitSmsBody(body: string) {
  const maxLength = 1400;
  const chunks: string[] = [];
  let remaining = body;

  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf("\n", maxLength);
    if (splitAt < maxLength / 2) splitAt = maxLength;
    chunks.push(remaining.slice(0, splitAt).trimEnd());
    remaining = remaining.slice(splitAt).trimStart();
  }
  chunks.push(remaining);

  return chunks.map((chunk, index) =>
    chunks.length > 1 ? `[${index + 1}/${chunks.length}] ${chunk}` : chunk,
  );
}

async function sendQuoteSms(input: {
  accountSid: string;
  authToken: string;
  from: string;
  to: string;
  body: string;
}): Promise<DeliveryResult> {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${input.accountSid}/Messages.json`;
  const authorization = `Basic ${Buffer.from(`${input.accountSid}:${input.authToken}`).toString("base64")}`;

  for (const body of splitSmsBody(input.body)) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: authorization,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ From: input.from, To: input.to, Body: body }),
        cache: "no-store",
      });
      if (!response.ok) return { ok: false, status: response.status };
    } catch {
      return { ok: false, status: 0 };
    }
  }

  return { ok: true, status: 200 };
}

export async function POST(request: Request) {
  const address = clientAddress(request);
  if (!consumeRateLimit(address)) {
    return NextResponse.json(
      { success: false, message: "Too many requests. Please wait a little while before trying again." },
      { status: 429 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return NextResponse.json({ success: false, message: "The request is too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Please submit a valid quote request." }, { status: 400 });
  }

  const parsed = quoteSchema.safeParse(payload);
  if (!parsed.success) {
    const errors = Object.fromEntries(
      parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), "Please check this field and try again."]),
    );
    return NextResponse.json(
      { success: false, message: "Some information needs your attention.", errors },
      { status: 400 },
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ success: false, message: "This request could not be accepted." }, { status: 400 });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const quoteToEmail = process.env.QUOTE_TO_EMAIL;
  const quoteFromEmail = process.env.QUOTE_FROM_EMAIL;
  const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFromNumber = process.env.TWILIO_FROM_NUMBER;
  const quoteSmsTo = process.env.QUOTE_SMS_TO;
  const hasTwilioConfiguration = Boolean(
    twilioAccountSid || twilioAuthToken || twilioFromNumber || quoteSmsTo,
  );
  const smsSettings =
    twilioAccountSid &&
      twilioAuthToken &&
      twilioFromNumber &&
      quoteSmsTo &&
      /^AC[a-f\d]{32}$/i.test(twilioAccountSid) &&
      /^\+[1-9]\d{7,14}$/.test(twilioFromNumber) &&
      /^\+[1-9]\d{7,14}$/.test(quoteSmsTo)
      ? {
          accountSid: twilioAccountSid,
          authToken: twilioAuthToken,
          from: twilioFromNumber,
          to: quoteSmsTo,
        }
      : null;
  if (
    !resendApiKey ||
    !quoteToEmail ||
    !quoteFromEmail ||
    !process.env.TURNSTILE_SECRET_KEY
  ) {
    return NextResponse.json(
      { success: false, message: "The quote form is not available right now. Please try again later." },
      { status: 503 },
    );
  }

  try {
    if (!(await verifyTurnstile(parsed.data.turnstileToken, address))) {
      return NextResponse.json(
        {
          success: false,
          message: "The spam check could not be verified. Please complete it again.",
          errors: { turnstileToken: "Please complete the spam check." },
        },
        { status: 400 },
      );
    }

    const selectedServices = parsed.data.services
      .map((slug) => services.find((service) => service.slug === slug)?.name)
      .filter(Boolean)
      .join(", ");
    const message = [
      "New Caldwell's Exteriors quote request",
      "",
      `Name: ${parsed.data.fullName}`,
      `Phone: ${parsed.data.phone}`,
      `Email: ${parsed.data.email}`,
      `Property address: ${parsed.data.address}`,
      `Property type: ${parsed.data.propertyType}`,
      `Services: ${selectedServices}`,
      `Project details: ${parsed.data.details || "Not provided"}`,
    ].join("\n");
    const [email, sms] = await Promise.all([
      sendQuoteEmail({
        apiKey: resendApiKey,
        to: quoteToEmail,
        from: quoteFromEmail,
        replyTo: parsed.data.email,
        subject: `New quote request — ${parsed.data.fullName}`,
        body: message,
      }),
      smsSettings
        ? sendQuoteSms({ ...smsSettings, body: message })
        : Promise.resolve({ ok: false, status: 0 }),
    ]);

    if (!email.ok) console.error("Quote email delivery failed", { status: email.status });
    if (!sms.ok) {
      console.error("Quote SMS delivery unavailable", {
        status: sms.status,
        reason: hasTwilioConfiguration ? "invalid_configuration_or_delivery_error" : "not_configured",
      });
    }

    if (!email.ok && !sms.ok) {
      return NextResponse.json(
        { success: false, message: "Your request could not be delivered. Please try again later." },
        { status: 502 },
      );
    }

    const deliveryMessage = email.ok
      ? sms.ok
        ? "Your quote request has been received."
        : smsSettings
          ? "Your request was received by email, but its text alert could not be sent."
          : "Your request was received by email. Text alerts are not configured yet."
      : "Your request was sent by text, but its email alert could not be sent.";

    return NextResponse.json({ success: true, message: deliveryMessage });
  } catch {
    return NextResponse.json(
      { success: false, message: "Your request could not be delivered. Please try again later." },
      { status: 502 },
    );
  }
}
