"use client";

import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const isPostHogConfigured =
  typeof posthogKey === 'string' &&
  posthogKey.length > 0 &&
  posthogKey !== 'phc_placeholder_key';

if (typeof window !== 'undefined' && isPostHogConfigured) {
  posthog.init(posthogKey, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    person_profiles: 'identified_only',
    capture_pageview: false,
  });
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  if (!isPostHogConfigured) {
    return <>{children}</>;
  }
  return <PHProvider client={posthog}>{children}</PHProvider>;
}

export function PostHogPageview() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isPostHogConfigured) return;
    if (pathname && typeof window !== 'undefined') {
      let url = window.origin + pathname;
      const query = searchParams.toString();
      if (query) {
        url = `${url}?${query}`;
      }
      posthog.capture('$pageview', {
        $current_url: url,
      });
    }
  }, [pathname, searchParams]);

  return null;
}
