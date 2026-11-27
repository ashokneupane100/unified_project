import React from "react";
import { useRouter } from "expo-router";
import { SeekerProfileScreen } from "@onlinehome/mobile-features";

export default function OnlineHomeProfileEditRoute() {
  const router = useRouter();
  return <SeekerProfileScreen onSaved={() => router.back()} />;
}
