import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEFAULT_UPLOAD_KEY_SHA256 =
  "9B:84:8E:1D:8E:75:D5:72:C7:78:29:F9:AE:3B:9C:14:7B:BA:42:73:D3:29:25:6A:49:56:CB:AE:00:07:9C:74";

/**
 * Serves Android App Links verification JSON for JobSewa (`org.jobsewa.app`).
 * Add your Google Play App Signing SHA-256 fingerprint via `PLAY_APP_SIGNING_SHA256`
 * (comma-separated if multiple) in production environment variables.
 */
export async function GET() {
  const extraFingerprints = (process.env.PLAY_APP_SIGNING_SHA256 || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const fingerprints = Array.from(
    new Set([DEFAULT_UPLOAD_KEY_SHA256, ...extraFingerprints]),
  );

  return NextResponse.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "org.jobsewa.app",
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
