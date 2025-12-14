-- Add cover_image_url column to logs table
-- Run this migration if the column doesn't exist yet

ALTER TABLE logs ADD COLUMN IF NOT EXISTS cover_image_url text;

-- No index needed for cover_image_url as it's not used for filtering
