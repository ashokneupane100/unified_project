import React from "react";
import { useRouter } from "expo-router";
import { SeekerActivityScreen } from "@onlinehome/mobile-features";

export default function JobSewaActivityTab() {
  const router = useRouter();
  return (
    <SeekerActivityScreen
      onSelectJob={(jobId) => router.push(`/job/${jobId}`)}
      onRequireLogin={() => router.push("/login")}
      onEditProfile={() => router.push("/profile/edit")}
    />
  );
}
