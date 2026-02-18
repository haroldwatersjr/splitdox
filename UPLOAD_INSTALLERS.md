# How to Upload Desktop Installers

Your website now has a downloads section that serves installers directly from Supabase Storage.

## Upload Process

1. **Build your desktop apps** using GitHub Actions or locally:
   - `SplitDox-Setup.exe` (Windows)
   - `SplitDox.dmg` (macOS)
   - `SplitDox.deb` (Linux)

2. **Upload to Supabase Storage**:
   - Go to your [Supabase Dashboard](https://supabase.com/dashboard)
   - Navigate to Storage
   - Open the `installers` bucket
   - Upload your three installer files

   **Important**: Use these exact filenames:
   - `SplitDox-Setup.exe`
   - `SplitDox.dmg`
   - `SplitDox.deb`

3. **Files are now downloadable** from your website automatically!

## What Happens When Users Download

- The website detects the user's operating system
- Shows the recommended download prominently
- Other platforms appear below
- Each download is tracked in your database
- Files served directly from Supabase CDN (fast global delivery)

## Updating Installers

To update to a new version:
1. Build new installers with updated version numbers
2. Upload to the `installers` bucket (overwrites old files)
3. Users immediately get the new version

## Alternative: GitHub Actions Integration

You can automate uploads from GitHub Actions:
- Build installers in CI
- Upload to Supabase Storage using the Supabase CLI
- Users always get the latest version automatically
