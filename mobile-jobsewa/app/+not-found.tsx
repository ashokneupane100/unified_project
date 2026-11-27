import React from "react";
import { Redirect, usePathname } from "expo-router";

/**
 * Graceful fallback for localized App Links (e.g. /en/jobs/123, /ne/jobs/123)
 * and any unmatched external deep links.
 */
export default function NotFoundFallbackRoute() {
  const pathname = usePathname() || "/";
  const match = pathname.match(/^\/(?:(?:en|ne)\/)?jobs\/(\d+)(?:\/|$)/i);
  if (match?.[1]) {
    return <Redirect href={`/job/${match[1]}`} />;
  }
  return <Redirect href="/(tabs)" />;
}
