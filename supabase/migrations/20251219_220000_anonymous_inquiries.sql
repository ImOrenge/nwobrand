-- Modify inquiries table to support anonymous users
ALTER TABLE inquiries 
  ALTER COLUMN user_id DROP NOT NULL;

-- Add IP address tracking for anonymous users
ALTER TABLE inquiries 
  ADD COLUMN ip_address text;

-- Add inquiry count for anonymous users
ALTER TABLE inquiries 
  ADD COLUMN is_anonymous boolean DEFAULT false;

-- Create index for IP-based lookups
CREATE INDEX idx_inquiries_ip_address ON inquiries(ip_address) WHERE ip_address IS NOT NULL;

-- Update RLS policies to allow anonymous inquiries
CREATE POLICY "Anonymous users can create inquiries" ON inquiries
  FOR INSERT
  TO anon
  WITH CHECK (is_anonymous = true AND user_id IS NULL);

-- Anonymous users can view their own inquiries by IP
CREATE POLICY "Anonymous users can view own inquiries" ON inquiries
  FOR SELECT
  TO anon
  USING (ip_address = current_setting('request.headers')::json->>'x-forwarded-for');

-- Modify violations table for anonymous users
ALTER TABLE inquiry_violations
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE inquiry_violations
  ADD COLUMN ip_address text;

CREATE INDEX idx_inquiry_violations_ip ON inquiry_violations(ip_address) WHERE ip_address IS NOT NULL;

-- Anonymous violations policy
CREATE POLICY "Anonymous users can view own violations" ON inquiry_violations
  FOR SELECT
  TO anon
  USING (ip_address = current_setting('request.headers')::json->>'x-forwarded-for');
