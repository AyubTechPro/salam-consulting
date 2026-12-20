const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const VIP_LOCAL_PARTS = new Set([
  'ceo',
  'rector',
  'dean',
  'president',
  'provost',
  'admissions',
  'partnerships',
  'international',
  'b2b',
  'corporate',
]);

const VIP_DOMAIN_LABELS = new Set([
  'university',
  'univ',
  'college',
  'harvard',
  'stanford',
  'mit',
  'ox',
  'cam',
]);

export function isVipEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === normalized.length - 1) return false;

  const localPart = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);

  if (domain.endsWith('.edu') || /\.edu\.[a-z]{2,}$/.test(domain) || /\.ac\.[a-z]{2,}$/.test(domain)) {
    return true;
  }

  const domainLabels = domain.split('.');
  if (domainLabels.some((label) => VIP_DOMAIN_LABELS.has(label))) {
    return true;
  }

  const localTokens = localPart.split(/[._+-]+/);
  return localTokens.some((token) => VIP_LOCAL_PARTS.has(token));
}
