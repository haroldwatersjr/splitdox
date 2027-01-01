// Sends the welcome email once, to the signed-in caller's own address.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { sendEmail } from "../_shared/email.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!user?.email) return new Response("sign in first", { status: 401, headers: cors });

  // Claim the send first, so two tabs cannot send it twice. Only brand-new free accounts qualify.
  const { data: claimed, error } = await db.from("user_profiles")
    .update({ welcome_sent_at: new Date().toISOString() })
    .eq("id", user.id).eq("tier", "basic").is("welcome_sent_at", null)
    .gt("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString())
    .select("id");
  if (error) return new Response(error.message, { status: 500, headers: cors });
  if (!claimed?.length) return new Response("not needed", { headers: cors });

  const sent = await sendEmail(user.email, {
    subject: "Your SplitDox account is ready",
    preheader: "25 packages are on us.",
    eyebrow: "WELCOME",
    headline: "Your account is ready.",
    body_html:
      "<p>Your free account is set up, with 25 packages included.</p><p>Open a closing package in SplitDox and it sorts the pages by paper size, so each one prints on the right paper. Your PDF stays on your computer.</p>",
    button_label: "Split a package",
  });
  if (!sent) await db.from("user_profiles").update({ welcome_sent_at: null }).eq("id", user.id);
  return new Response(sent ? "sent" : "not sent", { headers: cors });
});
