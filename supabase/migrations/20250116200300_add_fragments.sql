-- Add fragments column to logs table
ALTER TABLE logs ADD COLUMN IF NOT EXISTS fragments jsonb DEFAULT '{}'::jsonb;

COMMENT ON COLUMN logs.fragments IS 'Fragment bodies stored as key-value pairs: { "f01": "content", "f02": "content", ... }';
