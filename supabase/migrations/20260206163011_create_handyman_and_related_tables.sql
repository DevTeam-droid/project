/*
  # Complete Handyman Service Platform Schema

  ## Overview
  Creates comprehensive database schema for a handyman service platform with:
  - Handyman profiles with registration details
  - Customer-handyman appointments
  - Live chat messaging
  - Job session tracking (start/end work with time calculation)
  - Location tracking for real-time handyman movement

  ## New Tables

  ### 1. `handyman`
  Stores complete handyman registration information:
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text, required)
  - `email` (text, required, unique)
  - `phone` (text, required)
  - `city` (text, required)
  - `specialization` (text, required)
  - `hourly_rate` (numeric, required) - Rate charged per hour
  - `experience_years` (integer)
  - `bio` (text)
  - `is_verified` (boolean, default false)
  - `is_available` (boolean, default true)
  - `rating` (numeric, default 0)
  - `total_jobs` (integer, default 0)
  - `profile_image` (text)
  - `created_at` (timestamptz)

  ### 2. `appointments`
  Manages customer-handyman appointments:
  - `id` (uuid, primary key)
  - `customer_id` (uuid, references profiles)
  - `handyman_id` (uuid, references handyman)
  - `appointment_date` (timestamptz, required)
  - `description` (text)
  - `status` (text) - pending, confirmed, in_progress, completed, cancelled
  - `created_at` (timestamptz)

  ### 3. `chat_messages`
  Stores live chat messages between customers and handymen:
  - `id` (uuid, primary key)
  - `appointment_id` (uuid, references appointments)
  - `sender_id` (uuid, required)
  - `message` (text, required)
  - `created_at` (timestamptz)

  ### 4. `job_sessions`
  Tracks work sessions (start work to end work):
  - `id` (uuid, primary key)
  - `appointment_id` (uuid, references appointments)
  - `handyman_id` (uuid, references handyman)
  - `start_time` (timestamptz)
  - `end_time` (timestamptz)
  - `hours_worked` (numeric)
  - `total_amount` (numeric)
  - `payment_status` (text) - pending, paid, failed
  - `created_at` (timestamptz)

  ### 5. `location_tracking`
  Real-time handyman location tracking:
  - `id` (uuid, primary key)
  - `appointment_id` (uuid, references appointments)
  - `handyman_id` (uuid, references handyman)
  - `latitude` (numeric, required)
  - `longitude` (numeric, required)
  - `is_active` (boolean, default true)
  - `updated_at` (timestamptz)

  ## Modified Tables

  ### `profiles`
  Adds full_name field to existing profiles:
  - `full_name` (text)

  ## Security
  - Enable RLS on all tables
  - Customers can view their own appointments and chat messages
  - Handymen can view appointments assigned to them
  - Both parties can send/receive messages in their conversations
  - Location tracking visible to customer and handyman involved in appointment
*/

-- Add full_name to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE profiles ADD COLUMN full_name text;
  END IF;
END $$;

-- Create handyman table
CREATE TABLE IF NOT EXISTS handyman (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  specialization text NOT NULL,
  hourly_rate numeric NOT NULL CHECK (hourly_rate > 0),
  experience_years integer DEFAULT 0,
  bio text,
  is_verified boolean DEFAULT false,
  is_available boolean DEFAULT true,
  rating numeric DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  total_jobs integer DEFAULT 0,
  profile_image text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_handyman_city ON handyman(city);
CREATE INDEX IF NOT EXISTS idx_handyman_is_available ON handyman(is_available);
CREATE INDEX IF NOT EXISTS idx_handyman_is_verified ON handyman(is_verified);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  handyman_id uuid NOT NULL REFERENCES handyman(id) ON DELETE CASCADE,
  appointment_date timestamptz NOT NULL,
  description text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_customer ON appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_handyman ON appointments(handyman_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_appointment ON chat_messages(appointment_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at);

-- Create job_sessions table
CREATE TABLE IF NOT EXISTS job_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  handyman_id uuid NOT NULL REFERENCES handyman(id) ON DELETE CASCADE,
  start_time timestamptz,
  end_time timestamptz,
  hours_worked numeric,
  total_amount numeric,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_sessions_appointment ON job_sessions(appointment_id);
CREATE INDEX IF NOT EXISTS idx_job_sessions_handyman ON job_sessions(handyman_id);

-- Create location_tracking table
CREATE TABLE IF NOT EXISTS location_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  handyman_id uuid NOT NULL REFERENCES handyman(id) ON DELETE CASCADE,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  is_active boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_location_tracking_appointment ON location_tracking(appointment_id);
CREATE INDEX IF NOT EXISTS idx_location_tracking_handyman ON location_tracking(handyman_id);
CREATE INDEX IF NOT EXISTS idx_location_tracking_active ON location_tracking(is_active);

-- Enable RLS on all tables
ALTER TABLE handyman ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies for handyman table
CREATE POLICY "Anyone can view verified handymen"
  ON handyman FOR SELECT
  TO authenticated
  USING (is_verified = true);

CREATE POLICY "Handymen can view own profile"
  ON handyman FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Handymen can update own profile"
  ON handyman FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can insert handyman profile"
  ON handyman FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for appointments
CREATE POLICY "Customers can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (auth.uid() = customer_id);

CREATE POLICY "Handymen can view their appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (auth.uid() = handyman_id);

CREATE POLICY "Customers can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Customers can update own appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (auth.uid() = customer_id)
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Handymen can update their appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (auth.uid() = handyman_id)
  WITH CHECK (auth.uid() = handyman_id);

-- RLS Policies for chat_messages
CREATE POLICY "Users can view messages in their appointments"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = chat_messages.appointment_id
      AND (appointments.customer_id = auth.uid() OR appointments.handyman_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their appointments"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = appointment_id
      AND (appointments.customer_id = auth.uid() OR appointments.handyman_id = auth.uid())
    )
  );

-- RLS Policies for job_sessions
CREATE POLICY "Customers can view job sessions for their appointments"
  ON job_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = job_sessions.appointment_id
      AND appointments.customer_id = auth.uid()
    )
  );

CREATE POLICY "Handymen can view their job sessions"
  ON job_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = handyman_id);

CREATE POLICY "Handymen can create job sessions"
  ON job_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = handyman_id);

CREATE POLICY "Handymen can update their job sessions"
  ON job_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = handyman_id)
  WITH CHECK (auth.uid() = handyman_id);

-- RLS Policies for location_tracking
CREATE POLICY "Customers can view location for their appointments"
  ON location_tracking FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.id = location_tracking.appointment_id
      AND appointments.customer_id = auth.uid()
    )
  );

CREATE POLICY "Handymen can view their location tracking"
  ON location_tracking FOR SELECT
  TO authenticated
  USING (auth.uid() = handyman_id);

CREATE POLICY "Handymen can insert location updates"
  ON location_tracking FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = handyman_id);

CREATE POLICY "Handymen can update their location"
  ON location_tracking FOR UPDATE
  TO authenticated
  USING (auth.uid() = handyman_id)
  WITH CHECK (auth.uid() = handyman_id);