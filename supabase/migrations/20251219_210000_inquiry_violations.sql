-- Create inquiry violations tracking table
CREATE TABLE inquiry_violations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  violation_type text NOT NULL CHECK (violation_type IN ('profanity', 'spam', 'abuse')) DEFAULT 'profanity',
  violation_count integer DEFAULT 1,
  banned_until timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Index for fast user lookups
CREATE INDEX idx_inquiry_violations_user_id ON inquiry_violations(user_id);
CREATE INDEX idx_inquiry_violations_banned ON inquiry_violations(banned_until) WHERE banned_until IS NOT NULL;

-- Enable RLS
ALTER TABLE inquiry_violations ENABLE ROW LEVEL SECURITY;

-- Users can view their own violations
CREATE POLICY "Users can view own violations" ON inquiry_violations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can view all violations
CREATE POLICY "Admins can view all violations" ON inquiry_violations
  FOR SELECT
  TO authenticated
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  );

-- Trigger to update updated_at
CREATE TRIGGER update_inquiry_violations_updated_at
BEFORE UPDATE ON inquiry_violations
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE inquiry_violations;
