import React, { useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Card, Chip, EmptyState, useTheme } from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";

export function SeekerActivityScreen({
  onRequireLogin,
  onSelectJob,
  onEditProfile,
}: {
  onRequireLogin: () => void;
  onSelectJob: (jobId: number) => void;
  onEditProfile?: () => void;
}) {
  const { colors, fs, lh, ico } = useTheme();
  const { api, dict, locale, session } = useMobileApp();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"applied" | "saved">("applied");

  const appliedQuery = useQuery({
    queryKey: ["jobs-applied", locale],
    queryFn: () => api.jobs.myApplications(),
    enabled: Boolean(session) && tab === "applied",
  });

  const savedQuery = useQuery({
    queryKey: ["jobs-saved", locale],
    queryFn: () => api.jobs.saved(),
    enabled: Boolean(session) && tab === "saved",
  });

  const withdrawMutation = useMutation({
    mutationFn: (applicationId: number) => api.jobs.withdrawApplication(applicationId),
    onSuccess: () => {
      Alert.alert("Withdrawn", "Your application has been withdrawn.");
      void qc.invalidateQueries({ queryKey: ["jobs-applied"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not withdraw.");
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: (jobId: number) => api.jobs.toggleSave(jobId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["jobs-saved"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  if (!session) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Card style={{ width: "100%", gap: 14, alignItems: "center", paddingVertical: 26 }}>
          <View style={[styles.lockCircle, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="bookmark-outline" size={ico(30)} color={colors.primary} />
          </View>
          <Text style={[styles.heading, { color: colors.text, fontSize: fs(19), textAlign: "center" }]}>
            {dict.auth.welcomeBack}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: fs(14), lineHeight: lh(14), textAlign: "center" }}>
            {dict.auth.subtitle}
          </Text>
          <Button title={dict.nav.login} icon="log-in-outline" onPress={onRequireLogin} style={{ width: "100%" }} />
        </Card>
      </View>
    );
  }

  const appliedItems = appliedQuery.data?.data ?? [];
  const savedItems = savedQuery.data?.data ?? [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={tab === "applied" ? appliedQuery.isRefetching : savedQuery.isRefetching}
          tintColor={colors.primary}
          onRefresh={() =>
            void (tab === "applied" ? appliedQuery.refetch() : savedQuery.refetch())
          }
        />
      }
    >
      {onEditProfile ? (
        <Card style={[styles.profileBanner, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#ffffff", fontWeight: "900", fontSize: fs(15.5) }}>
              {dict.profile.title}
            </Text>
            <Text style={{ color: "#cbd5e1", fontSize: fs(12.5), marginTop: 2 }}>
              Keep your default CV updated for 1-tap applications.
            </Text>
          </View>
          <Button title="Edit CV" variant="secondary" size="sm" icon="document-text-outline" onPress={onEditProfile} />
        </Card>
      ) : null}

      <View style={styles.tabRow}>
        <Chip
          label={`${dict.jobs.myApplications} (${appliedItems.length})`}
          icon="paper-plane-outline"
          active={tab === "applied"}
          onPress={() => setTab("applied")}
        />
        <Chip
          label={`${dict.jobs.savedJobs} (${savedItems.length})`}
          icon="bookmark-outline"
          active={tab === "saved"}
          onPress={() => setTab("saved")}
        />
      </View>

      {tab === "applied" ? (
        appliedItems.length === 0 ? (
          <EmptyState
            icon="paper-plane-outline"
            title="No applications yet"
            subtitle="Browse open Nepal vacancies and apply free with your saved CV."
          />
        ) : (
          appliedItems.map((app) => (
            <Card key={app.id} style={{ marginBottom: 12, gap: 8 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heading, { color: colors.text, fontSize: fs(16.5) }]}>
                    {app.jobTitle}
                  </Text>
                  <Text style={{ color: colors.cobalt, fontSize: fs(13.5), fontWeight: "700", marginTop: 2 }}>
                    {app.companyName}
                  </Text>
                </View>
                <Badge label={app.status} tone="primary" icon="checkmark-circle" />
              </View>

              <View style={styles.badgeRow}>
                {app.trainingStage ? (
                  <Badge label={app.trainingStage.replace(/_/g, " ")} tone="accent" />
                ) : null}
                <Badge
                  label={app.trainingFeePaid ? "Training Paid" : "Rs. 500 Kalanki Training"}
                  tone={app.trainingFeePaid ? "success" : "warning"}
                  icon={app.trainingFeePaid ? "shield-checkmark" : "school-outline"}
                />
              </View>

              <View style={styles.actionRow}>
                <Button
                  title="View Job"
                  variant="outline"
                  size="sm"
                  icon="open-outline"
                  onPress={() => onSelectJob(app.jobId)}
                  style={{ flex: 1 }}
                />
                <Button
                  title={dict.jobs.withdraw}
                  variant="ghost"
                  size="sm"
                  icon="trash-outline"
                  loading={withdrawMutation.isPending}
                  onPress={() =>
                    Alert.alert(
                      "Withdraw Application?",
                      `Remove your application for "${app.jobTitle}"?`,
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Withdraw",
                          style: "destructive",
                          onPress: () => withdrawMutation.mutate(app.id),
                        },
                      ],
                    )
                  }
                />
              </View>
            </Card>
          ))
        )
      ) : savedItems.length === 0 ? (
        <EmptyState
          icon="bookmark-outline"
          title="No saved jobs"
          subtitle="Tap the bookmark icon on any vacancy to save it for later."
        />
      ) : (
        savedItems.map((job) => (
          <Card key={job.id} style={{ marginBottom: 12, gap: 8 }}>
            <Text style={[styles.heading, { color: colors.text, fontSize: fs(16.5) }]}>
              {job.title}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Ionicons name="location-outline" size={ico(15)} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, fontSize: fs(13.5), flex: 1 }}>
                {job.companyName} · {job.location}
              </Text>
            </View>
            <View style={styles.actionRow}>
              <Button
                title="View & Apply"
                icon="arrow-forward-outline"
                variant="cobalt"
                size="sm"
                onPress={() => onSelectJob(job.id)}
                style={{ flex: 1 }}
              />
              <Button
                title="Remove"
                icon="bookmark-outline"
                variant="outline"
                size="sm"
                onPress={() => unsaveMutation.mutate(job.id)}
              />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", padding: 18 },
  lockCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { padding: 15, paddingBottom: 120 },
  profileBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  tabRow: { flexDirection: "row", marginBottom: 14 },
  heading: { fontWeight: "900" },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
});
