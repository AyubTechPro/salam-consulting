import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;
let cachedAdminKeyFingerprint: string | null = null;

let cachedPublicClient: SupabaseClient | null = null;
let cachedPublicKeyFingerprint: string | null = null;

function isValidSupabaseUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('placeholder-project.supabase.co')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.length < 20 || trimmed === 'placeholder-key') {
    return false;
  }
  // Supabase keys (JWT / sb_secret_ / sb_publishable_) are strictly printable ASCII with no whitespace.
  // Rejecting non-ASCII placeholder values prevents undici Headers ByteString TypeError at runtime.
  return /^[\x21-\x7E]+$/.test(trimmed);
}

export function isSupabaseAdminConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return isValidSupabaseUrl(url) && isValidSupabaseKey(serviceKey);
}

/**
 * Returns a server-only Supabase client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Returns null if Supabase is not configured (never falls back to placeholder hosts or anon key).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!isValidSupabaseUrl(url) || !isValidSupabaseKey(serviceKey)) {
    return null;
  }

  const fingerprint = `${url}::${serviceKey.slice(0, 8)}`;
  if (cachedAdminClient && cachedAdminKeyFingerprint === fingerprint) {
    return cachedAdminClient;
  }

  cachedAdminClient = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  cachedAdminKeyFingerprint = fingerprint;
  return cachedAdminClient;
}

/**
 * Returns a server-side Supabase client for public read-only CMS tables (destinations, partners).
 * Prefers the anon key (enforcing public SELECT RLS), or returns null if unconfigured.
 */
export function getSupabasePublic(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!isValidSupabaseUrl(url) || !isValidSupabaseKey(anonKey)) {
    return getSupabaseAdmin();
  }

  const fingerprint = `${url}::${anonKey.slice(0, 8)}`;
  if (cachedPublicClient && cachedPublicKeyFingerprint === fingerprint) {
    return cachedPublicClient;
  }

  cachedPublicClient = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  cachedPublicKeyFingerprint = fingerprint;
  return cachedPublicClient;
}
