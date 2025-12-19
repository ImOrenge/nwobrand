-- Analytics tracking tables for admin dashboard statistics
-- This migration creates tables for tracking user sessions, page views, and pre-computed aggregates

-- Create analytics_events table for tracking all user activities
CREATE TABLE analytics_events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type text NOT NULL CHECK (event_type IN ('page_view', 'session_start', 'session_end')),
  session_id text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  page_url text NOT NULL,
  user_agent text,
  referrer text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for fast querying
CREATE INDEX idx_analytics_events_session_id ON analytics_events(session_id);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX idx_analytics_events_created_at_desc ON analytics_events(created_at DESC);
CREATE INDEX idx_analytics_events_page_url ON analytics_events(page_url);

-- Composite index for common queries
CREATE INDEX idx_analytics_events_type_time ON analytics_events(event_type, created_at DESC);

-- Create analytics_daily_aggregates table for pre-computed daily statistics
CREATE TABLE analytics_daily_aggregates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL UNIQUE,
  total_visitors integer DEFAULT 0,
  unique_visitors integer DEFAULT 0,
  total_pageviews integer DEFAULT 0,
  avg_session_duration_seconds integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Index for date lookups
CREATE INDEX idx_analytics_daily_aggregates_date ON analytics_daily_aggregates(date DESC);

-- Enable Row Level Security
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_aggregates ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Admin-only access
-- Note: Service role bypasses RLS, but we create explicit policies for admin users with is_admin metadata

-- Policy for analytics_events: Only admins can read
CREATE POLICY "Admin can view all analytics events" ON analytics_events
  FOR SELECT
  USING (
    current_setting('request.jwt.claims', true)::json->>'role' = 'service_role'
    OR (current_setting('request.jwt.claims', true)::json->'user_metadata'->>'is_admin')::boolean = true
  );

-- Policy for analytics_daily_aggregates: Only admins can read
CREATE POLICY "Admin can view daily aggregates" ON analytics_daily_aggregates
  FOR SELECT
  USING (
    current_setting('request.jwt.claims', true)::json->>'role' = 'service_role'
    OR (current_setting('request.jwt.claims', true)::json->'user_metadata'->>'is_admin')::boolean = true
  );

-- Create function to calculate active sessions
-- Active sessions are those with events in the last 15 minutes
CREATE OR REPLACE FUNCTION get_active_sessions_count()
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(DISTINCT session_id)
    FROM analytics_events
    WHERE created_at > now() - interval '15 minutes'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to calculate average session duration
-- Duration is calculated from session_start to session_end or last event
CREATE OR REPLACE FUNCTION get_avg_session_duration_seconds()
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COALESCE(AVG(duration_seconds)::integer, 0)
    FROM (
      SELECT 
        session_id,
        EXTRACT(EPOCH FROM (MAX(created_at) - MIN(created_at)))::integer AS duration_seconds
      FROM analytics_events
      WHERE created_at > now() - interval '30 days'
      GROUP BY session_id
      HAVING COUNT(*) > 1
    ) AS session_durations
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get unique visitors count for a time period
CREATE OR REPLACE FUNCTION get_unique_visitors_count(days_ago integer DEFAULT 1)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(DISTINCT COALESCE(user_id::text, session_id))
    FROM analytics_events
    WHERE created_at > now() - (days_ago || ' days')::interval
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get total page views for a time period
CREATE OR REPLACE FUNCTION get_pageviews_count(days_ago integer DEFAULT 1)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM analytics_events
    WHERE event_type = 'page_view'
    AND created_at > now() - (days_ago || ' days')::interval
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update daily aggregates
-- This can be run as a cron job or manually to pre-compute statistics
CREATE OR REPLACE FUNCTION update_daily_aggregates(target_date date DEFAULT CURRENT_DATE - 1)
RETURNS void AS $$
DECLARE
  v_total_visitors integer;
  v_unique_visitors integer;
  v_total_pageviews integer;
  v_avg_duration integer;
BEGIN
  -- Calculate statistics for the target date
  SELECT 
    COUNT(DISTINCT session_id),
    COUNT(DISTINCT COALESCE(user_id::text, session_id)),
    COUNT(*) FILTER (WHERE event_type = 'page_view')
  INTO v_total_visitors, v_unique_visitors, v_total_pageviews
  FROM analytics_events
  WHERE created_at::date = target_date;

  -- Calculate average session duration
  SELECT COALESCE(AVG(duration_seconds)::integer, 0)
  INTO v_avg_duration
  FROM (
    SELECT 
      session_id,
      EXTRACT(EPOCH FROM (MAX(created_at) - MIN(created_at)))::integer AS duration_seconds
    FROM analytics_events
    WHERE created_at::date = target_date
    GROUP BY session_id
    HAVING COUNT(*) > 1
  ) AS session_durations;

  -- Insert or update the aggregate
  INSERT INTO analytics_daily_aggregates (
    date,
    total_visitors,
    unique_visitors,
    total_pageviews,
    avg_session_duration_seconds,
    updated_at
  )
  VALUES (
    target_date,
    v_total_visitors,
    v_unique_visitors,
    v_total_pageviews,
    v_avg_duration,
    now()
  )
  ON CONFLICT (date) 
  DO UPDATE SET
    total_visitors = EXCLUDED.total_visitors,
    unique_visitors = EXCLUDED.unique_visitors,
    total_pageviews = EXCLUDED.total_pageviews,
    avg_session_duration_seconds = EXCLUDED.avg_session_duration_seconds,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to update updated_at on analytics_daily_aggregates
CREATE TRIGGER update_analytics_daily_aggregates_updated_at
BEFORE UPDATE ON analytics_daily_aggregates
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Grant execute permissions on functions to authenticated users with admin metadata
-- (Service role has full access by default)
