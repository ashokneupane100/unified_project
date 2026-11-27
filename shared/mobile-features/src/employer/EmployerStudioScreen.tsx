import React, { useState } from "react";
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  APPLICATION_STATUS_OPTIONS,
  type ApplicationStatus,
  type EmployerJobDto,
} from "@onlinehome/schemas";
import { Badge, Button, Card, Chip, EmptyState, useTheme } from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";
import { NepalPaymentModal } from "../payments/NepalPaymentModal";

export function EmployerStudioScreen({
  onRequireLogin,
  onCreateJob,
  onEditJob,
  onSelectJob,
}: {
  onRequireLogin: () => void;
  onCreateJob: () => void;
  onEditJob: (jobId: number) => void;
  onSelectJob: (jobId: number) => void;
}) {
  const { colors, fs, lh, ico } = useTheme();
  const { api, authMe, dict, locale, session, refreshMe } = useMobileApp();
  const qc = useQueryClient();

  const [subTab, setSubTab] = useState<"vacancies" | "applicants">("vacancies");
  const [unlockTarget, setUnlockTarget] = useState<{ jobId: number; employerId: number } | null>(
    null,
  );

  const enableEmployerMutation = useMutation({
    mutationFn: async () => {
      await api.auth.enableCapability("employer");
      await refreshMe();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["employer-jobs"] });
      void qc.invalidateQueries({ queryKey: ["employer-apps"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not enable employer mode.");
    },
  });

  const jobsQuery = useQuery({
    queryKey: ["employer-jobs", locale],
    queryFn: () => api.jobs.employerJobs(),
    enabled: Boolean(session && (authMe?.isEmployer || authMe?.isAdmin)),
  });

  const appsQuery = useQuery({
    queryKey: ["employer-apps", locale],
    queryFn: () => api.jobs.employerApplications(),
    enabled: Boolean(session && (authMe?.isEmployer || authMe?.isAdmin)),
  });

  const toggleCloseMutation = useMutation({
    mutationFn: ({ jobId, nextClosed }: { jobId: number; nextClosed: boolean }) =>
      api.jobs.update(jobId, { isClosed: nextClosed }),
    onSuccess: (_, vars) => {
      Alert.alert(
        vars.nextClosed ? "Vacancy Closed" : "Vacancy Reopened",
        vars.nextClosed
          ? "This vacancy is now hidden from public browse."
          : "This vacancy is now open for applications again.",
      );
      void qc.invalidateQueries({ queryKey: ["employer-jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not update status.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (jobId: number) => api.jobs.remove(jobId),
    onSuccess: () => {
      Alert.alert("Deleted", "Vacancy permanently deleted.");
      void qc.invalidateQueries({ queryKey: ["employer-jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not delete job.");
    },
  });

  const appStatusMutation = useMutation({
    mutationFn: ({ appId, status }: { appId: number; status: ApplicationStatus }) =>
      api.jobs.updateApplicationStatus(appId, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["employer-apps"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not update applicant status.");
    },
  });

  if (!session) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Card style={{ width: "100%", gap: 14, alignItems: "center", paddingVertical: 26 }}>
          <View style={[styles.lockCircle, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="briefcase-outline" size={ico(30)} color={colors.primary} />
          </View>
          <Text style={[styles.heading, { color: colors.text, fontSize: fs(19), textAlign: "center" }]}>
            Post Job Vacancies Free
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: fs(14), lineHeight: lh(14), textAlign: "center" }}>
            Sign in to post free jobs across Nepal, manage applicants, and unlock direct contacts anytime.
          </Text>
          <Button title={dict.nav.login} icon="log-in-outline" onPress={onRequireLogin} style={{ width: "100%" }} />
        </Card>
      </View>
    );
  }

  const jobs: EmployerJobDto[] = jobsQuery.data?.data ?? [];
  const apps = appsQuery.data?.data ?? [];
  const openCount = jobs.filter((j) => !j.isClosed).length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={jobsQuery.isRefetching || appsQuery.isRefetching}
          tintColor={colors.primary}
          onRefresh={() => {
            void jobsQuery.refetch();
            void appsQuery.refetch();
          }}
        />
      }
    >
      {/* Employer Studio Hero Card */}
      <Card style={[styles.heroCard, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#ffffff", fontWeight: "900", fontSize: fs(19) }}>
              {dict.jobs.employerStudio}
            </Text>
            <Text style={{ color: "#cbd5e1", fontSize: fs(12.5), marginTop: 2 }}>
              Free SME posting + Kalanki screening & Rs. 1,000 Direct Unlock.
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons name="briefcase" size={ico(22)} color="#fbbf24" />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{jobs.length}</Text>
            <Text style={styles.statLabel}>Total Jobs</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: "#4ade80" }]}>{openCount}</Text>
            <Text style={styles.statLabel}>Open</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: "#fbbf24" }]}>{apps.length}</Text>
            <Text style={styles.statLabel}>Applicants</Text>
          </View>
        </View>

        {!authMe?.isEmployer && !authMe?.isAdmin ? (
          <Button
            title={dict.auth.enableEmployer}
            variant="secondary"
            icon="sparkles-outline"
            loading={enableEmployerMutation.isPending}
            onPress={() => enableEmployerMutation.mutate()}
          />
        ) : (
          <Button
            title="+ Post New Vacancy Free"
            variant="cobalt"
            icon="add-circle-outline"
            onPress={onCreateJob}
          />
        )}
      </Card>

      <View style={styles.tabRow}>
        <Chip
          label={`${dict.jobs.myVacancies} (${jobs.length})`}
          icon="briefcase-outline"
          active={subTab === "vacancies"}
          onPress={() => setSubTab("vacancies")}
        />
        <Chip
          label={`${dict.jobs.applicants} (${apps.length})`}
          icon="people-outline"
          active={subTab === "applicants"}
          onPress={() => setSubTab("applicants")}
        />
      </View>

      {subTab === "vacancies" ? (
        jobs.length === 0 ? (
          <EmptyState
            icon="briefcase-outline"
            title="No vacancies posted yet"
            subtitle="Post your first job vacancy in 60 seconds — 100% free on JobSewa."
            actionLabel="Post Job Free"
            onAction={onCreateJob}
          />
        ) : (
          jobs.map((job) => (
            <Card key={job.id} style={{ marginBottom: 12, gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heading, { color: colors.text, fontSize: fs(16.5) }]}>
                    {job.title}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontSize: fs(13), marginTop: 2 }}>
                    {job.location} · {job.applicationsCount ?? 0} applicants
                  </Text>
                </View>
                <Badge
                  label={job.isClosed ? "Closed" : "Open"}
                  tone={job.isClosed ? "danger" : "success"}
                  icon={job.isClosed ? "lock-closed" : "radio-button-on"}
                />
              </View>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                <Badge label={job.workType} tone="primary" />
                <Badge label={job.jobType} tone="cobalt" />
                {job.unlock.isUnlocked ? (
                  <Badge label="Contacts Unlocked" tone="success" icon="checkmark-circle" />
                ) : (
                  <Badge label="Free Agency Screening" tone="accent" icon="shield-checkmark" />
                )}
              </View>

              {/* Edit / Close-Reopen / Delete Row */}
              <View style={styles.actionRow}>
                <Button
                  title={dict.jobs.editJob}
                  variant="outline"
                  size="sm"
                  icon="create-outline"
                  onPress={() => onEditJob(job.id)}
                  style={{ flex: 1 }}
                />
                <Button
                  title={job.isClosed ? dict.jobs.reopenJob : dict.jobs.closeJob}
                  variant="outline"
                  size="sm"
                  icon={job.isClosed ? "lock-open-outline" : "lock-closed-outline"}
                  loading={toggleCloseMutation.isPending}
                  onPress={() =>
                    toggleCloseMutation.mutate({ jobId: job.id, nextClosed: !job.isClosed })
                  }
                  style={{ flex: 1 }}
                />
                <Button
                  title=""
                  variant="ghost"
                  size="sm"
                  icon="trash-outline"
                  onPress={() =>
                    Alert.alert("Delete Vacancy?", `Permanently delete "${job.title}"?`, [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => deleteMutation.mutate(job.id),
                      },
                    ])
                  }
                />
              </View>

              {!job.unlock.isUnlocked && authMe ? (
                <Button
                  title={dict.jobs.unlockDirect}
                  icon="lock-open-outline"
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    setUnlockTarget({ jobId: job.id, employerId: authMe.jobUserId })
                  }
                />
              ) : (
                <Button
                  title="Preview Public Listing"
                  variant="ghost"
                  size="sm"
                  icon="eye-outline"
                  onPress={() => onSelectJob(job.id)}
                />
              )}
            </Card>
          ))
        )
      ) : apps.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No applicants yet"
          subtitle="Candidates applying to your vacancies will appear here."
        />
      ) : (
        apps.map((app) => (
          <Card key={app.id} style={{ marginBottom: 12, gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heading, { color: colors.text, fontSize: fs(16.5) }]}>
                  {app.applicantName}
                </Text>
                <Text style={{ color: colors.cobalt, fontSize: fs(13), fontWeight: "700", marginTop: 2 }}>
                  For: {app.jobTitle}
                </Text>
              </View>
              <Badge label={app.status} tone="primary" />
            </View>

            {/* Strict Contact Privacy Gate */}
            {app.isContactUnlocked ? (
              <View style={[styles.contactBox, { backgroundColor: colors.successSoft, borderColor: "#a7f3d0" }]}>
                <Text style={{ color: "#065f46", fontSize: fs(13.5), fontWeight: "800" }}>
                  Phone: {app.applicantPhone || "-"} · Email: {app.applicantEmail || "-"}
                </Text>
                <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                  {app.applicantPhone ? (
                    <Button
                      title="Call"
                      size="sm"
                      variant="primary"
                      icon="call-outline"
                      onPress={() => void Linking.openURL(`tel:${app.applicantPhone}`)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {app.resumeUrl ? (
                    <Button
                      title="Open CV"
                      size="sm"
                      variant="outline"
                      icon="document-text-outline"
                      onPress={() => void Linking.openURL(app.resumeUrl!)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              </View>
            ) : (
              <View style={[styles.contactBox, { backgroundColor: colors.accentSoft, borderColor: "#fde68a" }]}>
                <Text style={{ color: "#92400e", fontSize: fs(12.5), fontWeight: "700" }}>
                  Contact hidden (Free Kalanki Agency Screening active — unlock this vacancy for Rs. 1,000 to view phone, email & CV).
                </Text>
              </View>
            )}

            {/* Employer Status Selector */}
            <Text style={{ color: colors.textMuted, fontSize: fs(12), fontWeight: "800", marginTop: 2 }}>
              Update Candidate Status:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {APPLICATION_STATUS_OPTIONS.map((st) => (
                <Chip
                  key={st}
                  label={st}
                  active={app.status.toUpperCase() === st}
                  onPress={() => appStatusMutation.mutate({ appId: app.id, status: st })}
                />
              ))}
            </ScrollView>
          </Card>
        ))
      )}

      {unlockTarget ? (
        <NepalPaymentModal
          visible
          onClose={() => setUnlockTarget(null)}
          onPaymentComplete={() => {
            void qc.invalidateQueries({ queryKey: ["employer-jobs"] });
            void qc.invalidateQueries({ queryKey: ["employer-apps"] });
          }}
          vertical="JOBSEWA"
          purpose="JOB_DIRECT_UNLOCK"
          referenceType="job_vacancy_unlock"
          referenceId={`${unlockTarget.jobId}:${unlockTarget.employerId}`}
          amountNpr={1000}
          title={dict.jobs.unlockDirect}
        />
      ) : null}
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
  heroCard: { gap: 12, marginBottom: 14 },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: { flexDirection: "row", gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  statNum: { color: "#ffffff", fontSize: 19, fontWeight: "900" },
  statLabel: { color: "#cbd5e1", fontSize: 11, fontWeight: "700", marginTop: 2 },
  tabRow: { flexDirection: "row", marginBottom: 14 },
  heading: { fontWeight: "900" },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  contactBox: { borderWidth: 1, borderRadius: 12, padding: 11 },
});
