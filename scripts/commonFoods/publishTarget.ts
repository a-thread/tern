export function publishTarget(env: Record<string, string | undefined>) {
  // `||`, not `??`: a blank line in .env loads as an empty string.
  const url = env.SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY.');
  return { url, key };
}
