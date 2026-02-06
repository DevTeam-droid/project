/*
  # Fix Appointments Table Foreign Key

  1. Changes
    - Drop the existing foreign key constraint from appointments.handyman_id to handyman table
    - Add new foreign key constraint from appointments.handyman_id to handyman_profiles table
    - This allows appointments to reference handymen in the handyman_profiles table

  2. Security
    - No changes to RLS policies
*/

-- Drop the existing foreign key constraint
ALTER TABLE appointments 
DROP CONSTRAINT IF EXISTS appointments_handyman_id_fkey;

-- Add new foreign key constraint to handyman_profiles
ALTER TABLE appointments 
ADD CONSTRAINT appointments_handyman_id_fkey 
FOREIGN KEY (handyman_id) 
REFERENCES handyman_profiles(id) 
ON DELETE CASCADE;