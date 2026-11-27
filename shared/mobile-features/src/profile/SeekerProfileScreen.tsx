import React, { useEffect, useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import { Badge, Button, Card, Field, useTheme } from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";

export function SeekerProfileScreen({ onSaved }: { onSaved?: () => void }) {
  const { colors, fs, ico } = useTheme();
  const { api, authMe, dict, refreshMe } = useMobileApp();
  const qc = useQueryClient();

  const [fullName, setFullName] = useState(authMe?.fullName || "");
  const [phone, setPhone] = useState(authMe?.phone || "");
  const [location, setLocation] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [biography, setBiography] = useState("");
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [resumeSize, setResumeSize] = useState<number | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["applicant-profile"],
    queryFn: () => api.jobs.getApplicantProfile(),
  });

  useEffect(() => {
    const p = profileQuery.data?.data;
    if (!p) return;
    setFullName(p.fullName || authMe?.fullName || "");
    setPhone(p.phone || authMe?.phone || "");
    setLocation(p.location || "");
    setEducation(p.education || "");
    setExperience(p.experience || "");
    setBiography(p.biography || "");
    setResumeUrl(p.resumeUrl);
    setResumeName(p.resumeName);
    setResumeSize(p.resumeSize);
  }, [authMe?.fullName, authMe?.phone, profileQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.jobs.updateApplicantProfile({
        fullName: fullName.trim() || undefined,
        phone: phone.trim() || null,
        location: location.trim() || null,
        education: education.trim() || null,
        experience: experience.trim() || null,
        biography: biography.trim() || null,
        resumeUrl,
        resumeName,
        resumeSize,
      }),
    onSuccess: async () => {
      await refreshMe();
      void qc.invalidateQueries({ queryKey: ["applicant-profile"] });
      Alert.alert(
        "Profile Saved!",
        "Your seeker profile & default CV are synced across web and mobile.",
      );
      onSaved?.();
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not save profile.");
    },
  });

  const handleUploadDefaultCv = async () => {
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
      const blob = await (await fetch(asset.uri)).blob();
      await fetch(signed.data.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": asset.mimeType || "application/pdf" },
        body: blob,
      });
      setResumeUrl(signed.data.publicUrl);
      setResumeName(asset.name || "cv.pdf");
      setResumeSize(asset.size ?? null);
      Alert.alert("CV Uploaded", "Tap Save Profile & CV below to make this your default CV.");
    } catch (err) {
      Alert.alert("Upload Failed", err instanceof Error ? err.message : "Could not upload CV.");
    } finally {
      setUploadingCv(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Card style={{ marginBottom: 14, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={[styles.cvIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="document-text" size={ico(22)} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: "900", fontSize: fs(16.5) }}>
              {dict.profile.cvSection}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: fs(12.5), marginTop: 2 }}>
              {dict.profile.subtitle}
            </Text>
          </View>
        </View>

        {resumeUrl ? (
          <View style={[styles.cvCard, { backgroundColor: colors.successSoft, borderColor: "#a7f3d0" }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark-circle" size={ico(18)} color={colors.success} />
              <Text style={{ flex: 1, color: "#065f46", fontWeight: "800", fontSize: fs(13.5) }} numberOfLines={1}>
                {resumeName || "Default Resume"}
              </Text>
              {resumeSize ? (
                <Badge label={`${Math.round(resumeSize / 1024)} KB`} tone="success" />
              ) : null}
            </View>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
              <Button
                title="View CV"
                variant="outline"
                size="sm"
                icon="open-outline"
                onPress={() => void Linking.openURL(resumeUrl)}
                style={{ flex: 1 }}
              />
              <Button
                title={dict.profile.replaceCv}
                variant="primary"
                size="sm"
                icon="cloud-upload-outline"
                loading={uploadingCv}
                onPress={() => void handleUploadDefaultCv()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <Button
            title={dict.profile.uploadCv}
            variant="outline"
            icon="cloud-upload-outline"
            loading={uploadingCv}
            onPress={() => void handleUploadDefaultCv()}
          />
        )}
      </Card>

      <Card>
        <Field
          label={dict.auth.fullName}
          icon="person-outline"
          value={fullName}
          onChangeText={setFullName}
          placeholder="e.g. Aarav Sharma"
        />
        <Field
          label="Contact / WhatsApp Number"
          icon="call-outline"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="98XXXXXXXX"
        />
        <Field
          label={dict.profile.location}
          icon="location-outline"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Kalanki, Kathmandu"
        />
        <Field
          label={dict.profile.education}
          icon="school-outline"
          value={education}
          onChangeText={setEducation}
          placeholder="e.g. +2 Management / BBS Running"
        />
        <Field
          label={dict.profile.experience}
          icon="briefcase-outline"
          value={experience}
          onChangeText={setExperience}
          placeholder="e.g. 2 years Accounting & Billing"
        />
        <Field
          label={dict.profile.bio}
          icon="sparkles-outline"
          value={biography}
          onChangeText={setBiography}
          multiline
          placeholder="Mention your key skills, license, languages, or preferred shift..."
        />

        <Button
          title={dict.profile.saveProfile}
          variant="cobalt"
          icon="save-outline"
          loading={saveMutation.isPending}
          onPress={() => saveMutation.mutate()}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 15, paddingBottom: 110 },
  cvIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cvCard: { borderWidth: 1, borderRadius: 14, padding: 12 },
});
