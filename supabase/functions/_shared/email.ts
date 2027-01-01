// SplitDox account emails, sent through SendGrid's shared "SplitDox" template.
// Needs the secret SENDGRID_API_KEY (Mail Send access only).
const TEMPLATE_ID = "d-287d1b5f80304c178c8dfeb8f4c4551a";
const SITE = "https://splitdox.wmotech.io";

export interface Email {
  subject: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  body_html: string;
  box_title?: string;
  box_html?: string;
  button_label: string;
  button_url?: string;
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Never throws: a failed email must not undo a payment or a signup.
export async function sendEmail(to: string, email: Email, opts: { trackClicks?: boolean } = {}): Promise<boolean> {
  const key = Deno.env.get("SENDGRID_API_KEY")?.trim();
  if (!key) {
    console.log("email skipped: SENDGRID_API_KEY not set");
    return false;
  }
  try {
    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: { email: "splitdox@wmotech.io", name: "SplitDox" },
        reply_to: { email: "info@watermarkonetech.com", name: "SplitDox" },
        template_id: TEMPLATE_ID,
        // Off for links that carry a one-time token, so SendGrid does not rewrite or record them.
        ...(opts.trackClicks === false && { tracking_settings: { click_tracking: { enable: false, enable_text: false } } }),
        personalizations: [{ to: [{ email: to }], dynamic_template_data: { button_url: SITE, ...email } }],
      }),
    });
    if (!res.ok) console.log(`email failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
    return res.ok;
  } catch (e) {
    console.log(`email failed: ${(e as Error).message}`);
    return false;
  }
}
