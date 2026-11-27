"use client";

import React, { useState } from "react";
import {
  HelpCircle,
  ChevronDown,
  MessageCircle,
  Mail,
} from "lucide-react";
import { JobLink as Link } from "@/components/jobsewa/portal-link";
import { JOBSEWA_OFFICE, buildWhatsAppHref } from "@/lib/jobsewa/support-config";
import { useLocale } from "@/contexts/LocaleContext";

type FaqItem = {
  q: string;
  a: string;
};

type FaqGroup = {
  category: string;
  items: FaqItem[];
};

export function JobSewaFaqContent() {
  const { locale } = useLocale();
  const isNe = locale === "ne";
  const [openKey, setOpenKey] = useState<string>("0-0");

  const groups: FaqGroup[] = isNe
    ? [
        {
          category: "रोजगार खोज्नेहरूका लागि",
          items: [
            {
              q: "JobSewa मा रोजगारी हेर्न र आवेदन दिन शुल्क लाग्छ?",
              a: "रोजगारी खोज्न, खाता खोल्न र अनलाइन आवेदन दिन पूर्ण रूपमा निःशुल्क छ। साथै, कलंकी कार्यालय मार्फत रोजगारी प्रक्रियामा 'शुरुमा फर्म चार्ज नलाग्ने विकल्प पनि उपलब्ध छ'। यदि तपाईंले वैकल्पिक कलंकी तालिम तथा विशेष अन्तर्वार्ता तयारी प्याकेज रोज्नुभयो भने मात्र रु. ५०० शुल्क लाग्छ।",
            },
            {
              q: "म कसरी आवेदन दिन र CV अपलोड गर्न सक्छु?",
              a: "इमेल, Google वा Facebook बाट साइन-इन गर्नुहोस्, Account → Profile मा गई आफ्नो विवरण र PDF/DOCX CV अपलोड गर्नुहोस्, अनि कुनै पनि रोजगारीमा गएर Apply थिच्नुहोस्।",
            },
            {
              q: "मेरो फोन नम्बर र इमेल सबैलाई देखिन्छ?",
              a: "होइन। आवेदकको फोन नम्बर र इमेल सार्वजनिक रूपमा कहिल्यै देखाइँदैन। रोजगारदाताले प्रत्यक्ष अनलक स्वीकृत नगरेसम्म वा JobSewa को कलंकी टोलीले अन्तर्वार्ता समन्वय नगरेसम्म तपाईंको सम्पर्क विवरण सुरक्षित रहन्छ।",
            },
            {
              q: "पठाएको आवेदन पछि फिर्ता लिन मिल्छ?",
              a: "मिल्छ। एपको Activity ट्याब वा वेबसाइटको Applied Jobs ड्यासबोर्डमा गई आफ्नो आवेदन जुनसुकै बेला फिर्ता (Withdraw) लिन सकिन्छ।",
            },
          ],
        },
        {
          category: "रोजगारदाता (Employers) का लागि",
          items: [
            {
              q: "कम्पनीका लागि भ्याकेन्सी पोस्ट गर्न कति शुल्क लाग्छ?",
              a: "JobSewa मा जति पनि भ्याकेन्सी पोस्ट गर्न १००% निःशुल्क छ।",
            },
            {
              q: "निःशुल्क एजेन्सी मोड र रु. १,००० प्रत्यक्ष अनलकमा के फरक छ?",
              a: "निःशुल्क एजेन्सी मोडमा हाम्रो कलंकी टोलीले आवेदकको छनोट र तालिम गरी अन्तर्वार्ताका लागि तयार उम्मेदवार पठाउँछ। यदि तपाईं सिधै सबै आवेदकको फोन नम्बर, इमेल र CV तुरुन्तै हेर्न चाहनुहुन्छ भने उक्त भ्याकेन्सीका लागि एकपटक रु. १,००० तिरेर Direct Unlock गर्न सक्नुहुन्छ।",
            },
            {
              q: "भुक्तानी कसरी गर्न सकिन्छ?",
              a: "eSewa, Khalti वा Manual QR (eSewa / कुमारी बैंक) मार्फत सुरक्षित रूपमा भुक्तानी गर्न सकिन्छ।",
            },
          ],
        },
        {
          category: "खाता, भाषा र गोपनीयता",
          items: [
            {
              q: "JobSewa मा कसरी साइन-इन गर्ने? SMS OTP किन छैन?",
              a: "सुरक्षा र भरपर्दो पहुँचका लागि JobSewa मा Email/Password, Google र Facebook लग-इन मात्र प्रयोग गरिन्छ। फोन नम्बर केवल अन्तर्वार्ता र सम्पर्क समन्वयका लागि प्रोफाइलमा राखिन्छ।",
            },
            {
              q: "नेपाली र अंग्रेजी भाषा कसरी परिवर्तन गर्ने?",
              a: "वेबसाइटको शीर्ष मेनु वा मोबाइल एपको माथिल्लो/Account खण्डमा रहेको नेपाली | EN बटन थिचेर तुरुन्तै भाषा बदल्न सकिन्छ।",
            },
            {
              q: "म आफ्नो खाता वा व्यक्तिगत डाटा कसरी मेटाउन सक्छु?",
              a: "Account → Data Deletion पृष्ठमा गई वा jobsewa1@gmail.com मा इमेल पठाएर जुनसुकै बेला आफ्नो खाता र डाटा स्थायी रूपमा मेटाउन अनुरोध गर्न सक्नुहुन्छ।",
            },
          ],
        },
      ]
    : [
        {
          category: "For Job Seekers",
          items: [
            {
              q: "Is browsing and applying for jobs on JobSewa free?",
              a: "Yes. Creating an account, browsing verified jobs, uploading your CV, and applying online are completely free. A no-upfront-form-charge option is also available. Only optional Kalanki office job-readiness training & guided placement support carries an NPR 500 fee.",
            },
            {
              q: "How do I upload my CV and apply?",
              a: "Sign in using Email, Google, or Facebook, complete your Seeker Profile and upload your CV/resume, then open any vacancy and tap Apply — your saved profile and CV are filled in automatically.",
            },
            {
              q: "Are my phone number and email shown publicly?",
              a: "No. Your phone number and email are strictly protected and never published publicly. Employers only see masked details unless they complete a verified direct unlock or our Kalanki team coordinates your interview.",
            },
            {
              q: "Can I withdraw a job application later?",
              a: "Yes. Open the Activity tab in the mobile app (or Applied Jobs on the website) to track status or withdraw your application anytime.",
            },
          ],
        },
        {
          category: "For Employers",
          items: [
            {
              q: "Is posting a job vacancy really free?",
              a: "Yes. Employers can publish unlimited job vacancies across Nepal completely free of charge.",
            },
            {
              q: "What is the difference between Free Agency fulfillment and Direct Unlock (NPR 1,000)?",
              a: "With Free Agency fulfillment (default), our Kalanki team screens and prepares candidates and coordinates interviews for your vacancy. With Corporate Direct Unlock (NPR 1,000 per vacancy), you immediately unlock direct access to every applicant's phone number, email address, and CV download.",
            },
            {
              q: "Which payment methods are supported?",
              a: "We support automated eSewa ePay v2, Khalti KPG-2, and Manual QR / bank receipt verification.",
            },
          ],
        },
        {
          category: "Account, Language & Privacy",
          items: [
            {
              q: "How do I sign in to JobSewa?",
              a: "JobSewa uses secure Email/Password, Google Sign-In, and Facebook Sign-In powered by Supabase Auth. Phone/SMS OTP login is not used; phone numbers are optional contact details used solely for interview coordination.",
            },
            {
              q: "Can I switch between English and Nepali?",
              a: "Yes. Tap the EN / नेपाली toggle in the header or Account screen to switch the entire interface instantly.",
            },
            {
              q: "How do I delete my JobSewa account or personal data?",
              a: "Visit Account → Data Deletion inside the app, go to jobsewa.org/data-deletion-policy, or email jobsewa1@gmail.com to permanently remove your account and personal data.",
            },
          ],
        },
      ];

  const whatsappHref = buildWhatsAppHref(
    JOBSEWA_OFFICE.primaryWaDigits,
    "Hello JobSewa, I have a question about using JobSewa.",
  );

  return (
    <main className="bg-slate-50 py-10 sm:py-14 px-4">
      <div className="container mx-auto max-w-4xl space-y-8">
        {/* Hero */}
        <header className="rounded-3xl bg-[#0d3056] text-white p-6 sm:p-10 shadow-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-bold text-teal-200 mb-4">
            <HelpCircle className="w-4 h-4" />
            <span>JobSewa Help Center</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {isNe ? "धेरै सोधिने प्रश्नहरू (FAQ)" : "Frequently Asked Questions"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {isNe
              ? "JobSewa मा रोजगारी खोज्ने, भ्याकेन्सी पोस्ट गर्ने, भुक्तानी, र गोपनीयता सम्बन्धी मुख्य प्रश्नहरूको उत्तर।"
              : "Quick answers for job seekers, employers, and JobSewa mobile app users across Nepal."}
          </p>
        </header>

        {/* Grouped Accordions */}
        <div className="space-y-6">
          {groups.map((group, gIdx) => (
            <section key={group.category} className="space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0d3056] px-1">
                {group.category}
              </h2>
              <div className="divide-y divide-slate-200 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                {group.items.map((item, iIdx) => {
                  const key = `${gIdx}-${iIdx}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={key}>
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? "" : key)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-bold text-slate-900">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#0d3056]" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Support CTA */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isNe ? "अझै प्रश्न बाँकी छ?" : "Still have a question?"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isNe
                ? "हाम्रो कलंकी सहायता टोलीसँग WhatsApp वा इमेलमा सिधै कुरा गर्नुहोस्।"
                : "Chat directly with our Kalanki support team on WhatsApp or email us anytime."}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold text-[#0d3056]">
              <Link href="/jobs/privacy-policy" className="hover:underline">
                {isNe ? "गोपनीयता नीति" : "Privacy Policy"}
              </Link>
              <span>·</span>
              <Link href="/jobs/data-deletion-policy" className="hover:underline">
                {isNe ? "डाटा मेटाउने नीति" : "Account & Data Deletion"}
              </Link>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#046c2a] hover:bg-[#058233] text-white px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`mailto:${JOBSEWA_OFFICE.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <Mail className="w-4 h-4 text-[#0d3056]" />
              <span>{JOBSEWA_OFFICE.email}</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
