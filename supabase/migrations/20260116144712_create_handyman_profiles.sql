/*
  # Create handyman profiles table

  1. New Tables
    - handyman_profiles
      - id (uuid, primary key, references auth.users)
      - full_name (text)
      - email (text)
      - phone (text)
      - address (text)
      - city (text)
      - country (text)
      - specialties (text array) - List of service categories they specialize in
      - years_experience (integer)
      - hourly_rate (numeric)
      - bio (text)
      - avatar_url (text)
      - is_verified (boolean) - Admin verification status
      - is_available (boolean) - Current availability status
      - rating (numeric)
      - total_jobs (integer)
      - created_at (timestamptz)
      - updated_at (timestamptz)

  2. Security
    - Enable RLS on handyman_profiles table
    - Add policy for handymen to read their own profile
    - Add policy for handymen to update their own profile
    - Add policy for authenticated users to read verified handyman profiles
    - Add policy for handymen to insert their own profile

  3. Indexes
    - Add index on city for location-based queries
    - Add index on is_verified for filtering verified handymen
    - Add index on is_available for filtering available handymen
*/

CREATE TABLE IF NOT EXISTS handyman_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  specialties text[] DEFAULT '{}',
  years_experience integer DEFAULT 0,
  hourly_rate numeric DEFAULT 0,
  bio text DEFAULT '',
  avatar_url text,
  is_verified boolean DEFAULT false,
  is_available boolean DEFAULT true,
  rating numeric DEFAULT 0,
  total_jobs integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE handyman_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Handymen can read own profile"
  ON handyman_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Handymen can insert own profile"
  ON handyman_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Handymen can update own profile"
  ON handyman_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Authenticated users can view verified handymen"
  ON handyman_profiles
  FOR SELECT
  TO authenticated
  USING (is_verified = true);

CREATE INDEX IF NOT EXISTS idx_handyman_profiles_city ON handyman_profiles(city);
CREATE INDEX IF NOT EXISTS idx_handyman_profiles_verified ON handyman_profiles(is_verified);
CREATE INDEX IF NOT EXISTS idx_handyman_profiles_available ON handyman_profiles(is_available);