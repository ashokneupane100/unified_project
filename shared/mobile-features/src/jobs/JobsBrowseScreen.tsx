import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatNpr } from "@onlinehome/i18n";
import {
  Badge,
  CachedImage,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  JobCardSkeleton,
  SearchBar,
  useDebouncedValue,
  useTheme,
  ViewModeToggle,
} from "@onlinehome/mobile-ui";
import { buildJobShareUrl, JOB_CATEGORY_FILTERS, type JobDto } from "@onlinehome/schemas";
import { useMobileApp } from "../providers/MobileAppProvider";
import { AppSupportFooter } from "../support/AppSupportFooter";
import {
  DEFAULT_JOB_FILTERS,
  JobFilterSheet,
  type JobFilterState,
} from "./JobFilterSheet";

const AVATAR_PALETTE = [
  { bg: "#e0f2fe", fg: "#0369a1" },
  { bg: "#dcfce7", fg: "#15803d" },
  { bg: "#fef3c7", fg: "#b45309" },
  { bg: "#ede9fe", fg: "#6d28d9" },
  { bg: "#fce7f3", fg: "#be185d" },
];

function CompanyAvatar({
  name,
  logo,
  size = 50,
}: {
  name: string;
  logo?: string | null;
  size?: number;
}) {
  if (logo) {
    return (
      <CachedImage
        uri={logo}
        style={{ width: size, height: size, borderRadius: 14 }}
        placeholderIcon="briefcase-outline"
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
  const tone = AVATAR_PALETTE[name.length % AVATAR_PALETTE.length];
  return (
    <View
      style={[
        styles.avatarFallback,
        { backgroundColor: tone.bg, width: size, height: size, borderRadius: 14 },
      ]}
    >
      <Text style={[styles.avatarText, { color: tone.fg, fontSize: size >= 48 ? 17 : 15 }]}>
        {initials || "JS"}
      </Text>
    </View>
  );
}

export function JobsBrowseScreen({
  onSelectJob,
}: {
  onSelectJob: (jobId: number) => void;
  onRequireLogin?: () => void;
}) {
  const { colors, fs, lh, ico } = useTheme();
  const { api, publicData, dict, locale, requireAuth } = useMobileApp();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [categoryKey, setCategoryKey] = useState<string>("all");
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"card" | "compact">("card");

  const activeCategory = useMemo(
    () => JOB_CATEGORY_FILTERS.find((c) => c.key === categoryKey) ?? JOB_CATEGORY_FILTERS[0],
    [categoryKey],
  );

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.location && filters.location !== "All Nepal") n++;
    if (filters.workType !== "all") n++;
    if (filters.jobType !== "all") n++;
    if (filters.jobLevel !== "all") n++;
    if (filters.minSalary) n++;
    if (filters.maxSalary) n++;
    if (filters.sort !== "featured") n++;
    return n;
  }, [filters]);

  const jobsQuery = useQuery({
    queryKey: ["jobs", locale, debouncedSearch, categoryKey, filters],
    queryFn: () =>
      publicData.listJobs({
        search: debouncedSearch.trim() || undefined,
        category: activeCategory.query || undefined,
        location: filters.location !== "All Nepal" ? filters.location : undefined,
        workType: filters.workType !== "all" ? filters.workType : undefined,
        jobType: filters.jobType !== "all" ? filters.jobType : undefined,
        jobLevel: filters.jobLevel !== "all" ? filters.jobLevel : undefined,
        minSalary: filters.minSalary,
        maxSalary: filters.maxSalary,
        sort: filters.sort,
        limit: 30,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (jobId: number) => api.jobs.toggleSave(jobId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["jobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs-saved"] });
    },
  });

  const items: JobDto[] = jobsQuery.data?.data ?? [];
  const totalCount = jobsQuery.data?.total ?? items.length;

  const formatSalary = (item: JobDto) =>
    item.minSalary || item.maxSalary
      ? `${formatNpr(item.minSalary ?? item.maxSalary, locale)}${
          item.maxSalary && item.minSalary && item.maxSalary !== item.minSalary
            ? ` – ${formatNpr(item.maxSalary, locale)}`
            : ""
        } / ${item.salaryPeriod}`
      : formatNpr(null, locale);

  const handleShareJob = async (item: JobDto) => {
    try {
      await Share.share({
        title: item.title,
        message: `${item.title} at ${item.companyName} (${item.location}) — ${formatSalary(item)}\nApply free on JobSewa: ${buildJobShareUrl(item.id)}`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const clearAll = () => {
    setSearch("");
    setCategoryKey("all");
    setFilters(DEFAULT_JOB_FILTERS);
  };

  const hasAnyFilter = Boolean(search.trim() || categoryKey !== "all" || activeFilterCount > 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.headerBlock,
          { backgroundColor: colors.surface, borderBottomColor: colors.borderSubtle },
        ]}
      >
        <View style={[styles.heroSearchWrap, { backgroundColor: colors.primary }]}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder={dict.jobs.searchPlaceholder}
            onSubmitEditing={() => void jobsQuery.refetch()}
          />
          <View style={styles.searchActionsRow}>
            <Pressable
              onPress={() => void jobsQuery.refetch()}
              style={({ pressed }) => [
                styles.searchBtn,
                { backgroundColor: colors.cobalt },
                pressed && { opacity: 0.9 },
              ]}
            >
              <Ionicons name="search" size={ico(17)} color="#ffffff" />
              <Text style={[styles.searchBtnText, { fontSize: fs(14) }]}>
                {dict.jobs.searchCta}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFilterSheetOpen(true)}
              style={({ pressed }) => [
                styles.filterBtn,
                {
                  backgroundColor:
                    activeFilterCount > 0 ? colors.accent : "rgba(255,255,255,0.14)",
                  borderColor:
                    activeFilterCount > 0 ? colors.accent : "rgba(255,255,255,0.28)",
                },
                pressed && { opacity: 0.88 },
              ]}
            >
              <Ionicons name="options-outline" size={ico(18)} color="#ffffff" />
              <Text style={[styles.filterBtnText, { fontSize: fs(13.5) }]}>
                {dict.jobs.filters}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {JOB_CATEGORY_FILTERS.map((cat) => (
            <Chip
              key={cat.key}
              label={locale === "ne" ? cat.labelNe : cat.labelEn}
              icon={cat.key === "all" ? "grid-outline" : "briefcase-outline"}
              active={categoryKey === cat.key}
              onPress={() => setCategoryKey(cat.key)}
            />
          ))}
        </ScrollView>

        <View style={styles.metaBar}>
          <View style={styles.trustPill}>
            <Ionicons name="shield-checkmark" size={ico(15)} color={colors.cobalt} />
            <Text
              style={[styles.trustText, { color: colors.textMuted, fontSize: fs(12.5) }]}
              numberOfLines={1}
            >
              {!jobsQuery.isLoading && !jobsQuery.isError
                ? `${totalCount} ${dict.jobs.openJobs}`
                : dict.jobs.kalankiGuarantee}
              {filters.location !== "All Nepal" ? ` · ${filters.location}` : ""}
              {filters.minSalary ? ` · Rs. ${filters.minSalary.toLocaleString()}+` : ""}
            </Text>
          </View>
          {hasAnyFilter ? (
            <Pressable onPress={clearAll} hitSlop={8}>
              <Text style={{ color: colors.danger, fontSize: fs(12.5), fontWeight: "800" }}>
                {dict.jobs.resetFilters}
              </Text>
            </Pressable>
          ) : null}
          <ViewModeToggle mode={viewMode} onChange={setViewMode} />
        </View>
      </View>

      {jobsQuery.isLoading ? (
        <ScrollView contentContainerStyle={styles.list}>
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </ScrollView>
      ) : jobsQuery.isError ? (
        <ScrollView contentContainerStyle={styles.list}>
          <ErrorState
            title={locale === "ne" ? "रोजगारी लोड हुन सकेन" : "Couldn't load jobs"}
            message={
              jobsQuery.error instanceof Error
                ? jobsQuery.error.message
                : dict.errors.INTERNAL_ERROR
            }
            retryLabel={dict.common.retry}
            onRetry={() => void jobsQuery.refetch()}
          />
        </ScrollView>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={jobsQuery.isRefetching}
              tintColor={colors.primary}
              onRefresh={() => void jobsQuery.refetch()}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="briefcase-outline"
              title={dict.jobs.empty}
              subtitle={
                hasAnyFilter
                  ? locale === "ne"
                    ? "फिल्टर हटाएर फेरि खोज्नुहोस्।"
                    : "Try clearing some filters to see all open vacancies."
                  : undefined
              }
              actionLabel={hasAnyFilter ? dict.jobs.resetFilters : undefined}
              onAction={hasAnyFilter ? clearAll : undefined}
            />
          }
          ListFooterComponent={<AppSupportFooter />}
          renderItem={({ item }) =>
            viewMode === "compact" ? (
              <Pressable
                onPress={() => onSelectJob(item.id)}
                style={({ pressed }) => [{ marginBottom: 10 }, pressed && { opacity: 0.92 }]}
              >
                <Card style={{ padding: 12 }}>
                  <View style={styles.compactRow}>
                    <CompanyAvatar name={item.companyName} logo={item.companyLogo} size={44} />
                    <View style={{ flex: 1, marginLeft: 11, gap: 2 }}>
                      <Text
                        style={{
                          color: colors.text,
                          fontSize: fs(15.5),
                          lineHeight: lh(15.5, 1.25),
                          fontWeight: "900",
                        }}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                      <Text
                        style={{ color: colors.textMuted, fontSize: fs(13), fontWeight: "700" }}
                        numberOfLines={1}
                      >
                        {item.companyName} · {item.location}
                      </Text>
                      <Text
                        style={{ color: colors.cobalt, fontSize: fs(13.5), fontWeight: "900" }}
                        numberOfLines={1}
                      >
                        {formatSalary(item)}
                      </Text>
                    </View>
                    <Pressable
                      hitSlop={10}
                      onPress={() => requireAuth(() => saveMutation.mutate(item.id))}
                      style={[
                        styles.iconActionBtn,
                        {
                          backgroundColor: item.isSaved
                            ? colors.primarySoft
                            : colors.surfaceMuted,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.isSaved ? "bookmark" : "bookmark-outline"}
                        size={ico(18)}
                        color={item.isSaved ? colors.primary : colors.textMuted}
                      />
                    </Pressable>
                  </View>
                </Card>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => onSelectJob(item.id)}
                style={({ pressed }) => [
                  { marginBottom: 13 },
                  pressed && { opacity: 0.94, transform: [{ scale: 0.992 }] },
                ]}
              >
                <Card>
                  <View style={styles.cardTop}>
                    <CompanyAvatar name={item.companyName} logo={item.companyLogo} size={52} />
                    <View style={{ flex: 1, marginLeft: 12, paddingRight: 4 }}>
                      <Text
                        style={[
                          styles.jobTitle,
                          { color: colors.text, fontSize: fs(17), lineHeight: lh(17, 1.28) },
                        ]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                      <Text
                        style={[styles.company, { color: colors.cobalt, fontSize: fs(14) }]}
                        numberOfLines={1}
                      >
                        {item.companyName}
                      </Text>
                      <View style={styles.locRow}>
                        <Ionicons name="location" size={ico(14.5)} color={colors.textMuted} />
                        <Text
                          style={[styles.locText, { color: colors.textMuted, fontSize: fs(13) }]}
                          numberOfLines={1}
                        >
                          {item.location}
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: 6 }}>
                      <Pressable
                        hitSlop={8}
                        onPress={() => requireAuth(() => saveMutation.mutate(item.id))}
                        style={[
                          styles.iconActionBtn,
                          {
                            backgroundColor: item.isSaved
                              ? colors.primarySoft
                              : colors.surfaceMuted,
                          },
                        ]}
                      >
                        <Ionicons
                          name={item.isSaved ? "bookmark" : "bookmark-outline"}
                          size={ico(19)}
                          color={item.isSaved ? colors.primary : colors.textMuted}
                        />
                      </Pressable>
                      <Pressable
                        hitSlop={8}
                        onPress={() => void handleShareJob(item)}
                        style={[styles.iconActionBtn, { backgroundColor: colors.surfaceMuted }]}
                      >
                        <Ionicons name="share-social-outline" size={ico(18)} color={colors.textMuted} />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    {item.isFeatured ? (
                      <Badge label="Featured" tone="accent" icon="star" />
                    ) : null}
                    <Badge label={item.workType} tone="primary" icon="time-outline" />
                    <Badge label={item.jobType} tone="cobalt" icon="briefcase-outline" />
                    {item.jobLevel ? (
                      <Badge label={item.jobLevel} tone="neutral" icon="ribbon-outline" />
                    ) : null}
                    {item.hasApplied ? (
                      <Badge label={dict.jobs.applied} tone="success" icon="checkmark-circle" />
                    ) : null}
                  </View>

                  <View style={[styles.cardFooter, { borderTopColor: colors.borderSubtle }]}>
                    <View style={styles.salaryRow}>
                      <Ionicons name="cash-outline" size={ico(18)} color={colors.primary} />
                      <Text
                        style={[styles.salary, { color: colors.primary, fontSize: fs(15) }]}
                        numberOfLines={1}
                      >
                        {formatSalary(item)}
                      </Text>
                    </View>
                    <View style={[styles.applyPill, { backgroundColor: colors.primarySoft }]}>
                      <Text
                        style={{ color: colors.primary, fontSize: fs(13), fontWeight: "900" }}
                      >
                        {dict.jobs.applyNow}
                      </Text>
                      <Ionicons name="chevron-forward" size={ico(15)} color={colors.primary} />
                    </View>
                  </View>
                </Card>
              </Pressable>
            )
          }
        />
      )}

      <JobFilterSheet
        visible={filterSheetOpen}
        filters={filters}
        onClose={() => setFilterSheetOpen(false)}
        onApply={setFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBlock: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  heroSearchWrap: {
    borderRadius: 18,
    padding: 10,
    gap: 8,
  },
  searchActionsRow: { flexDirection: "row", gap: 8 },
  searchBtn: {
    flex: 1.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 12,
    minHeight: 42,
  },
  searchBtnText: { color: "#ffffff", fontWeight: "900" },
  filterBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 42,
    paddingHorizontal: 10,
  },
  filterBtnText: { color: "#ffffff", fontWeight: "800" },
  chipsScroll: { paddingVertical: 1 },
  metaBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  trustPill: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6 },
  trustText: { flex: 1, fontWeight: "700" },
  list: { padding: 14, paddingBottom: 120 },
  compactRow: { flexDirection: "row", alignItems: "center" },
  cardTop: { flexDirection: "row", alignItems: "flex-start" },
  avatarFallback: { alignItems: "center", justifyContent: "center" },
  avatarText: { fontWeight: "900" },
  jobTitle: { fontWeight: "900", letterSpacing: -0.2 },
  company: { fontWeight: "800", marginTop: 2 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  locText: { flex: 1, fontWeight: "600" },
  iconActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 11 },
  cardFooter: {
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  salaryRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  salary: { fontWeight: "900", flex: 1 },
  applyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
});
