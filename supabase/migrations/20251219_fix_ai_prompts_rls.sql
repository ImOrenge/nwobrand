-- Fix: Update RLS policy for ai_inquiry_prompts table
-- Drop the existing policy
DROP POLICY IF EXISTS "Admins can manage prompts" ON ai_inquiry_prompts;

-- Create a simpler policy that doesn't query auth.users
CREATE POLICY "Admins can manage prompts" ON ai_inquiry_prompts
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  )
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  );
