"use client";

import { useState, useTransition } from "react";
import {
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Handshake,
  Loader2,
  Lock,
  Mail,
  Phone,
  Unlock,
  User,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
  type AgencySettingsData,
  selectAgencyTrainingServiceAction,
  submitVacancyUnlockPaymentAction,
} from "@/actions/agency";
import { uploadFileToSupabaseAction } from "@/actions/applicant";
import { withBasePath } from "@/lib/jobsewa/utils";

export interface EmployerApplicationItem {
  application: {
    id: number;
    status: string;
    appliedAt: Date | string;
    coverLetter: string | null;
  };
  job: {
    id: number;
    title: string;
  };
  user: {
    name: string;
    email: string;
    phoneNumber?: string | null;
    avatarUrl?: string | null;
  };
  resume: {
    fileUrl: string;
    fileName?: string;
    fileSize?: number;
  } | null;
}

export interface VacancyUnlockStatus {
  id: number;
  jobId: number;
  serviceMode: string;
  paymentMethod: string | null;
  amountNpr: number;
  senderPhoneOrId: string | null;
  transactionRef: string | null;
  screenshotUrl: string | null;
  isUnlocked: boolean;
  status: string;
  adminNote: string | null;
  updatedAt: string;
}

interface VacancyApplicationsManagerProps {
  applications: EmployerApplicationItem[];
  unlockMap: Record<number, VacancyUnlockStatus>;
  settings: AgencySettingsData;
}

function maskPhone(phone?: string | null): string {
  if (!phone) return "98********";
  const digits = phone.replace(/\D/g, "");
  if (digits.length >= 4) {
    return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
  }
  return "98********";
}

function maskEmail(email?: string | null): string {
  if (!email || !email.includes("@")) return "c*******@gmail.com";
  const [local, domain] = email.split("@");
  return `${local.slice(0, 2)}*****@${domain}`;
}

