// Stripe webhook: unlocks Pro after a Payment Link checkout, removes it when a subscription ends.
// Needs STRIPE_WEBHOOK_SECRET, plus SENDGRID_API_KEY for the emails. No Stripe API key.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { escapeHtml, sendEmail } from "../_shared/email.ts";

// Only these payment links grant Pro (sandbox and live). Other links on the same Stripe account are ignored.
const PLANS: Record<string, string> = {
  plink_1UspveJitUkKh7I0nh3Z3dOz: "lifetime",
  plink_1UspwSJitUkKh7I002TxDlbn: "monthly",
  plink_1Uspx9JitUkKh7I0KlnmxGgW: "yearly",
  // live
  plink_1UtATBJRK7idiEtEuY51vLbb: "monthly",
  plink_1UtAV1JRK7idiEtE7pBa7jhH: "yearly",
  plink_1UtAWFJRK7idiEtESnbWzhms: "lifetime",
};

const PLAN_LINES: Record<string, string> = {
  monthly: "Plan: Pro, monthly<br>Renews every month",
  yearly: "Plan: Pro, yearly<br>Renews every year",
  lifetime: "Plan: Pro, lifetime<br>One-time payment. Never renews",
};

async function verified(body: string, header: string, secret: string) {
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [k, v] of parts) {
    if (k !== "v1" || !/^[0-9a-f]{64}$/.test(v)) continue;
    const sig = new Uint8Array(v.match(/../g)!.map((h) => parseInt(h, 16)));
    if (await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(`${t}.${body}`))) return true;
  }
  return false;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET")?.trim();
  if (!secret) return new Response("webhook secret not set", { status: 500 });
  const body = await req.text();
  const header = req.headers.get("stripe-signature") ?? "";
  if (!(await verified(body, header, secret))) {
    // Shape only, never the value.
    console.log(`bad signature: secret starts with whsec_=${secret.startsWith("whsec_")} length=${secret.length} signed=${header !== ""}`);
    return new Response("bad signature", { status: 400 });
  }

  const event = JSON.parse(body);
  const obj = event.data.object;
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const now = new Date().toISOString();

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const plan = PLANS[obj.payment_link];
    const userId = obj.client_reference_id;
    // "no_payment_required" is a $0 order, which only one of our own 100%-off codes can produce.
    if (plan && userId && ["paid", "no_payment_required"].includes(obj.payment_status)) {
      const { data, error } = await db.from("user_profiles").update({
        tier: "pro", plan, stripe_customer_id: obj.customer, stripe_subscription_id: obj.subscription, updated_at: now,
      }).eq("id", userId).select("email");
      if (error) return new Response(error.message, { status: 500 });
      const email = data?.[0]?.email;
      if (email) {
        const paid = `$${((obj.amount_total ?? 0) / 100).toFixed(2)}`;
        const manage = plan === "lifetime" ? "" : "<p>To change or cancel your plan, use <b>Manage subscription</b> at the bottom of SplitDox.</p>";
        await sendEmail(email, {
          subject: "You're on SplitDox Pro",
          preheader: "Your order is confirmed.",
          eyebrow: "ORDER CONFIRMED",
          headline: "Thank you. You're on Pro.",
          body_html: `<p>Unlimited packages are unlocked. Sign in with ${escapeHtml(email)} to use them.</p>${manage}`,
          box_title: "Your order",
          box_html: `${PLAN_LINES[plan]}<br>Paid today: ${paid}`,
          button_label: "Open SplitDox",
        });
      }
    }
  } else if (event.type === "customer.subscription.updated" && obj.status === "active") {
    // A switch between monthly and yearly on Stripe's Manage page.
    const plan = { month: "monthly", year: "yearly" }[obj.items?.data?.[0]?.price?.recurring?.interval as string];
    if (plan) {
      const { data, error } = await db.from("user_profiles").update({ plan, updated_at: now })
        .eq("stripe_subscription_id", obj.id).neq("plan", plan).select("email");
      if (error) return new Response(error.message, { status: 500 });
      const email = data?.[0]?.email;
      if (email) {
        await sendEmail(email, {
          subject: "Your SplitDox plan changed",
          preheader: `You're now on the ${plan} plan.`,
          eyebrow: "PLAN CHANGED",
          headline: `You're now on Pro, ${plan}.`,
          body_html: "<p>Nothing else changes: your unlimited packages stay unlocked. Stripe shows the charge or credit on your invoice.</p>",
          button_label: "Open SplitDox",
        });
      }
    }
  } else if (event.type === "customer.subscription.deleted") {
    // Matching on the subscription id leaves lifetime buyers untouched.
    const { data, error } = await db.from("user_profiles").update({
      tier: "basic", plan: null, stripe_subscription_id: null, updated_at: now,
    }).eq("stripe_subscription_id", obj.id).select("email");
    if (error) return new Response(error.message, { status: 500 });
    const email = data?.[0]?.email;
    if (email) {
      await sendEmail(email, {
        subject: "Your SplitDox Pro plan has ended",
        preheader: "Your account is still here.",
        eyebrow: "PLAN ENDED",
        headline: "Your Pro plan has ended.",
        body_html: "<p>Your account is still active on the free plan.</p><p>If cancelling wasn't what you meant to do, you can restart any time. If something didn't work for you, reply and tell us.</p>",
        button_label: "See Pro plans",
        button_url: "https://splitdox.wmotech.io/#pricing",
      });
    }
  }
  return new Response("ok");
});
