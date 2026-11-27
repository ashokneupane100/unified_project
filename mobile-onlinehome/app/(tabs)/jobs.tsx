import React, { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Chip, useTheme } from "@onlinehome/mobile-ui";
import {
  EmployerStudioScreen,
  JobsBrowseScreen,
  SeekerActivityScreen,
  useMobileApp,
} from "@onlinehome/mobile-features";

export default function OnlineHomeJobsTabScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string; post?: string }>();
  const { colors } = useTheme();
  const { dict } = useMobileApp();
  const [subTab, setSubTab] = useState<"browse" | "activity" | "employer">(
    params.tab === "employer" ? "employer" : "browse",
  );

  useEffect(() => {
    if (params.tab === "employer") {
      setSubTab("employer");
    } else if (params.tab === "activity") {
      setSubTab("activity");
    }
  }, [params.tab, params.post]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ flexDirection: "row", paddingHorizontal: 16, paddingTop: 10 }}
      >
        <Chip
          label={dict.nav.browseJobs}
          icon="search-outline"
          active={subTab === "browse"}
          onPress={() => setSubTab("browse")}
        />
        <Chip
          label={dict.nav.activity}
          icon="bookmark-outline"
          active={subTab === "activity"}
          onPress={() => setSubTab("activity")}
        />
        <Chip
          label={dict.nav.hire}
          icon="briefcase-outline"
          active={subTab === "employer"}
          onPress={() => setSubTab("employer")}
        />
      </ScrollView>

      {subTab === "browse" ? (
        <JobsBrowseScreen
          onSelectJob={(jobId) => router.push(`/job/${jobId}`)}
          onRequireLogin={() => router.push("/login")}
        />
      ) : subTab === "activity" ? (
        <SeekerActivityScreen
          onSelectJob={(jobId) => router.push(`/job/${jobId}`)}
          onRequireLogin={() => router.push("/login")}
          onEditProfile={() => router.push("/profile/edit")}
        />
      ) : (
        <EmployerStudioScreen
          onRequireLogin={() => router.push("/login")}
          onCreateJob={() => router.push("/employer/job-form")}
          onEditJob={(jobId) => router.push(`/employer/job-form?jobId=${jobId}`)}
          onSelectJob={(jobId) => router.push(`/job/${jobId}`)}
        />
      )}
    </View>
  );
}
