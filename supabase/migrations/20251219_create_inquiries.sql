-- Create inquiries table for 1:1 customer support
CREATE TABLE inquiries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user_email text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'accepted', 'answered', 'rejected', 'closed')) DEFAULT 'pending',
  admin_reply text,
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  replied_at timestamptz
);

-- Create indexes for performance
CREATE INDEX idx_inquiries_user_id ON inquiries(user_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);
CREATE INDEX idx_inquiries_created_at ON inquiries(created_at DESC);

-- Enable Row Level Security
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

-- Users can view only their own inquiries
CREATE POLICY "Users can view own inquiries" ON inquiries
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own inquiries
CREATE POLICY "Users can create inquiries" ON inquiries
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admins can view all inquiries
CREATE POLICY "Admins can view all inquiries" ON inquiries
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'is_admin' = 'true'
    )
  );

-- Admins can update all inquiries (for accepting, replying, closing)
CREATE POLICY "Admins can update inquiries" ON inquiries
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'is_admin' = 'true'
    )
  );

-- Users can update their own inquiries (for closing)
CREATE POLICY "Users can close own inquiries" ON inquiries
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_inquiries_updated_at
BEFORE UPDATE ON inquiries
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Enable Realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE inquiries;
