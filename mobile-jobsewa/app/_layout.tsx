import React from "react";
import { Stack, usePathname, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { jobsewaTheme } from "@onlinehome/mobile-ui";
import { MobileAppProvider } from "@onlinehome/mobile-features";

const extra = (Constants.expoConfig?.extra ?? {}) as {
  apiBaseUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
};

function getWhatsAppBottomOffset(pathname: string): number {
  // All main tabs show only the bottom tab bar (~62px); Post Job lives in the top header
  if (
    pathname === "/" ||
    pathname === "/activity" ||
    pathname === "/hire" ||
    pathname === "/account"
  ) {
    return 76;
  }
  // Stack pages (Job Details, Forms, Profile, Login) have no bottom tab bar
  return 18;
}

export default function JobSewaRootLayout() {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const whatsappBottomOffset = getWhatsAppBottomOffset(pathname);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <MobileAppProvider
          appId="jobsewa_mobile"
          scheme="jobsewa"
          theme={jobsewaTheme}
          whatsappBottomOffset={whatsappBottomOffset}
          onNotificationJobTap={(jobId) => router.push(`/job/${jobId}`)}
          apiBaseUrl={
            process.env.EXPO_PUBLIC_JOBSEWA_API_URL ||
            process.env.EXPO_PUBLIC_API_BASE_URL ||
            extra.apiBaseUrl ||
            "https://www.jobsewa.org"
          }
          supabaseUrl={
            process.env.EXPO_PUBLIC_SUPABASE_URL ||
            extra.supabaseUrl ||
            "https://edprxvdtxhpeoxztcmon.supabase.co"
          }
          supabaseAnonKey={
            process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || extra.supabaseAnonKey || ""
          }
        >
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="login" options={{ presentation: "modal" }} />
            <Stack.Screen name="auth/callback" />
            <Stack.Screen
              name="job/[id]"
              options={{
                headerShown: true,
                title: "Job Vacancy",
                headerStyle: { backgroundColor: "#0d3056" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontWeight: "900" },
              }}
            />
            <Stack.Screen
              name="employer/job-form"
              options={{
                headerShown: true,
                title: "Post / Edit Vacancy",
                headerStyle: { backgroundColor: "#0d3056" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontWeight: "900" },
              }}
            />
            <Stack.Screen
              name="profile/edit"
              options={{
                headerShown: true,
                title: "Seeker Profile & CV",
                headerStyle: { backgroundColor: "#0d3056" },
                headerTintColor: "#ffffff",
                headerTitleStyle: { fontWeight: "900" },
              }}
            />
            <Stack.Screen name="jobs/[id]" />
            <Stack.Screen name="jobs/index" />
          </Stack>
        </MobileAppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
