"use client";

import React, { useState } from "react";
import {
  Trash2,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Smartphone,
  FileX2,
} from "lucide-react";
import { JobLink as Link } from "@/components/jobsewa/portal-link";
import { JOBSEWA_OFFICE, buildWhatsAppHref } from "@/lib/jobsewa/support-config";
import { useLocale } from "@/contexts/LocaleContext";

type DeletionScope = "full_account" | "cv_and_applications" | "notifications_only";

export function JobSewaDataDeletionContent() {
  const { locale } = useLocale();
  const isNe = locale === "ne";

  const [accountEmail, setAccountEmail] = useState("");
  const [scope, setScope] = useState<DeletionScope>("full_account");
  const [note, setNote] = useState("");
  const [submittedChannel, setSubmittedChannel] = useState<"email" | "whatsapp" | null>(
    null,
  );

  const scopeLabels: Record<DeletionScope, { en: string; ne: string }> = {
    full_account: {
      en: "Full JobSewa account & all personal data",
      ne: "सम्पूर्ण JobSewa खाता र सबै व्यक्तिगत डाटा",
    },
    cv_and_applications: {
      en: "Uploaded CV/Resume & job application records only (keep account)",
      ne: "अपलोड गरिएको CV र आवेदन विवरण मात्र (खाता कायम राख्ने)",
    },
    notifications_only: {
      en: "Device push notification tokens & newsletter subscription only",
      ne: "पुस नोटिफिकेसन टोकन र न्युजलेटर मात्र हटाउने",
    },
  };

  const buildRequestMessage = () => {
    const emailClean = accountEmail.trim() || "[Enter your registered JobSewa email]";
    const scopeText = scopeLabels[scope].en;
    const lines = [
      "JobSewa Account / Data Deletion Request",
      `App: JobSewa (org.jobsewa.app / jobsewa.org)`,
      `Registered Account Email: ${emailClean}`,
      `Requested Deletion Scope: ${scopeText}`,
    ];
    if (note.trim()) {
      lines.push(`Additional Note: ${note.trim()}`);
    }
    lines.push("", "Please confirm once deletion is complete.");
    return lines.join("\n");
  };

  const emailSubject = encodeURIComponent(
    scope === "full_account"
      ? "JobSewa Account Deletion Request (org.jobsewa.app)"
      : "JobSewa Data Deletion Request (org.jobsewa.app)",
  );
  const mailtoHref = `mailto:${JOBSEWA_OFFICE.email}?subject=${emailSubject}&body=${encodeURIComponent(
    buildRequestMessage(),
  )}`;
  const whatsappHref = buildWhatsAppHref(
    JOBSEWA_OFFICE.primaryWaDigits,
    buildRequestMessage(),
  );

  return (
    <main className="bg-slate-50 py-10 sm:py-14 px-4">
      <div className="container mx-auto max-w-4xl space-y-7">
        {/* Hero */}
        <header className="rounded-3xl bg-[#0d3056] text-white p-6 sm:p-10 shadow-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 border border-rose-300/30 px-3.5 py-1 text-xs font-bold text-rose-100 mb-4">
            <Trash2 className="w-4 h-4" />
            <span>JobSewa · org.jobsewa.app · Developer: Ashok Neupane</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {isNe
              ? "खाता र डाटा मेटाउने नीति (Account & Data Deletion)"
              : "JobSewa Account & Data Deletion"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {isNe
              ? "तपाईंले जुनसुकै बेला आफ्नो JobSewa (org.jobsewa.app) खाता वा विशिष्ट व्यक्तिगत डाटा (जस्तै CV वा आवेदन विवरण) स्थायी रूपमा मेटाउन अनुरोध गर्न सक्नुहुन्छ।"
              : "You can permanently delete your JobSewa (org.jobsewa.app) account and associated personal data — or remove specific items like uploaded CVs — at any time, directly from the app or via this web page."}
          </p>
        </header>

        {/* Interactive Request Builder */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {isNe
              ? "तुरुन्त डाटा वा खाता मेटाउने अनुरोध पठाउनुहोस्"
              : "Submit a Deletion Request"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {isNe
              ? "तल आफ्नो दर्ता भएको इमेल ठेगाना लेख्नुहोस् र इमेल वा WhatsApp मार्फत सिधै अनुरोध पठाउनुहोस्। प्रमाणीकरणपछि ७ कार्यदिनभित्र (सामान्यतया २४–४८ घण्टामा) तपाईंको डाटा स्थायी रूपमा मेटिनेछ।"
              : "Enter your registered JobSewa email address below and send your deletion request via email or WhatsApp. Once ownership is verified, we permanently delete your requested data within 7 business days (typically 24–48 hours)."}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="deletion-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                {isNe ? "दर्ता भएको इमेल ठेगाना" : "Registered JobSewa Account Email"}
              </label>
              <input
                id="deletion-email"
                type="email"
                value={accountEmail}
                onChange={(e) => setAccountEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d3056] focus:outline-none focus:ring-2 focus:ring-[#0d3056]/15"
              />
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                {isNe ? "के मेटाउन चाहनुहुन्छ?" : "What would you like to delete?"}
              </span>
              <div className="grid gap-2.5">
                {(Object.keys(scopeLabels) as DeletionScope[]).map((key) => {
                  const active = scope === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setScope(key)}
                      className={`text-left rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-[#0d3056] bg-blue-50/70 text-[#0d3056]"
                          : "border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {isNe ? scopeLabels[key].ne : scopeLabels[key].en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="deletion-note"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                {isNe ? "थप विवरण (ऐच्छिक)" : "Additional Note (Optional)"}
              </label>
              <input
                id="deletion-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isNe
                    ? "कुनै विशेष अनुरोध भए यहाँ लेख्नुहोस्"
                    : "Optional details to help locate your account"
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d3056] focus:outline-none focus:ring-2 focus:ring-[#0d3056]/15"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={mailtoHref}
                onClick={() => setSubmittedChannel("email")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0d3056] hover:bg-[#134275] text-white px-5 py-3 text-sm font-bold shadow-sm transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>
                  {isNe
                    ? `इमेलबाट अनुरोध पठाउनुहोस् (${JOBSEWA_OFFICE.email})`
                    : `Send Deletion Request via Email`}
                </span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setSubmittedChannel("whatsapp")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#046c2a] hover:bg-[#058233] text-white px-5 py-3 text-sm font-bold shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>
                  {isNe ? "WhatsApp बाट अनुरोध पठाउनुहोस्" : "Request via WhatsApp Support"}
                </span>
              </a>
            </div>

            {submittedChannel && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {isNe
                    ? `तपाईंको अनुरोध तयार भयो! कृपया ${JOBSEWA_OFFICE.email} मा इमेल वा ${JOBSEWA_OFFICE.primaryPhone} मा WhatsApp सन्देश पठाएर पुष्टि गर्नुहोस्।`
                    : `Your pre-filled request is ready. Complete sending the message to ${JOBSEWA_OFFICE.email} or WhatsApp ${JOBSEWA_OFFICE.primaryPhone}, and our team will confirm deletion within 7 business days.`}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Step-by-Step Guide (In-App & Partial Self-Service) */}
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="rounded-xl bg-blue-50 p-2 text-[#0d3056]">
                <Smartphone className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isNe ? "मोबाइल एप भित्रबाट कसरी अनुरोध गर्ने?" : "How to Request Inside the App"}
              </h2>
            </div>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5 leading-relaxed">
              <li>
                {isNe
                  ? "JobSewa एप खोल्नुहोस् र तल्लो मेनुबाट Account ट्याबमा जानुहोस्।"
                  : "Open the JobSewa app and tap the Account tab at the bottom."}
              </li>
              <li>
                {isNe
                  ? "Help & Information खण्डमा गएर Data Deletion विकल्प थिच्नुहोस्।"
                  : "Scroll to Help & Information and tap Data Deletion."}
              </li>
              <li>
                {isNe
                  ? "आफ्नो इमेल प्रविष्ट गरी खाता वा डाटा मेटाउने अनुरोध पठाउनुहोस्।"
                  : "Enter your registered email and send your deletion request via Email or WhatsApp."}
              </li>
            </ol>
          </section>

          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="rounded-xl bg-amber-50 p-2 text-amber-700">
                <FileX2 className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isNe
                  ? "खाता नहटाई विशिष्ट डाटा मेटाउने तरिका"
                  : "Delete Specific Data Without Closing Account"}
              </h2>
            </div>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
              <li>
                {isNe
                  ? "आवेदन फिर्ता लिन: एपको Activity ट्याबमा गई जुनसुकै सक्रिय आवेदन तुरुन्तै Withdraw गर्न सकिन्छ।"
                  : "Withdraw Job Applications: Open the Activity tab in JobSewa and tap Withdraw on any application."}
              </li>
              <li>
                {isNe
                  ? "पोस्ट गरेको भ्याकेन्सी मेटाउन: Hire ट्याबमा गई आफ्नो भ्याकेन्सी बन्द वा Delete गर्न सकिन्छ।"
                  : "Delete Posted Vacancies: Open the Hire tab and close or delete any job you posted."}
              </li>
              <li>
                {isNe
                  ? "प्रोफाइल र CV हटाउन: माथिको फारममा 'Uploaded CV & applications only' छान्नुहोस्।"
                  : "Remove CV Only: Choose 'Uploaded CV/Resume & job application records only' above."}
              </li>
            </ul>
          </section>
        </div>

        {/* What Is Deleted vs Retained */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
            {isNe
              ? "कुन डाटा स्थायी रूपमा मेटिन्छ र कुन सुरक्षित रहन्छ?"
              : "What Data Is Deleted vs. Retained"}
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm sm:text-base mb-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{isNe ? "स्थायी रूपमा मेटिने डाटा" : "Permanently Deleted Data"}</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                <li>
                  {isNe
                    ? "Supabase लग-इन खाता (इमेल, OAuth लिङ्क, सेसन टोकन)"
                    : "Login account credentials, OAuth links (Google/Facebook), and active sessions"}
                </li>
                <li>
                  {isNe
                    ? "व्यक्तिगत प्रोफाइल (नाम, फोन नम्बर, ठेगाना, शिक्षा र सीप)"
                    : "Personal profile details (name, phone number, address, bio, skills, education)"}
                </li>
                <li>
                  {isNe
                    ? "अपलोड गरिएका सबै CV/Resume फाइल र कागजात"
                    : "All uploaded CV/resume files stored in Supabase Storage"}
                </li>
                <li>
                  {isNe
                    ? "सेभ गरिएका रोजगारी, आवेदन इतिहास र पुस नोटिफिकेसन टोकन"
                    : "Saved jobs, job application history, and device push notification tokens"}
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm sm:text-base mb-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
                <span>
                  {isNe ? "कानुनी रूपमा राखिने न्यूनतम अभिलेख" : "Minimally Retained Records"}
                </span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                <li>
                  {isNe
                    ? "प्रमाणित वित्तीय भुक्तानी रसिद (eSewa/Khalti/QR कारोबार रेकर्ड): नेपालको कर, लेखापरीक्षण र ठगी रोकथाम कानुन अनुसार अधिकतम ५ वर्षसम्म मात्र सुरक्षित राखिन्छ।"
                    : "Verified payment/invoice ledger entries (eSewa, Khalti, or manual QR receipts): retained for up to 5 years strictly for Nepal tax, accounting, and fraud-prevention compliance."}
                </li>
                <li>
                  {isNe
                    ? "पहिचान खुल्ने विवरण हटाइएको समग्र तथ्याङ्क (कुनै व्यक्तिसँग नजोडिने)।"
                    : "Aggregated, non-identifiable service metrics that cannot be linked back to you."}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs sm:text-sm text-slate-700">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0d3056] shrink-0" />
              <span>
                {isNe
                  ? "प्रक्रिया समय: प्रमाणीकरणपछि ७ कार्यदिनभित्र (सामान्यतया २४–४८ घण्टा)।"
                  : "Processing Time: Completed within 7 business days after verification (typically 24–48 hours)."}
              </span>
            </div>
            <Link
              href="/jobs/privacy-policy"
              className="font-bold text-[#0d3056] hover:underline shrink-0"
            >
              {isNe ? "गोपनीयता नीति पढ्नुहोस् →" : "Read Privacy Policy →"}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
