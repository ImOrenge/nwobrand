-- Add cover_image_url column to logs table
ALTER TABLE logs ADD COLUMN IF NOT EXISTS cover_image_url text;
