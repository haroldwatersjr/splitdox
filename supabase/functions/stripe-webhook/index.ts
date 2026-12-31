// Stripe webhook: unlocks Pro after a Payment Link checkout, removes it when a subscription ends.
// Needs one secret, STRIPE_WEBHOOK_SECRET. No Stripe API key.
import { createClient } from "jsr:@supabase/supabase-js@2";

// Only these payment links grant Pro (sandbox). Other links on the same Stripe account are ignored.
const PLANS: Record<string, string> = {
  plink_1UspveJitUkKh7I0nh3Z3dOz: "lifetime",
  plink_1UspwSJitUkKh7I002TxDlbn: "monthly",
  plink_1Uspx9JitUkKh7I0KlnmxGgW: "yearly",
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
    if (plan && userId && obj.payment_status === "paid") {
      const { error } = await db.from("user_profiles").update({
        tier: "pro", plan, stripe_customer_id: obj.customer, stripe_subscription_id: obj.subscription, updated_at: now,
      }).eq("id", userId);
      if (error) return new Response(error.message, { status: 500 });
    }
  } else if (event.type === "customer.subscription.deleted") {
    // Matching on the subscription id leaves lifetime buyers untouched.
    const { error } = await db.from("user_profiles").update({
      tier: "basic", plan: null, stripe_subscription_id: null, updated_at: now,
    }).eq("stripe_subscription_id", obj.id);
    if (error) return new Response(error.message, { status: 500 });
  }
  return new Response("ok");
});
