-- Create payment_sessions table
CREATE TABLE payment_sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id text NOT NULL UNIQUE,
  log_id uuid NOT NULL REFERENCES logs(id) ON DELETE CASCADE,
  customer_email text NOT NULL,
  customer_name text,
  amount integer NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE payments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id uuid REFERENCES payment_sessions(id) ON DELETE SET NULL,
  log_id uuid NOT NULL REFERENCES logs(id) ON DELETE CASCADE,
  
  -- Toss Payments fields
  payment_key text NOT NULL UNIQUE,
  order_id text NOT NULL,
  order_name text NOT NULL,
  
  -- Payment details
  method text, -- 카드, 가상계좌, 간편결제 등
  total_amount integer NOT NULL,
  status text NOT NULL CHECK (status IN ('READY', 'IN_PROGRESS', 'WAITING_FOR_DEPOSIT', 'DONE', 'CANCELED', 'PARTIAL_CANCELED', 'ABORTED', 'EXPIRED')),
  
  -- Customer info
  customer_email text NOT NULL,
  customer_name text,
  
  -- Access control
  access_granted_at timestamptz,
  access_expires_at timestamptz,
  
  -- Metadata
  toss_response jsonb, -- Full response from Toss Payments API
  
  -- Timestamps
  requested_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE payment_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payment_sessions
-- Users can view their own sessions
CREATE POLICY "Users can view their own payment sessions" ON payment_sessions
  FOR SELECT
  USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email');

-- Admin can view all sessions (via service role, which bypasses RLS)

-- RLS Policies for payments
-- Users can view their own payments
CREATE POLICY "Users can view their own payments" ON payments
  FOR SELECT
  USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email');

-- Public cannot insert/update/delete (only server with service role can)

-- Create indexes for better performance
CREATE INDEX idx_payment_sessions_order_id ON payment_sessions(order_id);
CREATE INDEX idx_payment_sessions_log_id ON payment_sessions(log_id);
CREATE INDEX idx_payment_sessions_customer_email ON payment_sessions(customer_email);

CREATE INDEX idx_payments_payment_key ON payments(payment_key);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_log_id ON payments(log_id);
CREATE INDEX idx_payments_customer_email ON payments(customer_email);

-- Update triggers for updated_at
CREATE TRIGGER update_payment_sessions_updated_at
BEFORE UPDATE ON payment_sessions
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
BEFORE UPDATE ON payments
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
