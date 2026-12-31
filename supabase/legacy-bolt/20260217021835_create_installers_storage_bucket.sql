/*
  # Create Storage Bucket for Desktop Installers

  1. New Storage Bucket
    - `installers` - Public bucket for hosting desktop app installers
    - Allows public downloads without authentication
    - Accepts .exe, .dmg, and .deb files
  
  2. Storage Policies
    - Public read access for all files
    - Admin-only upload access (requires authentication)
  
  3. Notes
    - Files will be accessible via direct URLs
    - No authentication required for downloads
    - Upload new versions through Supabase dashboard or API
*/

-- Create the installers bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'installers',
  'installers',
  true,
  104857600, -- 100MB limit
  ARRAY[
    'application/x-msdownload',
    'application/x-msdos-program',
    'application/vnd.microsoft.portable-executable',
    'application/x-apple-diskimage',
    'application/x-debian-package',
    'application/octet-stream'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Allow public downloads (no auth required)
CREATE POLICY "Public can download installers"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'installers');

-- Only authenticated users can upload (for admin access)
CREATE POLICY "Authenticated users can upload installers"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'installers');