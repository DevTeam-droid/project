/*
  # Add last_name column to profiles table

  ## Changes
  This migration adds the missing `last_name` column to the profiles table to properly
  capture customer registration details.

  ### Modified Tables
  
  **profiles**
  - Adds `last_name` (text) column to store customer's last name separately from first name
  - Default value set to empty string for consistency with other text fields

  ## Notes
  - Ensures all customer registration data (first name, last name, email, phone, address, 
    city, country) is properly captured in separate fields
  - Allows for better data organization and querying capabilities
*/

-- Add last_name column to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'last_name'
  ) THEN
    ALTER TABLE profiles ADD COLUMN last_name text DEFAULT '';
  END IF;
END $$;