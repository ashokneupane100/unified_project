import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import { formatNpr } from "@onlinehome/i18n";
import { buildJobShareUrl } from "@onlinehome/schemas";
import {
  Badge,
  Button,
  CachedImage,
  Card,
  ErrorState,
  Field,
  SkeletonBox,
  useTheme,
} from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";

export function JobDetailScreen({
  jobId,
  onRequireLogin,
  onEditProfile,
}: {
  jobId: number;
  onRequireLogin: () => void;
  onEditProfile?: () => void;
  onBack?: () => void;
}) {
  const { colors, fs, lh, ico } = useTheme();
  const { api, publicData, authMe, dict, locale, session, requireAuth } = useMobileApp();
  const qc = useQueryClient();

  const [applicantName, setApplicantName] = useState(authMe?.fullName || "");
  const [applicantPhone, setApplicantPhone] = useState(authMe?.phone || "");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [uploadingCv, setUploadingCv] = useState(false);

  const jobQuery = useQuery({
    queryKey: ["job", jobId, locale],
    queryFn: () => publicData.getJobById(jobId),
  });

  const profileQuery = useQuery({
    queryKey: ["applicant-profile"],
    queryFn: () => api.jobs.getApplicantProfile(),
    enabled: Boolean(session),
  });

  useEffect(() => {
    const p = profileQuery.data?.data;
    if (!p) return;
    setApplicantName((prev) => prev || p.fullName || authMe?.fullName || "");
    setApplicantPhone((prev) => prev || p.phone || authMe?.phone || "");
    if (!resumeUrl && p.resumeUrl) {
      setResumeUrl(p.resumeUrl);
      setResumeName(p.resumeName || "Saved Profile CV");
    }
  }, [authMe?.fullName, authMe?.phone, profileQuery.data, resumeUrl]);

  const saveMutation = useMutation({
    mutationFn: () => api.jobs.toggleSave(jobId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["job", jobId] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs-saved"] });
    },
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      api.jobs.apply(jobId, {
        applicantName: applicantName.trim() || authMe?.fullName || "Candidate",
        applicantPhone: applicantPhone.trim(),
        applicantEmail: authMe?.email || "",
        coverLetter: coverLetter.trim(),
        resumeUrl,
        resumeName,
      }),
    onSuccess: () => {
      Alert.alert(
        "Application Submitted!",
        "Your application is saved. Our Kalanki team will review and contact you shortly.",
      );
      void qc.invalidateQueries({ queryKey: ["job", jobId] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs-applied"] });
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not submit application.");
    },
  });

  const handlePickCv = async () => {
    if (!session) return onRequireLogin();
    const picked = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });
    if (picked.canceled || !picked.assets?.[0]) return;
    const asset = picked.assets[0];
    setUploadingCv(true);
    try {
      const signed = await api.uploads.createSignedUrl({
        purpose: "job-cvs",
        fileName: asset.name || "cv.pdf",
        contentType: asset.mimeType || "application/pdf",
      });
      const fileBlob = await (await fetch(asset.uri)).blob();
      await fetch(signed.data.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": asset.mimeType || "application/pdf" },
        body: fileBlob,
      });
      setResumeUrl(signed.data.publicUrl);
      setResumeName(asset.name || "cv.pdf");
      Alert.alert("CV Attached", asset.name || "CV ready to submit.");
    } catch (err) {
      Alert.alert("Upload Failed", err instanceof Error ? err.message : "Could not upload CV.");
    } finally {
      setUploadingCv(false);
    }
  };

  if (jobQuery.isLoading) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.scroll}>
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <SkeletonBox width={58} height={58} radius={16} />
            <View style={{ flex: 1, gap: 8 }}>
              <SkeletonBox width="85%" height={20} />
              <SkeletonBox width="60%" height={15} />
            </View>
          </View>
          <SkeletonBox width="52%" height={30} radius={12} />
          <SkeletonBox width="100%" height={15} />
          <SkeletonBox width="92%" height={15} />
        </Card>
      </ScrollView>
    );
  }

  if (jobQuery.isError || !jobQuery.data?.data) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.scroll}>
        <ErrorState
          title={locale === "ne" ? "रोजगारी विवरण लोड हुन सकेन" : "Couldn't load job details"}
          message={
            jobQuery.error instanceof Error ? jobQuery.error.message : dict.errors.NOT_FOUND
          }
          retryLabel={dict.common.retry}
          onRetry={() => void jobQuery.refetch()}
        />
      </ScrollView>
    );
  }

  const job = jobQuery.data.data;
  const salaryLabel =
    job.minSalary || job.maxSalary
      ? `${formatNpr(job.minSalary ?? job.maxSalary, locale)}${
          job.maxSalary && job.minSalary && job.maxSalary !== job.minSalary
            ? ` – ${formatNpr(job.maxSalary, locale)}`
            : ""
        } / ${job.salaryPeriod}`
      : formatNpr(null, locale);

  const initials = job.companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const handleShare = async () => {
    try {
      await Share.share({
        title: job.title,
        message: `${job.title} at ${job.companyName} (${job.location}) — ${salaryLabel}\nApply free on JobSewa: ${buildJobShareUrl(job.id)}`,
      });
    } catch {
      // dismissed
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <Card style={{ marginBottom: 14 }}>
        <View style={styles.heroHeader}>
          {job.companyLogo ? (
            <CachedImage uri={job.companyLogo} style={styles.logo} />
          ) : (
            <View style={[styles.logoFallback, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.logoText, { color: colors.primary }]}>{initials || "JS"}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text, fontSize: fs(20), lineHeight: lh(20, 1.25) }]}>
              {job.title}
            </Text>
            <Text style={[styles.company, { color: colors.cobalt, fontSize: fs(15) }]}>
              {job.companyName}
            </Text>
            <View style={styles.locRow}>
              <Ionicons name="location" size={ico(15)} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, fontSize: fs(13.5), fontWeight: "600", flex: 1 }}>
                {job.location}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.salaryBanner, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="cash-outline" size={ico(22)} color={colors.primary} />
          <Text style={[styles.salary, { color: colors.primary, fontSize: fs(17) }]}>
            {salaryLabel}
          </Text>
        </View>

        <View style={styles.quickRow}>
          <Button
            title={job.isSaved ? dict.jobs.saved : dict.jobs.saveJob}
            icon={job.isSaved ? "bookmark" : "bookmark-outline"}
            variant={job.isSaved ? "primary" : "outline"}
            size="sm"
            loading={saveMutation.isPending}
            onPress={() => requireAuth(() => saveMutation.mutate())}
            style={{ flex: 1 }}
          />
          <Button
            title={dict.jobs.shareJob}
            icon="share-social-outline"
            variant="outline"
            size="sm"
            onPress={() => void handleShare()}
            style={{ flex: 1 }}
          />
        </View>

        <View style={styles.badgeRow}>
          <Badge label={job.workType} tone="primary" icon="time-outline" />
          <Badge label={job.jobType} tone="cobalt" icon="briefcase-outline" />
          <Badge label={job.jobLevel} tone="neutral" icon="ribbon-outline" />
          {job.experience ? <Badge label={job.experience} tone="accent" icon="sparkles-outline" /> : null}
          {job.minEducation && job.minEducation !== "none" ? (
            <Badge label={job.minEducation} tone="neutral" icon="school-outline" />
          ) : null}
        </View>

        <Text style={[styles.descHeading, { color: colors.text, fontSize: fs(16) }]}>
          {dict.jobs.description}
        </Text>
        <Text style={{ color: colors.text, fontSize: fs(14.5), lineHeight: lh(14.5, 1.5) }}>
          {job.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}
        </Text>
      </Card>

      <Card>
        <View style={styles.applyHeader}>
          <View style={[styles.applyIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="paper-plane" size={ico(21)} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fs(17.5) }]}>
              {dict.jobs.applyNow}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: fs(13), marginTop: 2 }}>
              {dict.jobs.kalankiGuarantee}
            </Text>
          </View>
        </View>

        {!session ? (
          <Button title={dict.nav.login} icon="log-in-outline" onPress={onRequireLogin} />
        ) : job.hasApplied ? (
          <Badge label={dict.jobs.applied} tone="success" icon="checkmark-circle" />
        ) : (
          <>
            {profileQuery.data?.data?.resumeUrl ? (
              <View style={[styles.cvReadyBanner, { backgroundColor: colors.successSoft, borderColor: "#a7f3d0" }]}>
                <Ionicons name="document-text" size={ico(18)} color={colors.success} />
                <Text style={{ flex: 1, color: "#065f46", fontSize: fs(12.5), fontWeight: "800" }} numberOfLines={1}>
                  {dict.profile.savedCvReady}: {resumeName || "Resume"}
                </Text>
                {onEditProfile ? (
                  <Pressable onPress={onEditProfile} hitSlop={8}>
                    <Text style={{ color: colors.cobalt, fontSize: fs(12), fontWeight: "900" }}>
                      Manage
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <Field
              label={dict.auth.fullName}
              icon="person-outline"
              value={applicantName}
              onChangeText={setApplicantName}
            />
            <Field
              label="Contact / WhatsApp Phone *"
              icon="call-outline"
              value={applicantPhone}
              onChangeText={setApplicantPhone}
              keyboardType="phone-pad"
              placeholder="98XXXXXXXX"
            />
            <Field
              label="Short Note / Experience"
              icon="document-text-outline"
              value={coverLetter}
              onChangeText={setCoverLetter}
              multiline
              placeholder="Tell us about your skills and availability..."
            />
            <Button
              title={resumeName ? `CV Attached: ${resumeName}` : dict.profile.uploadCv}
              variant="outline"
              icon="document-attach-outline"
              loading={uploadingCv}
              onPress={() => void handlePickCv()}
              style={{ marginBottom: 10 }}
            />
            <Button
              title={dict.jobs.applyNow}
              variant="cobalt"
              icon="send-outline"
              loading={applyMutation.isPending}
              onPress={() => {
                if (!applicantPhone.trim() || applicantPhone.replace(/\D/g, "").length < 7) {
                  Alert.alert("Phone Required", "Please enter a valid phone / WhatsApp number.");
                  return;
                }
                applyMutation.mutate();
              }}
            />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 15, paddingBottom: 120 },
  heroHeader: { flexDirection: "row", alignItems: "flex-start", gap: 13 },
  logo: { width: 58, height: 58, borderRadius: 15 },
  logoFallback: {
    width: 58,
    height: 58,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 19, fontWeight: "900" },
  title: { fontWeight: "900", letterSpacing: -0.3 },
  company: { fontWeight: "800", marginTop: 2 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  salaryBanner: {
    marginTop: 14,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  salary: { fontWeight: "900", flex: 1 },
  quickRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 13 },
  descHeading: { fontWeight: "900", marginTop: 18, marginBottom: 6 },
  applyHeader: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 14 },
  applyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontWeight: "900" },
  cvReadyBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginBottom: 12,
  },
});
