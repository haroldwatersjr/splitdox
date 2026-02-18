/*
  # Add Location Fields to Comments

  1. Changes
    - Add `city` column to comments table
    - Add `region` column (state/province) to comments table
    - Add `country` column to comments table
  
  2. Notes
    - Location data will be populated from IP geolocation when comments are submitted
    - All fields are optional (nullable) to support existing comments
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'comments' AND column_name = 'city'
  ) THEN
    ALTER TABLE comments ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'comments' AND column_name = 'region'
  ) THEN
    ALTER TABLE comments ADD COLUMN region text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'comments' AND column_name = 'country'
  ) THEN
    ALTER TABLE comments ADD COLUMN country text;
  END IF;
END $$;