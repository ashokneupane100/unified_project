import type { Metadata } from "next";
import { isJobSewaDomainRequest } from "@/lib/jobsewa/routes-server";
import { JobSewaPrivacyPolicyContent } from "@/components/jobsewa/legal/privacy-policy-content";

export async function generateMetadata(): Promise<Metadata> {
  const isStandalone = await isJobSewaDomainRequest();
  const canonical = isStandalone
    ? "https://jobsewa.org/privacy-policy"
    : "https://onlinehome.com.np/jobs/privacy-policy";

  return {
    title: "Privacy Policy | JobSewa (org.jobsewa.app)",
    description:
      "Privacy Policy for the JobSewa Android app (org.jobsewa.app) and jobsewa.org — how we collect, protect, and delete job seeker and employer data in Nepal.",
    alternates: { canonical },
  };
}

export default function JobSewaPrivacyPolicyPage() {
  return <JobSewaPrivacyPolicyContent />;
}
