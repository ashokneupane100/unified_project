"use client";

import React from "react";
import {
  ShieldCheck,
  Database,
  Lock,
  Share2,
  UserCheck,
  Bell,
  CreditCard,
  Mail,
  Phone,
  MapPin,
  Trash2,
} from "lucide-react";
import { JobLink as Link } from "@/components/jobsewa/portal-link";
import { JOBSEWA_OFFICE, buildWhatsAppHref } from "@/lib/jobsewa/support-config";
import { useLocale } from "@/contexts/LocaleContext";

const LAST_UPDATED_EN = "November 25, 2026";
const LAST_UPDATED_NE = "२०८३ मंसिर १० (नोभेम्बर २५, २०२६)";

export function JobSewaPrivacyPolicyContent() {
  const { locale } = useLocale();
  const isNe = locale === "ne";

  const sections = isNe
    ? [
        {
          icon: Database,
          title: "१. हामी कस्ता जानकारी संकलन गर्छौं?",
          items: [
            "खाता र पहिचान जानकारी: तपाईंले इमेल/पासवर्ड, Google वा Facebook बाट साइन-इन गर्दा तपाईंको नाम, इमेल ठेगाना र प्रोफाइल फोटो (Supabase Auth मार्फत सुरक्षित)। JobSewa मा फोन/SMS OTP लग-इन प्रयोग गरिँदैन।",
            "रोजगार खोज्नेको प्रोफाइल र CV: तपाईंले स्वेच्छाले प्रदान गर्नुभएको सम्पर्क फोन नम्बर, शिक्षा, सीप, अनुभव, मनपर्ने स्थान, र अपलोड गर्नुभएको CV/Resume फाइलहरू।",
            "रोजगारदाता र भ्याकेन्सी जानकारी: कम्पनीको नाम, पद, तलब विवरण, कार्यस्थल ठेगाना र व्यवसायिक सम्पर्क विवरण।",
            "भुक्तानी रेकर्ड: यदि तपाईंले वैकल्पिक कलंकी तालिम सेवा (रु. ५००) वा कर्पोरेट प्रत्यक्ष अनलक (रु. १,०००) का लागि eSewa, Khalti वा Manual QR मार्फत भुक्तानी गर्नुभयो भने, कारोबार सन्दर्भ नम्बर र रसिद प्रमाण मात्र सुरक्षित गरिन्छ। हामी तपाईंको बैंक/वालेट पासवर्ड वा कार्ड विवरण कहिल्यै संकलन वा भण्डारण गर्दैनौं।",
            "डिभाइस र एप प्राथमिकता: भाषा छनोट (नेपाली/अंग्रेजी), अक्षरको आकार, र यदि तपाईंले अनुमति दिनुभयो भने पुस नोटिफिकेसनका लागि डिभाइस टोकन (Expo / Firebase Cloud Messaging)।",
          ],
        },
        {
          icon: UserCheck,
          title: "२. हामी तपाईंको जानकारी कसरी प्रयोग गर्छौं?",
          items: [
            "तपाईंलाई नेपालभरिका प्रमाणित रोजगारी अवसर देखाउन, आवेदन पठाउन र आवेदनको स्थिति ट्र्याक गर्न।",
            "रोजगारदातालाई निःशुल्क भ्याकेन्सी पोस्ट गर्न र योग्य उम्मेदवारसँग जोडिन सहयोग गर्न।",
            "कलंकी कार्यालय मार्फत अन्तर्वार्ता समन्वय, तालिम सहयोग र ग्राहक सहायता प्रदान गर्न।",
            "नयाँ रोजगारी अलर्ट, आवेदन अपडेट र खाता सुरक्षा सूचना पठाउन।",
          ],
        },
        {
          icon: Lock,
          title: "३. उम्मेदवारको सम्पर्क गोपनीयता (Contact Privacy Gate)",
          items: [
            "आवेदकको फोन नम्बर र इमेल ठेगाना सार्वजनिक रूपमा कहिल्यै देखाइँदैन।",
            "रोजगारदाताले प्रत्यक्ष सम्पर्क अनलक स्वीकृत नगरेसम्म वा JobSewa को कलंकी सहायता टोलीले समन्वय नगरेसम्म तपाईंको फोन नम्बर र इमेल सुरक्षित रूपमा लुकाइएको हुन्छ।",
          ],
        },
        {
          icon: Share2,
          title: "४. तेस्रो पक्ष सेवा र विज्ञापन नीति",
          items: [
            "JobSewa ले तपाईंको व्यक्तिगत जानकारी तेस्रो पक्षलाई कहिल्यै बेच्दैन र एपमा कुनै तेस्रो-पक्ष विज्ञापन नेटवर्क (AdMob आदि) प्रयोग गर्दैन।",
            "सेवा सञ्चालनका लागि आवश्यक विश्वसनीय प्रविधि प्रदायकहरू मात्र प्रयोग गरिन्छ: Supabase (प्रमाणीकरण, डाटाबेस र फाइल भण्डारण), Google र Facebook (तपाईंले OAuth लग-इन रोज्दा मात्र), Expo / Firebase Cloud Messaging (नोटिफिकेसन), र eSewa / Khalti (तपाईंले भुक्तानी गर्दा मात्र)।",
          ],
        },
        {
          icon: ShieldCheck,
          title: "५. डाटा सुरक्षा र भण्डारण",
          items: [
            "वेबसाइट र मोबाइल एपबीचको सम्पूर्ण डाटा HTTPS/TLS इन्क्रिप्सन मार्फत सुरक्षित पठाइन्छ।",
            "लग-इन सेसनहरू मोबाइलमा एन्क्रिप्टेड SecureStore र वेबमा HttpOnly कुकी मार्फत सुरक्षित राखिन्छन्।",
            "भूमिका-आधारित पहुँच नियन्त्रण (RBAC) मार्फत अनधिकृत पहुँच रोकिन्छ।",
          ],
        },
        {
          icon: Bell,
          title: "६. तपाईंको अधिकार र खाता मेटाउने व्यवस्था",
          items: [
            "तपाईंले जुनसुकै बेला आफ्नो प्रोफाइल विवरण सच्याउन, पठाएको आवेदन फिर्ता लिन, वा पोस्ट गरेको भ्याकेन्सी बन्द/मेटाउन सक्नुहुन्छ।",
            "तपाईंले आफ्नो सम्पूर्ण JobSewa खाता र व्यक्तिगत डाटा स्थायी रूपमा मेटाउन अनुरोध गर्न सक्नुहुन्छ। विस्तृत प्रक्रियाका लागि हाम्रो डाटा मेटाउने नीति पृष्ठ हेर्नुहोस्।",
          ],
        },
        {
          icon: CreditCard,
          title: "७. बालबालिकाको गोपनीयता",
          items: [
            "JobSewa रोजगार खोज्ने र रोजगारदाताहरूका लागि बनाइएको व्यावसायिक प्लेटफर्म हो र १३ वर्षभन्दा मुनिका बालबालिकाका लागि लक्षित छैन। यदि कुनै बालबालिकाको जानकारी भूलवश संकलन भएको पाइएमा हामी त्यसलाई तुरुन्तै मेटाउँछौं।",
          ],
        },
      ]
    : [
        {
          icon: Database,
          title: "1. Information We Collect",
          items: [
            "Account & Identity Data: Your name, email address, and optional profile avatar when you register or sign in via Email/Password, Google OAuth, or Facebook OAuth (managed securely via Supabase Auth). JobSewa does not use phone/SMS OTP authentication.",
            "Job Seeker Profile & CV Data: Information you choose to provide to apply for jobs, including optional contact phone number, city/location, education, skills, work experience, and uploaded CV/resume files.",
            "Employer & Vacancy Data: Company name, job title, salary range, workplace location, job requirements, and employer contact details submitted when posting vacancies.",
            "Payment & Transaction Records: When you initiate an optional paid service (such as Kalanki training support NPR 500 or corporate direct applicant unlock NPR 1,000) via eSewa, Khalti, or manual QR receipt upload, we store only transaction references, payment status, and uploaded receipts. We never collect or store your eSewa/Khalti passwords, PINs, or bank card numbers.",
            "Device & App Preferences: Selected display language (English/Nepali), text size preference, and — only when you grant permission — your device push notification token (Expo / Firebase Cloud Messaging).",
          ],
        },
        {
          icon: UserCheck,
          title: "2. How We Use Your Information",
          items: [
            "To match job seekers with verified Full-Time and Part-Time jobs across Kathmandu, Lalitpur, Pokhara, and all of Nepal, and to let you apply and track application status.",
            "To enable employers to post job vacancies for free and manage applicants.",
            "To coordinate interviews, optional Kalanki office training/placement support, and customer assistance.",
            "To send transactional notifications (application status updates, job alerts, and security notices) when enabled.",
          ],
        },
        {
          icon: Lock,
          title: "3. Applicant Contact Privacy Protection",
          items: [
            "Job seeker phone numbers and email addresses are never exposed publicly on job listings.",
            "Applicant contact details remain masked from employers unless the employer completes an approved direct unlock for that vacancy or JobSewa's Kalanki team coordinates the interview.",
          ],
        },
        {
          icon: Share2,
          title: "4. Third-Party Services & No Ads Policy",
          items: [
            "JobSewa never sells your personal data and does not include third-party advertising SDKs (such as AdMob) in the JobSewa Android app or website.",
            "We rely only on essential infrastructure providers to operate the service: Supabase (authentication, PostgreSQL database, and file storage), Google & Facebook (only when you choose OAuth sign-in), Expo & Firebase Cloud Messaging (push notification delivery), and eSewa / Khalti (only when you initiate a payment).",
          ],
        },
        {
          icon: ShieldCheck,
          title: "5. Data Security & Retention",
          items: [
            "All network traffic between the JobSewa Android app, website, and API servers is encrypted in transit over HTTPS/TLS.",
            "Authentication tokens are stored securely using encrypted device storage (Expo SecureStore) on mobile and HttpOnly cookies on web, protected by role-based access controls.",
            "We retain your account data while your account is active and delete personal data promptly upon a verified deletion request, except minimal verified payment ledger records required by Nepal tax and accounting laws.",
          ],
        },
        {
          icon: Bell,
          title: "6. Your Rights & Account Deletion",
          items: [
            "You can update your profile, withdraw job applications, or close/delete your posted vacancies at any time inside the JobSewa app or website.",
            "You have the right to request access to, correction of, or permanent deletion of your JobSewa account and personal data. Visit our Account & Data Deletion page for step-by-step instructions.",
          ],
        },
        {
          icon: CreditCard,
          title: "7. Children's Privacy",
          items: [
            "JobSewa is a career and employment platform intended for individuals legally eligible to seek employment or hire staff (aged 16+) and is not directed to children under 13. If we learn that data from a child under 13 was inadvertently collected, we will delete it immediately.",
          ],
        },
      ];

  const whatsappHref = buildWhatsAppHref(
    JOBSEWA_OFFICE.primaryWaDigits,
    "Hello JobSewa, I have a privacy question about my account.",
  );

  return (
    <main className="bg-slate-50 py-10 sm:py-14 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Hero */}
        <header className="rounded-3xl bg-[#0d3056] text-white p-6 sm:p-10 shadow-lg mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-bold tracking-wide text-teal-200 mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>JobSewa · org.jobsewa.app · jobsewa.org</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {isNe ? "JobSewa गोपनीयता नीति (Privacy Policy)" : "JobSewa Privacy Policy"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {isNe
              ? "यो गोपनीयता नीति अशोक न्यौपानेद्वारा सञ्चालित JobSewa मोबाइल एप (org.jobsewa.app) र वेबसाइट (https://www.jobsewa.org) मा लागू हुन्छ। हामी तपाईंको व्यक्तिगत जानकारीको सुरक्षा र पारदर्शितामा पूर्ण प्रतिबद्ध छौं।"
              : "This Privacy Policy explains how JobSewa — operated by Ashok Neupane for the JobSewa mobile application (org.jobsewa.app) and website (https://www.jobsewa.org) — collects, uses, protects, and deletes your information."}
          </p>
          <p className="mt-4 text-xs text-slate-300">
            {isNe ? `अन्तिम अपडेट: ${LAST_UPDATED_NE}` : `Last updated: ${LAST_UPDATED_EN}`}
          </p>
        </header>

        {/* Quick Data Deletion Banner */}
        <div className="mb-8 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-teal-600 p-2 text-white shrink-0 mt-0.5">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {isNe
                  ? "खाता वा व्यक्तिगत डाटा मेटाउन चाहनुहुन्छ?"
                  : "Want to delete your account or personal data?"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {isNe
                  ? "हाम्रो डाटा मेटाउने पृष्ठबाट सजिलै अनुरोध पठाउन सक्नुहुन्छ।"
                  : "Follow our step-by-step Account & Data Deletion guide to remove your account or CV data."}
              </p>
            </div>
          </div>
          <Link
            href="/jobs/data-deletion-policy"
            className="inline-flex items-center justify-center rounded-xl bg-[#0d3056] hover:bg-[#134275] text-white px-4 py-2.5 text-xs sm:text-sm font-bold shrink-0 transition-colors"
          >
            {isNe ? "डाटा मेटाउने नीति" : "Account & Data Deletion"}
          </Link>
        </div>

        {/* Policy Sections */}
        <div className="space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.title}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-7 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0d3056] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {section.title}
                  </h2>
                </div>
                <ul className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                  {section.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Contact Card */}
        <section className="mt-8 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {isNe ? "८. गोपनीयता सम्बन्धी सम्पर्क" : "8. Contact Us About Privacy"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {isNe
              ? "यदि तपाईंको गोपनीयता, व्यक्तिगत जानकारी वा यस नीतिबारे कुनै प्रश्न छ भने कृपया हामीलाई सिधै सम्पर्क गर्नुहोस्:"
              : "If you have questions about this Privacy Policy, your personal data, or JobSewa's privacy practices, contact the developer & privacy team directly:"}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
            <a
              href={`mailto:${JOBSEWA_OFFICE.email}`}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
            >
              <Mail className="w-4 h-4 text-[#0d3056] shrink-0" />
              <span className="truncate">{JOBSEWA_OFFICE.email}</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 font-semibold text-emerald-900 hover:bg-emerald-100/70 transition-colors"
            >
              <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{JOBSEWA_OFFICE.primaryPhone}</span>
            </a>
            <a
              href={JOBSEWA_OFFICE.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#0d3056] shrink-0" />
              <span className="truncate">Kalanki, Kathmandu</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
