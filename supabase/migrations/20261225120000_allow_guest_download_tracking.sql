/*
  # Count guest downloads

  Guests can now use SplitDox without an account (first 3 packages), so their downloads
  should tick the public counter too.

  Security notes:
    - Guests may INSERT only rows with user_id IS NULL.
    - No SELECT is granted to guests except the existing count-only policy.
    - The table stores only generic labels (e.g. "Letter-Sized Pages"), a page size and a page count.
      Never file names or contents.
    - Anyone holding the public anon key can insert rows, so the counter can be inflated by abuse.
      If that ever matters, move this behind an edge function with rate limiting.

  NOT YET APPLIED. Run it against the Supabase project when ready.
*/

CREATE POLICY "Guests can track downloads"
  ON downloads
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);
