/*
  # Add first_name and last_name to handyman_profiles table

  ## Changes
  This migration adds first_name and last_name columns to the handyman_profiles table
  to properly capture individual name fields from the handyman registration form.

  ### Modified Tables
  
  **handyman_profiles**
  - Adds `first_name` (text) column to store handyman's first name separately
  - Adds `last_name` (text) column to store handyman's last name separately
  - Default values set to empty string for consistency

  ## Notes
  - Ensures all handyman registration data (first name, last name, email, phone, address, 
    city, country, specialties, years experience, hourly rate, bio) is properly captured
  - The full_name column is kept for backward compatibility with existing queries
*/

-- Add first_name and last_name columns to handyman_profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'handyman_profiles' AND column_name = 'first_name'
  ) THEN
    ALTER TABLE handyman_profiles ADD COLUMN first_name text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'handyman_profiles' AND column_name = 'last_name'
  ) THEN
    ALTER TABLE handyman_profiles ADD COLUMN last_name text DEFAULT '';
  END IF;
END $$;