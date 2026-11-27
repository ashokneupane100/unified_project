"use client";

import React from "react";
import {
  Briefcase,
  ShieldCheck,
  Users,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Play,
} from "lucide-react";
import { PLATFORM_SUPPORT_CONFIG } from "@onlinehome/schemas";
import { JobLink as Link } from "@/components/jobsewa/portal-link";
import { JOBSEWA_OFFICE, buildWhatsAppHref } from "@/lib/jobsewa/support-config";
import { useLocale } from "@/contexts/LocaleContext";

export function JobSewaAboutContent() {
  const { locale } = useLocale();
  const isNe = locale === "ne";

  const pillars = isNe
    ? [
        {
          icon: Briefcase,
          title: "रोजगारदातालाई १००% निःशुल्क भ्याकेन्सी पोस्टिङ",
          desc: "नेपालभरिका साना, मझौला तथा ठूला कम्पनीहरूले JobSewa मा कुनै शुल्क नतिरी जति पनि रोजगारी विज्ञापन पोस्ट गर्न सक्छन्।",
        },
        {
          icon: GraduationCap,
          title: "कलंकी तालिम र प्रत्यक्ष अन्तर्वार्ता सहयोग",
          desc: "हाम्रो कलंकी कार्यालयले उम्मेदवारलाई आवश्यक तयारी, मार्गदर्शन र वास्तविक रोजगारदातासँग सुरक्षित अन्तर्वार्ता समन्वय गर्दछ। शुरुमा फर्म चार्ज नलाग्ने विकल्प पनि उपलब्ध छ।",
        },
        {
          icon: ShieldCheck,
          title: "प्रमाणित रोजगारी र सम्पर्क गोपनीयता",
          desc: "उम्मेदवारको फोन नम्बर र इमेल सार्वजनिक नगरी सुरक्षित राखिन्छ, र नियमित रूपमा वास्तविक तथा सक्रिय रोजगारी अवसर मात्र प्रकाशित गरिन्छ।",
        },
        {
          icon: Users,
          title: "द्विभाषी (नेपाली + अंग्रेजी) सजिलो अनुभव",
          desc: "काठमाडौं, ललितपुर, भक्तपुर, पोखरा र नेपालभरिका सबै तहका रोजगार खोज्नेहरूका लागि वेब र एन्ड्रोइड एप दुवैमा सहज प्रयोग।",
        },
      ]
    : [
        {
          icon: Briefcase,
          title: "100% Free Vacancy Posting for Employers",
          desc: "SMEs and growing companies across Nepal can publish unlimited job vacancies on JobSewa at zero listing cost.",
        },
        {
          icon: GraduationCap,
          title: "Kalanki Office Screening & Interview Support",
          desc: "Our Kathmandu (Kalanki) team guides candidates from application to interview — with a no-upfront-form-charge option available for job seekers.",
        },
        {
          icon: ShieldCheck,
          title: "Verified Vacancies & Candidate Privacy",
          desc: "Applicant phone numbers and emails are never exposed publicly and remain protected until authorized, keeping job seekers safe from spam.",
        },
        {
          icon: Users,
          title: "Built for Nepal (English & Nepali)",
          desc: "Full bilingual support across web and mobile for Full-Time and Part-Time opportunities in Kathmandu, Lalitpur, Bhaktapur, Pokhara, and nationwide.",
        },
      ];

  const whatsappHref = buildWhatsAppHref(
    JOBSEWA_OFFICE.primaryWaDigits,
    "Hello JobSewa, I would like to learn more about your job services.",
  );

  return (
    <main className="bg-slate-50 py-10 sm:py-14 px-4">
      <div className="container mx-auto max-w-5xl space-y-8">
        {/* Hero */}
        <header className="rounded-3xl bg-gradient-to-br from-[#0d3056] via-[#103b6b] to-[#0a2340] text-white p-6 sm:p-11 shadow-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-bold text-teal-200 mb-4">
            <Briefcase className="w-4 h-4" />
            <span>{isNe ? "नेपालको भरपर्दो रोजगारी प्लेटफर्म" : "Nepal's Supportive Jobs & Career Platform"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-3xl">
            {isNe
              ? "JobSewa बारे — योग्य उम्मेदवार र विश्वसनीय रोजगारदाता जोड्ने सेतु"
              : "About JobSewa — Connecting Skilled Talent with Trusted Employers Across Nepal"}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {isNe
              ? "JobSewa (jobsewa.org) नेपालमा रोजगारी खोज्ने युवा र दक्ष जनशक्ति खोज्ने व्यवसायीहरूका लागि बनाइएको पारदर्शी, सुरक्षित र सहयोगी डिजिटल रोजगार प्लेटफर्म हो।"
              : "JobSewa (jobsewa.org) is a Nepal-focused jobs and career platform built to make hiring faster, fairer, and safer for both job seekers and employers across Kathmandu and nationwide."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/jobs/browse"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2.5 text-sm font-extrabold transition-colors"
            >
              <span>{isNe ? "रोजगारी हेर्नुहोस्" : "Browse Jobs"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/jobs/hire"
              className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <span>{isNe ? "निःशुल्क भ्याकेन्सी पोस्ट गर्नुहोस्" : "Post a Job Free"}</span>
            </Link>
          </div>
        </header>

        {/* Core Pillars */}
        <section className="grid gap-5 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0d3056] mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{pillar.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </section>

        {/* How Employers Hire */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {isNe ? "JobSewa कसरी काम गर्छ?" : "How JobSewa Works"}
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isNe ? "रोजगार खोज्नेका लागि" : "For Job Seekers"}</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isNe
                  ? "इमेल, Google वा Facebook बाट निःशुल्क खाता खोल्नुहोस्, आफ्नो प्रोफाइल र CV अपलोड गर्नुहोस्, र मनपर्ने रोजगारीमा एक क्लिकमा आवेदन दिनुहोस्। आवश्यक परे कलंकी कार्यालयबाट प्रत्यक्ष मार्गदर्शन र तालिम लिन सकिन्छ।"
                  : "Sign in free with Email, Google, or Facebook, complete your seeker profile and CV, and apply directly to verified openings. Track every application in real time and connect with our Kalanki team whenever you need interview guidance."}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0d3056] mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isNe ? "रोजगारदाताका लागि" : "For Employers"}</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isNe
                  ? "जुनसुकै भ्याकेन्सी निःशुल्क पोस्ट गर्नुहोस्। तपाईंले कलंकी एजेन्सी मार्फत प्रशिक्षित उम्मेदवार प्राप्त गर्न वा रु. १,००० कर्पोरेट अनलक मार्फत आवेदकको फोन, इमेल र CV प्रत्यक्ष हेर्न सक्नुहुन्छ।"
                  : "Post vacancies free. Choose free agency-assisted screening & interview placement via our Kalanki team, or opt for Corporate Direct Unlock (NPR 1,000 via eSewa, Khalti, or QR) to access applicant phone numbers, emails, and CVs directly."}
              </p>
            </div>
          </div>
        </section>

        {/* Office & Support Card */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {isNe ? "हाम्रो कार्यालय र सम्पर्क" : "Visit Our Kalanki Office & Support"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {isNe
              ? "कलंकी नापी कार्यालयको ठीक अगाडि, काठमाडौं, नेपाल"
              : JOBSEWA_OFFICE.address}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 font-bold transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>{JOBSEWA_OFFICE.primaryPhone}</span>
            </a>
            <a
              href={`mailto:${JOBSEWA_OFFICE.email}`}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 px-4 py-3 font-bold transition-colors"
            >
              <Mail className="w-4 h-4 text-[#0d3056] shrink-0" />
              <span className="truncate">{JOBSEWA_OFFICE.email}</span>
            </a>
            <a
              href={JOBSEWA_OFFICE.mapNavigateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 px-4 py-3 font-bold transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#0d3056] shrink-0" />
              <span>{isNe ? "नक्सामा हेर्नुहोस्" : "Navigate on Map"}</span>
            </a>
            <a
              href={PLATFORM_SUPPORT_CONFIG.youtubeCourseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-3 font-bold transition-colors"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>{isNe ? "निःशुल्क YouTube कोर्स" : "Free YouTube Courses"}</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
