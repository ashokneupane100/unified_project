import React, { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  JOB_LEVEL,
  JOB_TYPE,
  NEPAL_JOB_LOCATIONS,
  SALARY_PRESETS,
  WORK_TYPE,
  type JobSortOption,
} from "@onlinehome/schemas";
import { Button, Chip, Field, useTheme } from "@onlinehome/mobile-ui";
import { useMobileApp } from "../providers/MobileAppProvider";

export interface JobFilterState {
  location: string;
  workType: string;
  jobType: string;
  jobLevel: string;
  minSalary?: number;
  maxSalary?: number;
  sort: JobSortOption;
}

export const DEFAULT_JOB_FILTERS: JobFilterState = {
  location: "All Nepal",
  workType: "all",
  jobType: "all",
  jobLevel: "all",
  minSalary: undefined,
  maxSalary: undefined,
  sort: "featured",
};

export function JobFilterSheet({
  visible,
  filters,
  onClose,
  onApply,
}: {
  visible: boolean;
  filters: JobFilterState;
  onClose: () => void;
  onApply: (next: JobFilterState) => void;
}) {
  const { colors, fs, ico } = useTheme();
  const { dict } = useMobileApp();

  const [draft, setDraft] = useState<JobFilterState>(filters);
  const [maxSalText, setMaxSalText] = useState(filters.maxSalary ? String(filters.maxSalary) : "");

  useEffect(() => {
    if (visible) {
      setDraft(filters);
      setMaxSalText(filters.maxSalary ? String(filters.maxSalary) : "");
    }
  }, [filters, visible]);

  const handleApply = () => {
    const parsedMax = Number(maxSalText.replace(/\D/g, ""));
    onApply({
      ...draft,
      maxSalary: parsedMax > 0 ? parsedMax : undefined,
    });
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_JOB_FILTERS);
    setMaxSalText("");
    onApply(DEFAULT_JOB_FILTERS);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismiss} onPress={onClose} />
        <SafeAreaView style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="options" size={ico(20)} color={colors.primary} />
              <Text style={[styles.title, { color: colors.text, fontSize: fs(18) }]}>
                {dict.jobs.filters}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Ionicons name="close" size={ico(20)} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.sortBy}
            </Text>
            <View style={styles.wrapRow}>
              {(
                [
                  { key: "featured", label: dict.jobs.sortFeatured },
                  { key: "latest", label: dict.jobs.sortLatest },
                  { key: "salary_high", label: dict.jobs.sortSalaryHigh },
                ] as const
              ).map((s) => (
                <Chip
                  key={s.key}
                  label={s.label}
                  active={draft.sort === s.key}
                  onPress={() => setDraft((p) => ({ ...p, sort: s.key }))}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.location}
            </Text>
            <View style={styles.wrapRow}>
              {NEPAL_JOB_LOCATIONS.map((loc) => (
                <Chip
                  key={loc}
                  label={loc}
                  icon={loc === "Remote" ? "globe-outline" : "location-outline"}
                  active={draft.location === loc}
                  onPress={() => setDraft((p) => ({ ...p, location: loc }))}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.salaryRange}
            </Text>
            <View style={styles.wrapRow}>
              {SALARY_PRESETS.map((preset) => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  active={draft.minSalary === preset.min}
                  onPress={() => setDraft((p) => ({ ...p, minSalary: preset.min }))}
                />
              ))}
            </View>
            <Field
              label="Max Salary (NPR, optional)"
              icon="cash-outline"
              value={maxSalText}
              onChangeText={setMaxSalText}
              keyboardType="numeric"
              placeholder="e.g. 60000"
            />

            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.workType}
            </Text>
            <View style={styles.wrapRow}>
              <Chip
                label="All"
                active={draft.workType === "all"}
                onPress={() => setDraft((p) => ({ ...p, workType: "all" }))}
              />
              {WORK_TYPE.map((wt) => (
                <Chip
                  key={wt}
                  label={wt.replace(/-/g, " ")}
                  active={draft.workType === wt}
                  onPress={() => setDraft((p) => ({ ...p, workType: wt }))}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.jobType}
            </Text>
            <View style={styles.wrapRow}>
              <Chip
                label="All"
                active={draft.jobType === "all"}
                onPress={() => setDraft((p) => ({ ...p, jobType: "all" }))}
              />
              {JOB_TYPE.map((jt) => (
                <Chip
                  key={jt}
                  label={jt.replace(/-/g, " ")}
                  active={draft.jobType === jt}
                  onPress={() => setDraft((p) => ({ ...p, jobType: jt }))}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text, fontSize: fs(14) }]}>
              {dict.jobs.jobLevel}
            </Text>
            <View style={styles.wrapRow}>
              <Chip
                label="All"
                active={draft.jobLevel === "all"}
                onPress={() => setDraft((p) => ({ ...p, jobLevel: "all" }))}
              />
              {JOB_LEVEL.map((lvl) => (
                <Chip
                  key={lvl}
                  label={lvl}
                  active={draft.jobLevel === lvl}
                  onPress={() => setDraft((p) => ({ ...p, jobLevel: lvl }))}
                />
              ))}
            </View>
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
            <Button
              title={dict.jobs.resetFilters}
              variant="outline"
              onPress={handleReset}
              style={{ flex: 1 }}
            />
            <Button
              title={dict.jobs.applyFilters}
              variant="cobalt"
              icon="checkmark-circle-outline"
              onPress={handleApply}
              style={{ flex: 1.5 }}
            />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(2, 6, 23, 0.56)",
    justifyContent: "flex-end",
  },
  dismiss: { flex: 1 },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: "88%",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontWeight: "900" },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { padding: 18, paddingBottom: 26 },
  sectionLabel: { fontWeight: "900", marginBottom: 8, marginTop: 12 },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 4 },
  footer: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
});
