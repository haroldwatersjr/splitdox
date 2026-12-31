# SplitDox task list

1. **Stripe workflow (next).** Sandbox first: products and prices, checkout, automatic Pro unlock. Then switch to live.
2. **Real split-by-document flow.** Page thumbnails, mark where each document starts, name each one, download as ZIP. The lander already promises this.
3. **Pro prices (decided).** $99 lifetime, $8/month, $84/year. Put them on the pricing section with checkout.
4. **Mobile design pass.** App and lander.
5. **Lander background image or looping video.**
6. **Design polish.** Includes the TM mark floating above the logo in the app header. Add the security video when it exists.

## Optional

- **Count guest downloads.** Run `supabase/migrations/20261225120000_allow_guest_download_tracking.sql` in the SQL editor of the Supabase project the app uses (`ukxsmkjhvymwxftgcxxl`).

## Customer emails (SendGrid)

Added 2026-12-31. To build after checkout testing: welcome on signup, thank-you and receipt note on purchase, nudge near the free limit, note when a subscription ends.
