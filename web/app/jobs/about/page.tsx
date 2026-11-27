import type { Metadata } from "next";
import { isJobSewaDomainRequest } from "@/lib/jobsewa/routes-server";
import { JobSewaAboutContent } from "@/components/jobsewa/legal/about-content";

export async function generateMetadata(): Promise<Metadata> {
  const isStandalone = await isJobSewaDomainRequest();
  const canonical = isStandalone
    ? "https://jobsewa.org/about"
    : "https://onlinehome.com.np/jobs/about";

  return {
    title: "About JobSewa | Nepal's Supportive Jobs & Career Platform",
    description:
      "Learn about JobSewa (jobsewa.org), our Kalanki Kathmandu office, free employer vacancy posting, applicant privacy protection, and job seeker support.",
    alternates: { canonical },
  };
}

export default function JobSewaAboutPage() {
  return <JobSewaAboutContent />;
}
