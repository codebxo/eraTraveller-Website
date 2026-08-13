import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type NotificationType = "review" | "quote" | "ticket";

function esc(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function subjectFor(type: NotificationType, payload: Record<string, unknown>) {
  if (type === "review") return `New Review Submitted — ${payload.name || "Customer"}`;
  if (type === "ticket") return `New Ticket Request — ${payload.name || "Customer"}`;
  return `New Quote Request — ${payload.name || "Customer"}`;
}

function titleFor(type: NotificationType) {
  if (type === "review") return "New Review Submitted";
  if (type === "ticket") return "New Ticket Request";
  return "New Quote / Enquiry Request";
}

function rowsFor(type: NotificationType, p: Record<string, unknown>) {
  if (type === "review") {
    return [
      ["Customer", p.name],
      ["Email", p.email],
      ["Phone", p.phone],
      ["Package", p.packageName],
      ["Destination", p.destination],
      ["Travel date", p.travelDate],
      ["Rating", p.rating],
      ["Review", p.text],
    ];
  }

  if (type === "ticket") {
    return [
      ["Customer", p.name],
      ["Email", p.email],
      ["Phone", p.phone],
      ["From", p.from],
      ["To", p.to],
      ["Departure", p.departureDate],
      ["Return", p.returnDate],
      ["Trip type", p.tripType],
      ["Adults", p.adults],
      ["Children", p.children],
      ["Infants", p.infants],
      ["Special request", p.specialRequest],
    ];
  }

  return [
    ["Customer", p.name],
    ["Email", p.email],
    ["Phone", p.phone],
    ["Request type", p.type],
    ["Request", p.request],
    ["Travel date", (p.payload as Record<string, unknown> | undefined)?.travelDate],
    ["Travelers", (p.payload as Record<string, unknown> | undefined)?.travelers],
    ["Message", (p.payload as Record<string, unknown> | undefined)?.message],
  ];
}

function renderHtml(type: NotificationType, payload: Record<string, unknown>) {
  const rows = rowsFor(type, payload)
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "")
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 12px;border-bottom:1px solid #eee;font-weight:600;width:160px">${esc(label)}</td><td style="padding:10px 12px;border-bottom:1px solid #eee">${esc(value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html><body style="margin:0;background:#f6f7f9;font-family:Arial,sans-serif;color:#1f2937"><div style="max-width:680px;margin:32px auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #e5e7eb"><div style="padding:24px;background:#111827;color:#fff"><div style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.8">eraTraveller</div><h1 style="margin:8px 0 0;font-size:25px">${esc(titleFor(type))}</h1></div><div style="padding:24px"><p style="margin-top:0">A new request has been submitted from the website.</p><table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table><p style="margin:24px 0 0;color:#6b7280;font-size:12px">Please contact the customer directly using the details above.</p></div></div></body></html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const body = await req.json();
    const type = body?.type as NotificationType;
    const payload = (body?.payload ?? {}) as Record<string, unknown>;

    if (!["review", "quote", "ticket"].includes(type)) {
      return new Response(JSON.stringify({ error: "Invalid notification type" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = Deno.env.get("ADMIN_NOTIFICATION_EMAIL");
    const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");

    if (!resendKey || !adminEmail || !fromEmail) {
      console.error("Missing RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL or RESEND_FROM_EMAIL");
      return new Response(JSON.stringify({ ok: false, configured: false }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [adminEmail],
        subject: subjectFor(type, payload),
        html: renderHtml(type, payload),
      }),
    });

    const result = await response.text();
    if (!response.ok) {
      console.error("Resend error:", result);
      return new Response(JSON.stringify({ ok: false, error: "Email provider rejected the message. Check the Resend API key and verified sender address." }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ ok: true, provider: result }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ ok: false, error: "Unable to send notification. Check the Edge Function logs." }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
