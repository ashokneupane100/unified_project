import type { Metadata } from "next";
import { isJobSewaDomainRequest } from "@/lib/jobsewa/routes-server";
import { JobSewaFaqContent } from "@/components/jobsewa/legal/faq-content";

export async function generateMetadata(): Promise<Metadata> {
  const isStandalone = await isJobSewaDomainRequest();
  const canonical = isStandalone
    ? "https://jobsewa.org/faq"
    : "https://onlinehome.com.np/jobs/faq";

  return {
    title: "Frequently Asked Questions (FAQ) | JobSewa",
    description:
      "Answers to common questions from job seekers and employers about applying for jobs, posting free vacancies, payments, privacy, and account deletion on JobSewa.",
    alternates: { canonical },
  };
}

export default function JobSewaFaqPage() {
  return <JobSewaFaqContent />;
}
