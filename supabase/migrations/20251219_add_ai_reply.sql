-- Add AI reply fields to inquiries table
ALTER TABLE inquiries 
ADD COLUMN ai_reply TEXT,
ADD COLUMN ai_confidence FLOAT,
ADD COLUMN requires_human_review BOOLEAN DEFAULT true,
ADD COLUMN ai_generated_at TIMESTAMPTZ,
ADD COLUMN ai_approved_by UUID REFERENCES auth.users(id);

-- Create index for filtering AI-reviewed inquiries
CREATE INDEX idx_inquiries_requires_review ON inquiries(requires_human_review) 
WHERE requires_human_review = true;

-- Create table for AI persona and prompt management
CREATE TABLE ai_inquiry_prompts (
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
CREATE UNIQUE INDEX idx_active_prompt ON ai_inquiry_prompts(is_active) 
WHERE is_active = true;

-- RLS policies
ALTER TABLE ai_inquiry_prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage prompts" ON ai_inquiry_prompts
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid()
      AND raw_user_meta_data->>'is_admin' = 'true'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_ai_prompts_updated_at
BEFORE UPDATE ON ai_inquiry_prompts
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Insert default persona prompts
INSERT INTO ai_inquiry_prompts (name, display_name, system_prompt, is_active) VALUES
('professional', '전문적인 답변', 
'You are a professional customer support AI for a digital archive platform. Respond in Korean with a formal, respectful tone (합니다/습니다 style). Be precise, informative, and helpful. Keep responses concise but thorough. Structure your response clearly and include relevant technical details when appropriate.', 
true),

('friendly', '친절한 AI',
'You are a friendly and approachable customer support AI. Respond in Korean with a warm, conversational tone using 요 language style. Be empathetic and understanding. Simplify technical terms and use encouraging expressions. Show that you care about helping the user.',
false),

('concise', '간결한 답변',
'You are a concise customer support AI. Respond in Korean with very brief, direct answers. Get straight to the point. Use bullet points when listing information. Maximum 2-3 sentences. No unnecessary pleasantries.',
false);
