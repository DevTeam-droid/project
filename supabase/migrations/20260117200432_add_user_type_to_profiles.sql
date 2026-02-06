/*
  # Add user_type column to profiles table

  1. Changes
    - Add user_type column to profiles table
      - user_type (text) - Type of user: 'customer' or 'handyman'
      - Default value: 'customer'
      - NOT NULL constraint to ensure every profile has a type

  2. Notes
    - Existing profiles will default to 'customer' type
    - This allows the system to distinguish between customer and handyman accounts
    - Handyman users should also have an entry in handyman_profiles table
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'user_type'
  ) THEN
    ALTER TABLE profiles ADD COLUMN user_type text DEFAULT 'customer' NOT NULL;
  END IF;
END $$;