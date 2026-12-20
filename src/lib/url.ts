const SAFE_RELATIVE_PATH_REGEX = /^\/(?!\/)[^\s\\<>'"]*$/;

export function isSafeHttpUrl(
  value: string,
  options: { allowRelative?: boolean } = {}
): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;

  if (options.allowRelative && trimmed.startsWith('/')) {
    return SAFE_RELATIVE_PATH_REGEX.test(trimmed);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') {
    return false;
  }

  if (!parsed.hostname || parsed.username || parsed.password) {
    return false;
  }

  return true;
}

const CONFIGURED_IMAGE_HOSTS = new Set([
  'salamconsultingedu.com',
  'www.salamconsultingedu.com',
  'images.unsplash.com',
]);

export function isConfiguredImageUrl(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith('/')) {
    return SAFE_RELATIVE_PATH_REGEX.test(trimmed);
  }

  if (!isSafeHttpUrl(trimmed)) {
    return false;
  }

  try {
    const { hostname } = new URL(trimmed);
    const normalizedHost = hostname.toLowerCase();
    if (CONFIGURED_IMAGE_HOSTS.has(normalizedHost)) {
      return true;
    }
    if (normalizedHost.endsWith('.supabase.co') && normalizedHost.length > '.supabase.co'.length) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
