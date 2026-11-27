import React from "react";
import { useRouter } from "expo-router";
import { EmployerStudioScreen } from "@onlinehome/mobile-features";

export default function JobSewaHireTab() {
  const router = useRouter();
  return (
    <EmployerStudioScreen
      onRequireLogin={() => router.push("/login")}
      onCreateJob={() => router.push("/employer/job-form")}
      onEditJob={(jobId) => router.push(`/employer/job-form?jobId=${jobId}`)}
      onSelectJob={(jobId) => router.push(`/job/${jobId}`)}
    />
  );
}
