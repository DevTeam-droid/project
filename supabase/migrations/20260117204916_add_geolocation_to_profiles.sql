/*
  # Add Geolocation to Profiles and Handyman Profiles

  ## Overview
  This migration adds latitude and longitude columns to both profiles and handyman_profiles 
  tables to enable location-based searches for handymen within a specific radius.

  ## Changes Made
  
  ### Profiles Table
  - Added `latitude` (numeric) - Customer's location latitude
  - Added `longitude` (numeric) - Customer's location longitude
  
  ### Handyman Profiles Table
  - Added `latitude` (numeric) - Handyman's location latitude
  - Added `longitude` (numeric) - Handyman's location longitude

  ## Indexes
  - Added indexes on latitude and longitude for both tables to optimize location queries

  ## Notes
  - These coordinates will be used to calculate distance between customers and handymen
  - Distance calculation will use the Haversine formula for accurate results within 2km radius
*/

-- Add geolocation columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'latitude'
  ) THEN
    ALTER TABLE profiles ADD COLUMN latitude numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'longitude'
  ) THEN
    ALTER TABLE profiles ADD COLUMN longitude numeric;
  END IF;
END $$;

-- Add geolocation columns to handyman_profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'handyman_profiles' AND column_name = 'latitude'
  ) THEN
    ALTER TABLE handyman_profiles ADD COLUMN latitude numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'handyman_profiles' AND column_name = 'longitude'
  ) THEN
    ALTER TABLE handyman_profiles ADD COLUMN longitude numeric;
  END IF;
END $$;

-- Create indexes for faster location-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_latitude ON profiles(latitude);
CREATE INDEX IF NOT EXISTS idx_profiles_longitude ON profiles(longitude);
CREATE INDEX IF NOT EXISTS idx_handyman_profiles_latitude ON handyman_profiles(latitude);
CREATE INDEX IF NOT EXISTS idx_handyman_profiles_longitude ON handyman_profiles(longitude);

-- Create a function to calculate distance between two points using Haversine formula
-- Returns distance in kilometers
CREATE OR REPLACE FUNCTION calculate_distance(
  lat1 numeric, 
  lon1 numeric, 
  lat2 numeric, 
  lon2 numeric
)
RETURNS numeric AS $$
DECLARE
  R numeric := 6371; -- Earth's radius in kilometers
  dLat numeric;
  dLon numeric;
  a numeric;
  c numeric;
BEGIN
  dLat := radians(lat2 - lat1);
  dLon := radians(lon2 - lon1);
  
  a := sin(dLat / 2) * sin(dLat / 2) +
       cos(radians(lat1)) * cos(radians(lat2)) *
       sin(dLon / 2) * sin(dLon / 2);
  
  c := 2 * atan2(sqrt(a), sqrt(1 - a));
  
  RETURN R * c;
END;
$$ LANGUAGE plpgsql IMMUTABLE;