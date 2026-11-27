import React from "react";
import { Redirect, useLocalSearchParams } from "expo-router";

export default function OnlineHomeJobsDeepLinkDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const numericId = Number(id || 0);
  if (Number.isInteger(numericId) && numericId > 0) {
    return <Redirect href={`/job/${numericId}`} />;
  }
  return <Redirect href="/(tabs)/jobs" />;
}