export function VacancyApplicationsManager({
  applications,
  unlockMap,
  settings,
}: VacancyApplicationsManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [checkoutJob, setCheckoutJob] = useState<{
    jobId: number;
    jobTitle: string;
    applicantCount: number;
  } | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<"DIRECT_UNLOCK" | "FREE_AGENCY">(
    "DIRECT_UNLOCK"
  );
  const [paymentMethod, setPaymentMethod] = useState<"ESEWA" | "KUMARI_BANK">("ESEWA");
  const [senderPhoneOrId, setSenderPhoneOrId] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  // Group applications by Job Vacancy (job.id)
  const groupedMap = new Map<
    number,
    { jobId: number; jobTitle: string; items: EmployerApplicationItem[] }
  >();

  for (const item of applications) {
    const jId = Number(item.job.id);
    const existing = groupedMap.get(jId);
    if (existing) {
      existing.items.push(item);
    } else {
      groupedMap.set(jId, {
        jobId: jId,
        jobTitle: item.job.title,
        items: [item],
      });
    }
  }

  const vacancyGroups = Array.from(groupedMap.values());

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied: ${value}`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  };

  const handleChooseFreeAgencyTraining = (jobId: number, jobTitle: string) => {
    startTransition(async () => {
      const res = await selectAgencyTrainingServiceAction({ jobId, jobTitle });
      if (res.status === "SUCCESS") {
        toast.success(res.message);
        setCheckoutJob(null);
      } else {
        toast.error(res.message);
      }
    });
  };

  const openCheckoutModal = (
    jobId: number,
    jobTitle: string,
    applicantCount: number
  ) => {
    setCheckoutJob({ jobId, jobTitle, applicantCount });
    setSelectedPlan("DIRECT_UNLOCK");
    setPaymentMethod("ESEWA");
  };

  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReceipt(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadFileToSupabaseAction(fd);
      if (res.success && res.url) {
        setScreenshotUrl(res.url);
        toast.success("Payment receipt uploaded!");
      } else {
        toast.error(res.message || "Could not upload receipt image.");
      }
    } catch {
      toast.error("Error uploading receipt.");
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleCompleteCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutJob) return;

    if (selectedPlan === "FREE_AGENCY") {
      handleChooseFreeAgencyTraining(checkoutJob.jobId, checkoutJob.jobTitle);
      return;
    }

    // If eSewa merchant code is configured and senderPhoneOrId isn't manually filled yet, try official redirect
    if (paymentMethod === "ESEWA" && !senderPhoneOrId.trim()) {
      try {
        const res = await fetch(withBasePath("/api/payments/esewa/initiate"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: checkoutJob.jobId,
            jobTitle: checkoutJob.jobTitle,
          }),
        });
        const data = await res.json();
        if (data?.mode === "ESEWA_EPAY_V2" && data.epayUrl && data.fields) {
          const form = document.createElement("form");
          form.method = "POST";
          form.action = data.epayUrl;
          Object.entries(data.fields as Record<string, string>).forEach(([k, v]) => {
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = k;
            input.value = v;
            form.appendChild(input);
          });
          document.body.appendChild(form);
          form.submit();
          return;
        }
      } catch {
        // Continue to direct verification validation
      }
    }

    if (!senderPhoneOrId.trim()) {
      toast.error(
        "Please enter your eSewa / Mobile Number used to send the payment in the Payment Method box."
      );
      return;
    }

    startTransition(async () => {
      const res = await submitVacancyUnlockPaymentAction({
        jobId: checkoutJob.jobId,
        jobTitle: checkoutJob.jobTitle,
        paymentMethod,
        senderPhoneOrId,
        transactionRef,
        screenshotUrl,
      });

      if (res.status === "SUCCESS") {
        toast.success(res.message);
        setCheckoutJob(null);
        setSenderPhoneOrId("");
        setTransactionRef("");
        setScreenshotUrl("");
      } else {
        toast.error(res.message);
      }
    });
  };

  const discountAmount = Math.max(
    0,
    settings.unlockOriginalPriceNpr - settings.unlockFeeNpr
  );
  const discountPercent =
    settings.unlockOriginalPriceNpr > 0
      ? Math.round((discountAmount / settings.unlockOriginalPriceNpr) * 100)
      : 50;

  return (
    <div className="space-y-8">
      {vacancyGroups.map((group) => {
        const unlockInfo = unlockMap[group.jobId];
        const isUnlocked = Boolean(unlockInfo?.isUnlocked);
        const isPendingVerification = unlockInfo?.status === "PENDING_VERIFICATION";
        const isAgencyTrainingChosen =
          unlockInfo?.serviceMode === "AGENCY_TRAINING" && !isUnlocked;

        return (
          <div
            key={group.jobId}
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >
            {/* Vacancy Top Banner */}
            <div className="border-b border-slate-200 bg-slate-50/80 p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                      <Briefcase className="h-3.5 w-3.5" />
                      Vacancy #{group.jobId}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-800">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "Applicant" : "Applicants"}
                    </span>
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        <Unlock className="h-3.5 w-3.5" />
                        Unlocked — Full Contact &amp; CV Access
                      </span>
                    ) : isPendingVerification ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Payment Verification in Progress (Rs. {settings.unlockFeeNpr})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        <Lock className="h-3.5 w-3.5" />
                        Direct Contacts Locked
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
                    {group.jobTitle}
                  </h2>
                </div>

                {/* Employer Action Buttons if not unlocked yet */}
                {!isUnlocked && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openCheckoutModal(
                          group.jobId,
                          group.jobTitle,
                          group.items.length
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] px-5 py-3 text-sm font-extrabold text-white shadow-md transition-all cursor-pointer"
                    >
                      <Lock className="h-4 w-4" />
                      <span>
                        Unlock All {group.items.length} Applicants — Rs.{" "}
                        {settings.unlockFeeNpr.toLocaleString()}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        handleChooseFreeAgencyTraining(group.jobId, group.jobTitle)
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-900 transition-colors cursor-pointer"
                    >
                      <Handshake className="h-4 w-4 text-emerald-700" />
                      <span>
                        We Will Select &amp; Submit After Training (Free)
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Informative Agency Banner when Locked */}
              {!isUnlocked && (
                <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-slate-700">
                  {isPendingVerification ? (
                    <p className="font-semibold text-amber-900">
                      ✅ We received your Rs. {settings.unlockFeeNpr.toLocaleString()}{" "}
                      payment submission ({unlockInfo?.paymentMethod} —{" "}
                      {unlockInfo?.senderPhoneOrId}). Admin is verifying it now; contacts
                      will unlock automatically once approved!
                    </p>
                  ) : isAgencyTrainingChosen ? (
                    <p className="font-semibold text-emerald-900">
                      🤝 <strong>JobSewa Agency Mode Active:</strong> We will select
                      employees, train them at our Kalanki office, and submit verified
                      staff to you after training.
                    </p>
                  ) : (
                    <p>
                      <strong>Note:</strong> We will select employees and submit them to
                      you after training at our Kalanki office—or you can unlock all
                      applicants&apos; direct phone numbers &amp; resumes for this vacancy
                      anytime.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Applicants List for this Vacancy */}
            <div className="divide-y divide-slate-100">
              {group.items.map(({ application, user, resume }) => (
                <div
                  key={application.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {user.name}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          Applied{" "}
                          {formatDistanceToNow(new Date(application.appliedAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>

                      {isUnlocked ? (
                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm font-semibold">
                          <a
                            href={`tel:${user.phoneNumber || ""}`}
                            className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>{user.phoneNumber || "Phone on CV"}</span>
                          </a>
                          <a
                            href={`mailto:${user.email}`}
                            className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>{user.email}</span>
                          </a>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs sm:text-sm text-slate-500">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700">
                            <Phone className="h-3 w-3 text-rose-500" />
                            {maskPhone(user.phoneNumber)}
                            <Lock className="ml-1 h-3 w-3 text-rose-500" />
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700">
                            <Mail className="h-3 w-3 text-rose-500" />
                            {maskEmail(user.email)}
                            <Lock className="ml-1 h-3 w-3 text-rose-500" />
                          </span>
                        </div>
                      )}

                      {application.coverLetter && (
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                          {application.coverLetter}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Resume / Unlock Action */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {isUnlocked ? (
                      <>
                        {user.phoneNumber && (
                          <a
                            href={`https://wa.me/977${user.phoneNumber
                              .replace(/\D/g, "")
                              .slice(-10)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>WhatsApp Candidate</span>
                          </a>
                        )}
                        {resume?.fileUrl ? (
                          <a
                            href={resume.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 text-xs font-bold text-blue-700"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>View / Download CV</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">No CV attached</span>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openCheckoutModal(
                            group.jobId,
                            group.jobTitle,
                            group.items.length
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 px-3.5 py-2 text-xs font-bold text-purple-800 transition-colors cursor-pointer"
                      >
                        <Lock className="h-3.5 w-3.5 text-purple-700" />
                        <span>
                          Unlock Phone &amp; CV (Rs.{" "}
                          {settings.unlockFeeNpr.toLocaleString()})
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Two-Column Checkout Modal Matching User Screenshot (Adapted for Nepal: eSewa & Bank Account) */}
      {checkoutJob && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 p-3 sm:p-5 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
            {/* Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5 sm:px-7">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Vacancy Checkout — {checkoutJob.jobTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutJob(null)}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#6d28d9] hover:text-[#5b21b6] cursor-pointer"
              >
                <span>Cancel</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCompleteCheckout}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* LEFT COLUMN: Plan Selection, What's Included, Country Nepal, Payment Method (eSewa & Bank) */}
              <div className="lg:col-span-7 p-5 sm:p-7 space-y-6 border-b lg:border-b-0 lg:border-r border-slate-200">
                {/* 2-Column Radio Plan Cards */}
                <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {/* Option 1: Direct Vacancy Unlock */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan("DIRECT_UNLOCK")}
                      className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                        selectedPlan === "DIRECT_UNLOCK"
                          ? "border-[#6d28d9] bg-purple-50/30"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            selectedPlan === "DIRECT_UNLOCK"
                              ? "border-[#6d28d9]"
                              : "border-slate-400"
                          }`}
                        >
                          {selectedPlan === "DIRECT_UNLOCK" && (
                            <span className="h-2 w-2 rounded-full bg-[#6d28d9]" />
                          )}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                          Direct Unlock
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          Best value
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">
                          Rs. {settings.unlockFeeNpr.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          Rs. {settings.unlockOriginalPriceNpr.toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        One-time for this vacancy
                      </p>
                    </button>

                    {/* Option 2: Free Agency Selection */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlan("FREE_AGENCY")}
                      className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                        selectedPlan === "FREE_AGENCY"
                          ? "border-[#6d28d9] bg-purple-50/30"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            selectedPlan === "FREE_AGENCY"
                              ? "border-[#6d28d9]"
                              : "border-slate-400"
                          }`}
                        >
                          {selectedPlan === "FREE_AGENCY" && (
                            <span className="h-2 w-2 rounded-full bg-[#6d28d9]" />
                          )}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                          Agency Selection
                        </span>
                      </div>
                      <div className="mt-2">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">
                          Rs. 0
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        We train &amp; submit staff
                      </p>
                    </button>
                  </div>

                  {/* What's included */}
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-extrabold text-slate-900">
                      What&apos;s included
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-slate-700 mt-0.5" />
                        <span>
                          Direct phone numbers &amp; WhatsApp of all{" "}
                          {checkoutJob.applicantCount} applicants for{" "}
                          <strong>{checkoutJob.jobTitle}</strong>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-slate-700 mt-0.5" />
                        <span>
                          Full PDF Resume / CV download for every candidate on this
                          vacancy
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-slate-700 mt-0.5" />
                        <span>
                          Includes all future applicants who apply to this vacancy
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Billing Address: Nepal */}
                <div className="space-y-2">
                  <p className="text-sm font-extrabold text-slate-900">
                    Billing address
                  </p>
                  <div className="max-w-xs">
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Country
                    </label>
                    <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800">
                      <span className="inline-flex items-center gap-2">
                        <Globe className="h-4 w-4 text-slate-500" />
                        <span>Nepal</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Method Accordion (Nepal Standard: eSewa & Bank Account instead of Visa/Mastercard) */}
                {selectedPlan === "DIRECT_UNLOCK" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-extrabold text-slate-900">
                        Payment Method
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <span>Secure and encrypted</span>
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-300 divide-y divide-slate-200">
                      {/* Method 1: eSewa Wallet */}
                      <div>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("ESEWA")}
                          className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3.5 text-left hover:bg-slate-100/70 cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                                paymentMethod === "ESEWA"
                                  ? "border-[#6d28d9]"
                                  : "border-slate-400"
                              }`}
                            >
                              {paymentMethod === "ESEWA" && (
                                <span className="h-2 w-2 rounded-full bg-[#6d28d9]" />
                              )}
                            </span>
                            <Wallet className="h-4 w-4 text-emerald-600" />
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                              eSewa Wallet •••• {settings.esewaId.slice(-4)}
                            </span>
                          </div>
                          <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">
                            eSewa
                          </span>
                        </button>

                        {paymentMethod === "ESEWA" && (
                          <div className="p-4 bg-white space-y-4">
                            <div className="grid grid-cols-3 gap-2 text-xs border-b border-slate-100 pb-3">
                              <div>
                                <p className="font-bold text-slate-900">Name on eSewa</p>
                                <p className="mt-1 text-slate-600">{settings.esewaName}</p>
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">eSewa Number</p>
                                <div className="mt-1 flex items-center gap-1.5">
                                  <span className="font-mono font-bold text-emerald-800">
                                    {settings.esewaId}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyText(settings.esewaId, "eSewa ID")
                                    }
                                    className="text-blue-600 hover:underline font-bold cursor-pointer"
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">QR Code</p>
                                <a
                                  href={withBasePath(settings.esewaQrUrl)}
                                  download="JobSewa-eSewa-QR.jpg"
                                  className="mt-1 inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Save QR</span>
                                </a>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-4">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={withBasePath(settings.esewaQrUrl)}
                                alt="eSewa QR"
                                className="h-32 w-auto rounded-lg border border-slate-200 object-contain shrink-0"
                              />
                              <div className="w-full space-y-2.5">
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    Your eSewa Mobile Number *
                                  </label>
                                  <input
                                    type="tel"
                                    required={selectedPlan === "DIRECT_UNLOCK"}
                                    value={senderPhoneOrId}
                                    onChange={(e) => setSenderPhoneOrId(e.target.value)}
                                    placeholder="e.g. 9841XXXXXX"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    Transaction Ref / Receipt (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={transactionRef}
                                    onChange={(e) => setTransactionRef(e.target.value)}
                                    placeholder="Optional reference code"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Method 2: Direct Bank Account (Kumari Bank) */}
                      <div>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("KUMARI_BANK")}
                          className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3.5 text-left hover:bg-slate-100/70 cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                                paymentMethod === "KUMARI_BANK"
                                  ? "border-[#6d28d9]"
                                  : "border-slate-400"
                              }`}
                            >
                              {paymentMethod === "KUMARI_BANK" && (
                                <span className="h-2 w-2 rounded-full bg-[#6d28d9]" />
                              )}
                            </span>
                            <Building2 className="h-4 w-4 text-blue-700" />
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                              Bank Account •••• {settings.bankAccountNumber.slice(-4)}
                            </span>
                          </div>
                          <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-extrabold text-blue-800">
                            {settings.bankName}
                          </span>
                        </button>

                        {paymentMethod === "KUMARI_BANK" && (
                          <div className="p-4 bg-white space-y-4">
                            <div className="grid grid-cols-3 gap-2 text-xs border-b border-slate-100 pb-3">
                              <div>
                                <p className="font-bold text-slate-900">Account Name</p>
                                <p className="mt-1 text-slate-600">
                                  {settings.bankAccountName}
                                </p>
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">Account Number</p>
                                <div className="mt-1 flex items-center gap-1">
                                  <span className="font-mono font-bold text-blue-900 break-all">
                                    {settings.bankAccountNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyText(
                                        settings.bankAccountNumber,
                                        "Bank Account No."
                                      )
                                    }
                                    className="text-blue-600 hover:underline font-bold cursor-pointer shrink-0"
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">Bank QR</p>
                                <a
                                  href={withBasePath(settings.bankQrUrl)}
                                  download="JobSewa-Kumari-Bank-QR.jpg"
                                  className="mt-1 inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Save QR</span>
                                </a>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-4">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={withBasePath(settings.bankQrUrl)}
                                alt="Kumari Bank QR"
                                className="h-32 w-auto rounded-lg border border-slate-200 object-contain shrink-0"
                              />
                              <div className="w-full space-y-2.5">
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    Your Mobile / Sender Number *
                                  </label>
                                  <input
                                    type="tel"
                                    required={selectedPlan === "DIRECT_UNLOCK"}
                                    value={senderPhoneOrId}
                                    onChange={(e) => setSenderPhoneOrId(e.target.value)}
                                    placeholder="e.g. 9841XXXXXX"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    Upload Payment Screenshot (Optional)
                                  </label>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleReceiptFileChange}
                                    className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-2.5 file:py-1 file:text-xs file:font-bold"
                                  />
                                  {uploadingReceipt && (
                                    <p className="mt-1 text-[11px] text-blue-600">
                                      Uploading...
                                    </p>
                                  )}
                                  {screenshotUrl && (
                                    <p className="mt-1 text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                                      <CheckCircle2 className="h-3 w-3" /> Attached
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Order Summary, Promotions Coupon Box & Purple Submit Button */}
              <div className="lg:col-span-5 bg-slate-50/70 p-5 sm:p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    Order summary
                  </h4>

                  {selectedPlan === "DIRECT_UNLOCK" ? (
                    <div className="space-y-2.5 text-sm border-b border-slate-200 pb-4">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Full Vacancy Access:</span>
                        <span>
                          Rs. {settings.unlockOriginalPriceNpr.toLocaleString()}
                        </span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex items-center justify-between text-[#6d28d9] font-medium">
                          <span>Promotional coupon:</span>
                          <span>-Rs. {discountAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-slate-900">
                        <span>Due Today (1 Vacancy):</span>
                        <span>Rs. {settings.unlockFeeNpr.toLocaleString()}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-sm border-b border-slate-200 pb-4">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Agency Screening &amp; Training:</span>
                        <span>Rs. 0</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-slate-900">
                        <span>Due Today:</span>
                        <span>Rs. 0</span>
                      </div>
                    </div>
                  )}

                  {/* Promotions Coupon Box (Matches Screenshot) */}
                  {selectedPlan === "DIRECT_UNLOCK" && discountAmount > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-slate-900">
                        Promotions
                      </p>
                      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3 text-xs">
                        <p className="font-mono font-bold text-slate-800">
                          JOBSEWA{discountPercent}OFF{" "}
                          <span className="font-sans font-normal text-slate-500">
                            is applied
                          </span>
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          {discountPercent}% off per-vacancy direct applicant unlock
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {selectedPlan === "DIRECT_UNLOCK"
                      ? `One-time payment of Rs. ${settings.unlockFeeNpr.toLocaleString()} unlocks all applicants' phone numbers and CVs for "${checkoutJob.jobTitle}". For your next job vacancy post, you only pay when you want to unlock that vacancy.`
                      : `JobSewa will call applicants to our Kalanki office, train them, and submit selected employees to you after training.`}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isPending || uploadingReceipt}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] px-5 py-4 text-sm sm:text-base font-extrabold text-white shadow-lg transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : selectedPlan === "DIRECT_UNLOCK" ? (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>
                        Unlock Vacancy — Rs. {settings.unlockFeeNpr.toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <Handshake className="h-4 w-4" />
                      <span>Confirm Free Agency Selection</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
