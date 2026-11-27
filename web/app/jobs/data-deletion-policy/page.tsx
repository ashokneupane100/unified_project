import type { Metadata } from "next";
import { isJobSewaDomainRequest } from "@/lib/jobsewa/routes-server";
import { JobSewaDataDeletionContent } from "@/components/jobsewa/legal/data-deletion-content";

export async function generateMetadata(): Promise<Metadata> {
  const isStandalone = await isJobSewaDomainRequest();
  const canonical = isStandalone
    ? "https://jobsewa.org/data-deletion-policy"
    : "https://onlinehome.com.np/jobs/data-deletion-policy";

  return {
    title: "Account & Data Deletion | JobSewa (org.jobsewa.app)",
    description:
      "Request permanent deletion of your JobSewa account, uploaded CV, job applications, and personal data on jobsewa.org and org.jobsewa.app.",
    alternates: { canonical },
  };
}

export default function JobSewaDataDeletionPage() {
  return <JobSewaDataDeletionContent />;
}
