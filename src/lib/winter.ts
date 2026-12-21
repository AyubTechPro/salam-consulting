/**
 * Seasonal New Year 2027 Winter Edition activation logic.
 *
 * Rules:
 * - `NEXT_PUBLIC_WINTER_THEME === 'false'` explicitly disables all winter UI.
 * - `NEXT_PUBLIC_WINTER_THEME === 'true'` explicitly enables winter UI regardless of date.
 * - Otherwise auto-active from December 1 through January 15 (inclusive),
 *   auto-expiring on January 16 without requiring a deploy.
 */
export function isWinterEditionActive(
  now: Date = new Date(),
  envFlag: string | undefined = process.env.NEXT_PUBLIC_WINTER_THEME
): boolean {
  const normalized = envFlag?.trim().toLowerCase();
  if (normalized === 'false' || normalized === '0' || normalized === 'off') {
    return false;
  }
  if (normalized === 'true' || normalized === '1' || normalized === 'on') {
    return true;
  }

  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  // Active Dec 1 .. Dec 31 and Jan 1 .. Jan 15 (auto-expires Jan 16+)
  return month === 11 || (month === 0 && day <= 15);
}
