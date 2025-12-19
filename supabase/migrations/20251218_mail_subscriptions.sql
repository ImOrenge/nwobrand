-- Create mail_subscriptions table
CREATE TABLE mail_subscriptions (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  consent boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK (status IN ('none', 'pending', 'active', 'unsub')) DEFAULT 'none',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE mail_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view and update their own subscription
CREATE POLICY "Users can view own subscription" ON mail_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription" ON mail_subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription" ON mail_subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin can view all subscriptions (for SIGNAL sending)
CREATE POLICY "Admin can view all subscriptions" ON mail_subscriptions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'is_admin' = 'true'
    )
  );

-- Create index for email lookups
CREATE INDEX idx_mail_subscriptions_email ON mail_subscriptions(email);

-- Create index for status queries (for finding active subscribers)
CREATE INDEX idx_mail_subscriptions_status ON mail_subscriptions(status) WHERE status = 'active';

-- Create trigger to update updated_at
CREATE TRIGGER update_mail_subscriptions_updated_at
BEFORE UPDATE ON mail_subscriptions
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Create table to track sent emails (prevent duplicates within 24h)
CREATE TABLE mail_sent_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  log_id uuid,
  email text NOT NULL,
  sent_at timestamptz DEFAULT now()
);

-- Enable RLS on mail_sent_log
ALTER TABLE mail_sent_log ENABLE ROW LEVEL SECURITY;

-- Only admin can view sent log
CREATE POLICY "Admin can view mail sent log" ON mail_sent_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'is_admin' = 'true'
    )
  );

-- Index for duplicate prevention check
CREATE INDEX idx_mail_sent_log_dedup ON mail_sent_log(log_id, email, sent_at);
