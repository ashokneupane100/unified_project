import React from "react";
import { Redirect, usePathname } from "expo-router";

export default function OnlineHomeNotFoundFallbackRoute() {
  const pathname = usePathname() || "/";
  const match = pathname.match(/^\/(?:(?:en|ne)\/)?jobs\/(\d+)(?:\/|$)/i);
  if (match?.[1]) {
    return <Redirect href={`/job/${match[1]}`} />;
  }
  return <Redirect href="/(tabs)" />;
}
