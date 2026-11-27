import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  JOB_LEVEL,
  JOB_TYPE,
  MIN_EDUCATION,
  SALARY_PERIOD,
  WORK_TYPE,
} from "@onlinehome/schemas";
import { Button, Card, Chip, Field, useTheme } from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";

export function JobFormScreen({
  jobId,
  onDone,
}: {
  jobId?: number;
  onDone: () => void;
}) {
  const isEdit = Boolean(jobId && jobId > 0);
  const { colors, fs } = useTheme();
  const { api, authMe, refreshMe } = useMobileApp();
  const qc = useQueryClient();

  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState(authMe?.fullName || "");
  const [location, setLocation] = useState("Kathmandu, Nepal");
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState<(typeof SALARY_PERIOD)[number]>("monthly");
  const [workType, setWorkType] = useState<(typeof WORK_TYPE)[number]>("full-time");
  const [jobType, setJobType] = useState<(typeof JOB_TYPE)[number]>("on-site");
  const [jobLevel, setJobLevel] = useState<(typeof JOB_LEVEL)[number]>("mid level");
  const [minEducation, setMinEducation] = useState<(typeof MIN_EDUCATION)[number]>("none");
  const [experience, setExperience] = useState("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");

  const existingQuery = useQuery({
    queryKey: ["edit-job", jobId],
    queryFn: () => api.jobs.getById(jobId!),
    enabled: isEdit,
  });

  useEffect(() => {
    const j = existingQuery.data?.data;
    if (!j) return;
    setTitle(j.titleEn || j.title);
    setCompanyName(j.companyName || "");
    setLocation(j.locationEn || j.location || "Kathmandu, Nepal");
    setMinSalary(j.minSalary ? String(j.minSalary) : "");
    setMaxSalary(j.maxSalary ? String(j.maxSalary) : "");
    if (SALARY_PERIOD.includes(j.salaryPeriod as (typeof SALARY_PERIOD)[number])) {
      setSalaryPeriod(j.salaryPeriod as (typeof SALARY_PERIOD)[number]);
    }
    if (WORK_TYPE.includes(j.workType as (typeof WORK_TYPE)[number])) {
      setWorkType(j.workType as (typeof WORK_TYPE)[number]);
    }
    if (JOB_TYPE.includes(j.jobType as (typeof JOB_TYPE)[number])) {
      setJobType(j.jobType as (typeof JOB_TYPE)[number]);
    }
    if (JOB_LEVEL.includes(j.jobLevel as (typeof JOB_LEVEL)[number])) {
      setJobLevel(j.jobLevel as (typeof JOB_LEVEL)[number]);
    }
    if (j.minEducation && MIN_EDUCATION.includes(j.minEducation as (typeof MIN_EDUCATION)[number])) {
      setMinEducation(j.minEducation as (typeof MIN_EDUCATION)[number]);
    }
    setExperience(j.experience || "");
    setTags(j.tags || "");
    setDescription((j.descriptionEn || j.description || "").replace(/<[^>]+>/g, " ").trim());
  }, [existingQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!authMe?.isEmployer && !authMe?.isAdmin) {
        await api.auth.enableCapability("employer");
        await refreshMe();
      }
      const parsedMin = minSalary.trim() ? Number(minSalary.replace(/\D/g, "")) : null;
      const parsedMax = maxSalary.trim() ? Number(maxSalary.replace(/\D/g, "")) : null;

      const payload = {
        title: title.trim(),
        companyName: companyName.trim() || undefined,
        location: location.trim() || "Kathmandu, Nepal",
        minSalary: parsedMin && parsedMin > 0 ? parsedMin : null,
        maxSalary: parsedMax && parsedMax > 0 ? parsedMax : null,
        salaryCurrency: "NPR" as const,
        salaryPeriod,
        workType,
        jobType,
        jobLevel,
        minEducation,
        experience: experience.trim(),
        tags: tags.trim(),
        description: description.trim(),
      };

      if (isEdit) {
        return api.jobs.update(jobId!, payload);
      }
      return api.jobs.create(payload);
    },
    onSuccess: () => {
      Alert.alert(
        isEdit ? "Vacancy Updated!" : "Vacancy Posted Free!",
        isEdit
          ? "Your changes are live on JobSewa web & mobile."
          : "Your job is now live on JobSewa (jobsewa.org & mobile app).",
      );
      void qc.invalidateQueries({ queryKey: ["employer-jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
      if (jobId) void qc.invalidateQueries({ queryKey: ["job", jobId] });
      onDone();
    },
    onError: (err) => {
      Alert.alert("Could Not Save", err instanceof Error ? err.message : "Please check fields.");
    },
  });

  const handleSubmit = () => {
    if (title.trim().length < 3) {
      Alert.alert("Validation", "Job title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 20) {
      Alert.alert("Validation", "Description must be at least 20 characters.");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Card style={{ gap: 4 }}>
        <Text style={[styles.hint, { color: colors.textMuted, fontSize: fs(12.5) }]}>
          Write in English — Nepali translation is generated automatically on the server.
        </Text>

        <Field
          label="Job Title *"
          icon="briefcase-outline"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Junior Accountant / Barista"
        />
        <Field
          label="Company / Business Name"
          icon="business-outline"
          value={companyName}
          onChangeText={setCompanyName}
          placeholder="e.g. Himalayan Coffee House"
        />
        <Field
          label="Location *"
          icon="location-outline"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Kalanki, Kathmandu"
        />

        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field
              label="Min Salary (NPR)"
              icon="cash-outline"
              value={minSalary}
              onChangeText={setMinSalary}
              keyboardType="numeric"
              placeholder="20000"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label="Max Salary (NPR)"
              icon="cash-outline"
              value={maxSalary}
              onChangeText={setMaxSalary}
              keyboardType="numeric"
              placeholder="35000"
            />
          </View>
        </View>

        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(13) }]}>
          Salary Period
        </Text>
        <View style={styles.wrapRow}>
          {SALARY_PERIOD.map((sp) => (
            <Chip key={sp} label={sp} active={salaryPeriod === sp} onPress={() => setSalaryPeriod(sp)} />
          ))}
        </View>

        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(13) }]}>
          Work Type
        </Text>
        <View style={styles.wrapRow}>
          {WORK_TYPE.map((wt) => (
            <Chip
              key={wt}
              label={wt.replace(/-/g, " ")}
              active={workType === wt}
              onPress={() => setWorkType(wt)}
            />
          ))}
        </View>

        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(13) }]}>
          Workplace
        </Text>
        <View style={styles.wrapRow}>
          {JOB_TYPE.map((jt) => (
            <Chip
              key={jt}
              label={jt.replace(/-/g, " ")}
              active={jobType === jt}
              onPress={() => setJobType(jt)}
            />
          ))}
        </View>

        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(13) }]}>
          Experience Level
        </Text>
        <View style={styles.wrapRow}>
          {JOB_LEVEL.map((lvl) => (
            <Chip key={lvl} label={lvl} active={jobLevel === lvl} onPress={() => setJobLevel(lvl)} />
          ))}
        </View>

        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(13) }]}>
          Minimum Education
        </Text>
        <View style={styles.wrapRow}>
          {MIN_EDUCATION.map((edu) => (
            <Chip
              key={edu}
              label={edu}
              active={minEducation === edu}
              onPress={() => setMinEducation(edu)}
            />
          ))}
        </View>

        <Field
          label="Experience Summary (optional)"
          icon="ribbon-outline"
          value={experience}
          onChangeText={setExperience}
          placeholder="e.g. 1-2 years / Freshers welcome"
        />
        <Field
          label="Skills / Category Tags (optional)"
          icon="pricetag-outline"
          value={tags}
          onChangeText={setTags}
          placeholder="e.g. Tally, Excel, Accounting, Billing"
        />
        <Field
          label="Job Description (min 20 chars) *"
          icon="document-text-outline"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Role duties, shift timing, requirements, and benefits..."
        />

        <Button
          title={isEdit ? "Save Changes" : "Publish Job Vacancy Free"}
          variant="cobalt"
          icon="checkmark-circle-outline"
          loading={saveMutation.isPending}
          onPress={handleSubmit}
          style={{ marginTop: 6 }}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 15, paddingBottom: 110 },
  hint: { marginBottom: 12, fontWeight: "600" },
  groupLabel: { fontWeight: "800", marginBottom: 6, marginTop: 4 },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
});
