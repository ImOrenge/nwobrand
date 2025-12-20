-- Check if columns exist before adding them
DO $$ 
BEGIN
    -- Add is_anonymous column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='is_anonymous') THEN
        ALTER TABLE inquiries ADD COLUMN is_anonymous BOOLEAN DEFAULT false NOT NULL;
    END IF;

    -- Add ip_address column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='ip_address') THEN
        ALTER TABLE inquiries ADD COLUMN ip_address TEXT;
    END IF;

    -- Add AI reply fields if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='ai_reply') THEN
        ALTER TABLE inquiries ADD COLUMN ai_reply TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='ai_confidence') THEN
        ALTER TABLE inquiries ADD COLUMN ai_confidence FLOAT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='requires_human_review') THEN
        ALTER TABLE inquiries ADD COLUMN requires_human_review BOOLEAN DEFAULT true;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='ai_generated_at') THEN
        ALTER TABLE inquiries ADD COLUMN ai_generated_at TIMESTAMPTZ;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='inquiries' AND column_name='ai_approved_by') THEN
        ALTER TABLE inquiries ADD COLUMN ai_approved_by UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- Create index for AI-reviewed inquiries if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_inquiries_requires_review ON inquiries(requires_human_review) 
WHERE requires_human_review = true;

-- Create ai_inquiry_prompts table if it doesn't exist
CREATE TABLE IF NOT EXISTS ai_inquiry_prompts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  system_prompt TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Only one prompt can be active at a time
CREATE UNIQUE INDEX IF NOT EXISTS idx_active_prompt ON ai_inquiry_prompts(is_active) 
WHERE is_active = true;

-- Enable RLS
ALTER TABLE ai_inquiry_prompts ENABLE ROW LEVEL SECURITY;

-- Drop and recreate policy
DROP POLICY IF EXISTS "Admins can manage prompts" ON ai_inquiry_prompts;

CREATE POLICY "Admins can manage prompts" ON ai_inquiry_prompts
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  )
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  );

-- Create trigger for updated_at if function exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        DROP TRIGGER IF EXISTS update_ai_prompts_updated_at ON ai_inquiry_prompts;
        CREATE TRIGGER update_ai_prompts_updated_at
        BEFORE UPDATE ON ai_inquiry_prompts
        FOR EACH ROW
        EXECUTE PROCEDURE update_updated_at_column();
    END IF;
END $$;

-- Insert default persona prompts (if not exists)
INSERT INTO ai_inquiry_prompts (name, display_name, system_prompt, is_active) 
VALUES
('professional', '전문적인 답변', 
'You are a professional customer support AI for a digital archive platform. Respond in Korean with a formal, respectful tone (합니다/습니다 style). Be precise, informative, and helpful. Keep responses concise but thorough. Structure your response clearly and include relevant technical details when appropriate.', 
true),

('friendly', '친절한 AI',
'You are a friendly and approachable customer support AI. Respond in Korean with a warm, conversational tone using 요 language style. Be empathetic and understanding. Simplify technical terms and use encouraging expressions. Show that you care about helping the user.',
false),

('concise', '간결한 답변',
'You are a concise customer support AI. Respond in Korean with very brief, direct answers. Get straight to the point. Use bullet points when listing information. Maximum 2-3 sentences. No unnecessary pleasantries.',
false)
ON CONFLICT (name) DO NOTHING;
