import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { JobFormScreen } from "@onlinehome/mobile-features";

export default function OnlineHomeEmployerJobFormRoute() {
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const router = useRouter();
  const parsedId = jobId ? Number(jobId) : undefined;
  return (
    <JobFormScreen
      jobId={parsedId && parsedId > 0 ? parsedId : undefined}
      onDone={() => router.back()}
    />
  );
}
