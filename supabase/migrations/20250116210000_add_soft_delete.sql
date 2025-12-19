-- Add soft delete support to logs table
ALTER TABLE logs ADD COLUMN IF NOT EXISTS deleted_at timestamptz DEFAULT NULL;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_logs_deleted_at ON logs(deleted_at);

-- Add comment for documentation
COMMENT ON COLUMN logs.deleted_at IS 'Timestamp when log was soft-deleted by admin. NULL means not deleted. Purchased users can still access deleted logs.';
