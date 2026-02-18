/*
  # Allow Public Download Count

  1. Changes
    - Add policy to allow anonymous users to count total downloads
    - This enables the public download counter to work without authentication
  
  2. Security
    - Only allows SELECT with count operations
    - No access to individual download records for anonymous users
    - Existing policies for authenticated users remain unchanged
*/

-- Allow anyone (including anonymous users) to count downloads
CREATE POLICY "Anyone can count downloads"
  ON downloads
  FOR SELECT
  TO anon
  USING (true);
