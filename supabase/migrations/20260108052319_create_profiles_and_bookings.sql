/*
  # Create Profiles and Bookings Schema

  ## Overview
  This migration sets up the core database structure for the Serviceman platform,
  including user profiles and booking management.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text) - User's full name
  - `email` (text, unique) - User's email address
  - `phone` (text) - User's phone number
  - `city` (text) - User's city
  - `address` (text) - User's full address
  - `country` (text) - User's country
  - `avatar_url` (text) - Profile picture (base64 or URL)
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `bookings`
  - `id` (uuid, primary key) - Unique booking identifier
  - `user_id` (uuid) - Foreign key to profiles
  - `order_number` (text, unique) - Human-readable order ID
  - `service_category` (text) - Type of service booked
  - `service_date` (date) - Scheduled service date
  - `service_time` (text) - Scheduled service time
  - `status` (text) - Booking status (Confirmed, Pending, Completed, Cancelled)
  - `pro_name` (text) - Service provider name
  - `pro_id` (text) - Service provider identifier
  - `price` (text) - Service price
  - `latitude` (numeric) - Service location latitude
  - `longitude` (numeric) - Service location longitude
  - `address` (text) - Service location address
  - `rating` (integer) - User rating (1-5)
  - `review` (text) - User review text
  - `created_at` (timestamptz) - Booking creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on all tables
  - Users can read/update their own profile
  - Users can read/create/update their own bookings
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text UNIQUE NOT NULL,
  phone text DEFAULT '',
  city text DEFAULT '',
  address text DEFAULT '',
  country text DEFAULT '',
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  order_number text UNIQUE NOT NULL,
  service_category text NOT NULL,
  service_date date NOT NULL,
  service_time text NOT NULL,
  status text NOT NULL DEFAULT 'Pending',
  pro_name text NOT NULL,
  pro_id text,
  price text NOT NULL,
  latitude numeric,
  longitude numeric,
  address text,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  review text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON bookings(user_id);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings(status);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Bookings policies
CREATE POLICY "Users can read own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own bookings"
  ON bookings FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());