-- Fix analytics_events RLS policies to allow analytics tracking
-- The tracking API needs to be able to insert events

-- Allow anyone to insert analytics events (needed for anonymous tracking)
CREATE POLICY "Anyone can insert analytics events" ON analytics_events
  FOR INSERT
  WITH CHECK (true);
