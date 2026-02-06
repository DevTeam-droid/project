/*
  # Update Tables for Handyman Dashboard

  1. Changes to `job_sessions`
    - Add customer_id field
    - Drop foreign key to handyman table
    - Add foreign key to handyman_profiles table
    
  2. Changes to `location_tracking`
    - Drop foreign key to handyman table
    - Add foreign key to handyman_profiles table
    
  3. Changes to `chat_messages`
    - Add sender_type field
    - Add read field for message read status
    
  4. New Table `payments`
    - Track all payment transactions
    - Link to job_sessions and appointments
    - Store Stripe payment details

  5. Security
    - Update RLS policies for all modified tables
    - Add policies for new payments table
*/

-- Update job_sessions table
DO $$
BEGIN
  -- Add customer_id if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'job_sessions' AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE job_sessions ADD COLUMN customer_id uuid REFERENCES profiles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Drop old foreign key and add new one for job_sessions
ALTER TABLE job_sessions DROP CONSTRAINT IF EXISTS job_sessions_handyman_id_fkey;
ALTER TABLE job_sessions ADD CONSTRAINT job_sessions_handyman_id_fkey 
  FOREIGN KEY (handyman_id) REFERENCES handyman_profiles(id) ON DELETE CASCADE;

-- Update location_tracking foreign key
ALTER TABLE location_tracking DROP CONSTRAINT IF EXISTS location_tracking_handyman_id_fkey;
ALTER TABLE location_tracking ADD CONSTRAINT location_tracking_handyman_id_fkey 
  FOREIGN KEY (handyman_id) REFERENCES handyman_profiles(id) ON DELETE CASCADE;

-- Update chat_messages table
DO $$
BEGIN
  -- Add sender_type if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'sender_type'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN sender_type text DEFAULT 'customer' 
      CHECK (sender_type IN ('customer', 'handyman'));
  END IF;
  
  -- Add read field if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'read'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN read boolean DEFAULT false;
  END IF;
END $$;

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_session_id uuid REFERENCES job_sessions(id) ON DELETE SET NULL,
  appointment_id uuid REFERENCES appointments(id) ON DELETE CASCADE NOT NULL,
  customer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  handyman_id uuid REFERENCES handyman_profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'USD',
  payment_method text DEFAULT 'card',
  stripe_payment_id text,
  stripe_payment_intent_id text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
CREATE POLICY "Handymen can view their payments"
  ON payments FOR SELECT
  TO authenticated
  USING (handyman_id IN (SELECT id FROM handyman_profiles WHERE id = (SELECT id FROM handyman_profiles WHERE id = auth.uid())));

CREATE POLICY "Customers can view their payments"
  ON payments FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "Customers can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "System can update payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid() OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()))
  WITH CHECK (customer_id = auth.uid() OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()));

-- Update RLS policies for job_sessions to include customer access
DROP POLICY IF EXISTS "Customers can view their job sessions" ON job_sessions;
CREATE POLICY "Customers can view their job sessions"
  ON job_sessions FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid());

DROP POLICY IF EXISTS "Handymen can view their job sessions" ON job_sessions;
CREATE POLICY "Handymen can view their job sessions"
  ON job_sessions FOR SELECT
  TO authenticated
  USING (handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Handymen can create job sessions" ON job_sessions;
CREATE POLICY "Handymen can create job sessions"
  ON job_sessions FOR INSERT
  TO authenticated
  WITH CHECK (handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Handymen can update their job sessions" ON job_sessions;
CREATE POLICY "Handymen can update their job sessions"
  ON job_sessions FOR UPDATE
  TO authenticated
  USING (handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()))
  WITH CHECK (handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid()));

-- Update RLS policies for chat_messages
DROP POLICY IF EXISTS "Users can view messages for their appointments" ON chat_messages;
CREATE POLICY "Users can view messages for their appointments"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (
    appointment_id IN (
      SELECT id FROM appointments 
      WHERE customer_id = auth.uid() 
      OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can send messages for their appointments" ON chat_messages;
CREATE POLICY "Users can send messages for their appointments"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    appointment_id IN (
      SELECT id FROM appointments 
      WHERE customer_id = auth.uid() 
      OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update read status" ON chat_messages;
CREATE POLICY "Users can update read status"
  ON chat_messages FOR UPDATE
  TO authenticated
  USING (
    appointment_id IN (
      SELECT id FROM appointments 
      WHERE customer_id = auth.uid() 
      OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid())
    )
  )
  WITH CHECK (
    appointment_id IN (
      SELECT id FROM appointments 
      WHERE customer_id = auth.uid() 
      OR handyman_id IN (SELECT id FROM handyman_profiles WHERE id = auth.uid())
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_job_sessions_customer ON job_sessions(customer_id);
CREATE INDEX IF NOT EXISTS idx_job_sessions_handyman ON job_sessions(handyman_id);
CREATE INDEX IF NOT EXISTS idx_payments_handyman ON payments(handyman_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_appointment ON chat_messages(appointment_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_read ON chat_messages(read);