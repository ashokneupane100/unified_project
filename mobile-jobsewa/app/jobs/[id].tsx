import React from "react";
import { Redirect, useLocalSearchParams } from "expo-router";

/**
 * Handles Android App Links / Universal Links of the form
 * `https://www.jobsewa.org/jobs/:id` -> `/job/:id`.
 */
export default function JobsDeepLinkDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const numericId = Number(id || 0);
  if (Number.isInteger(numericId) && numericId > 0) {
    return <Redirect href={`/job/${numericId}`} />;
  }
  return <Redirect href="/(tabs)" />;
}
