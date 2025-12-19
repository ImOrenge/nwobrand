-- Add PortOne support to payments table
-- This migration adds a new column to store PortOne payment response

-- Add portone_response column to store PortOne API response
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS portone_response jsonb;

-- Make toss_response nullable (for backward compatibility)
-- Note: This is already nullable in the original schema

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_payments_portone_response ON payments USING gin (portone_response);

-- Add comment for documentation
COMMENT ON COLUMN payments.portone_response IS 'Full response from PortOne API (V2)';
