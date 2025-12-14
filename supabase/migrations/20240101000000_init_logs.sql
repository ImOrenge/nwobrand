-- Create the logs table
CREATE TABLE logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  subtitle text,
  slug text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  excerpt text,
  toc jsonb,
  body_md text,
  tags text[],
  access_url text,
  price_krw integer DEFAULT 9900,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

-- Create policies

-- 1. Public can view only published logs
CREATE POLICY "Public can view published logs" ON logs
  FOR SELECT
  USING (status = 'published');

-- 2. Service Role (Admin) can do everything
-- Note: Service Role bypasses RLS by default, but explicit policies for authenticated users (if we add auth later) are good practice.
-- For MVP, we rely on the Service Role Key for Admin operations on the server side.

-- Create function to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_logs_updated_at
BEFORE UPDATE ON logs
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
