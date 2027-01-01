// Emails a password reset link through SendGrid. Public: the person asking is signed out.
// The answer is the same whether or not the address has an account.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { sendEmail } from "../_shared/email.ts";

const LIVE = "https://splitdox.wmotech.io";
const SITES = [LIVE, "https://splitdox-git-pivot-v2-wmoe.vercel.app"];
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function send(email: string, site: string) {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: profile } = await db.from("user_profiles").select("id").eq("email", email).maybeSingle();
  if (!profile) return console.log("reset: no account");

  // One email a minute per account, so the form cannot be used to flood an inbox.
  const { data: { user } } = await db.auth.admin.getUserById(profile.id);
  const last = user?.recovery_sent_at ? Date.parse(user.recovery_sent_at) : 0;
  if (Date.now() - last < 60_000) return console.log("reset: asked again too soon");

  const { data, error } = await db.auth.admin.generateLink({ type: "recovery", email });
  if (error) return console.log(`reset: ${error.message}`);

  // The token sits after # so it never reaches a server log, and nothing is used up until
  // the person submits a new password (mail scanners that open links do no harm).
  const sent = await sendEmail(email, {
    subject: "Reset your SplitDox password",
    preheader: "The link works once, for one hour.",
    eyebrow: "PASSWORD RESET",
    headline: "Choose a new password.",
    body_html:
      "<p>Someone asked to reset the password for this SplitDox account. Use the button to choose a new one. The link works once and expires in an hour.</p><p>If you didn't ask, ignore this email. Your password stays the same.</p>",
    button_label: "Choose a new password",
    button_url: `${site}/#reset=${data.properties.hashed_token}`,
  }, { trackClicks: false });
  console.log(sent ? "reset: sent" : "reset: not sent");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email.includes("@") || email.length > 254) return new Response("enter an email", { status: 400, headers: cors });

  const origin = req.headers.get("Origin") ?? "";
  // Answer straight away so response time does not show whether the account exists.
  // @ts-ignore EdgeRuntime is provided by Supabase
  EdgeRuntime.waitUntil(send(email, SITES.includes(origin) ? origin : LIVE).catch((e) => console.log(`reset: ${e.message}`)));
  return new Response("ok", { headers: cors });
});
