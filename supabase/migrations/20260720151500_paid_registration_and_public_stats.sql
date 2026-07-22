-- Public stats function for Landing page to get real registration counts
CREATE OR REPLACE FUNCTION get_public_stats()
RETURNS json
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT json_build_object(
    'orgs_count', (SELECT count(*) FROM organizations WHERE is_active = true),
    'students_count', (SELECT count(*) FROM students)
  );
$$;

-- Grant execution permissions to anon and authenticated users
GRANT EXECUTE ON FUNCTION get_public_stats() TO anon, authenticated;
