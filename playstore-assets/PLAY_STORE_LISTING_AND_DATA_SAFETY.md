# JobSewa (`org.jobsewa.app`) — Google Play Store Submission Packet

Ready-to-use metadata, asset inventory, Data Safety answers, and policy declarations for **Developer Account: Ashok Neupane (`6338231871951204787`)**.

---

## 1. App Creation & Identity
- **App Name**: `JobSewa`
- **Package Name (`applicationId`)**: `org.jobsewa.app`
- **Default Language**: `English (United States)` (optional secondary listing: `Nepali (ne-NP)`)
- **App or Game**: `App`
- **Free or Paid**: `Free`
- **App Category**: `Business`
- **Tags**: `Jobs`, `Job search`, `Career`, `Recruitment`, `Business`
- **Store Listing Contact Details**:
  - **Email**: `jobsewa1@gmail.com`
  - **Phone**: `+9779851331644`
  - **Website**: `https://www.jobsewa.org`

---

## 2. Store Listing Copy

### Short Description (max 80 chars — currently 77 chars)
`Find verified full-time & part-time jobs across Nepal. Apply & post jobs free`

### Full Description (English)
```text
JobSewa (jobsewa.org) is Nepal's practical job search and hiring platform connecting job seekers and employers across Kathmandu, Lalitpur, Bhaktapur, Pokhara, Chitwan, Butwal, Biratnagar, and all of Nepal.

FOR JOB SEEKERS:
• Browse verified full-time, part-time, hybrid, and remote jobs across Nepal
• Filter vacancies by location, job category, experience level, and NPR salary range
• Save your seeker profile and upload your PDF/photo CV once for fast 1-tap applications
• Save/bookmark jobs, track application status in real time, and withdraw anytime
• Switch seamlessly between English and Nepali (नेपाली) plus adjustable display text size (A- / A / A+)
• Direct WhatsApp & phone support from our Kalanki, Kathmandu office plus optional practical training & interview assistance
• Privacy-first: your phone number and email are never exposed publicly on job listings

FOR EMPLOYERS & BUSINESSES:
• Post unlimited job vacancies completely free in under 60 seconds
• Manage open/closed vacancies and update candidate stages (Reviewing, Shortlisted, Interview, Hired)
• Free Kalanki agency screening support or optional direct contact unlock

SAFE, CLEAN & TRANSPARENT:
• Zero third-party ads or ad trackers
• Secure Email/Password, Google, and Facebook sign-in (powered by Supabase Auth)
• Encrypted HTTPS/TLS transit and full account & data deletion support

Contact & Office:
JobSewa — In front of Napi Karyalaya, Kalanki, Kathmandu, Nepal
Website: https://www.jobsewa.org
Email: jobsewa1@gmail.com
Phone / WhatsApp: +977 9851331644
```

### Release Notes (`en-US`, v1.0.0 / versionCode 1)
```text
Initial release of JobSewa for Android:
• Browse and search verified full-time & part-time jobs across Nepal
• Save your seeker profile and upload a reusable CV/resume for 1-tap applications
• Post and manage employer job vacancies for free
• Full English & Nepali (EN/NE) language toggle and adjustable display text sizes
• Real-time push notifications and direct Kalanki office support
```

---

## 3. Ready Play Store Graphic Assets (`playstore-assets/`)
- **App Icon (512×512 PNG)**: `playstore-assets/icon-512x512.png`
- **Feature Graphic (1024×500 PNG)**: `playstore-assets/feature-graphic-1024x500.png`
- **Phone Screenshots (1080×1920 PNG, 9:16)**:
  1. `playstore-assets/screenshot-1-browse-jobs.png`
  2. `playstore-assets/screenshot-2-job-detail.png`
  3. `playstore-assets/screenshot-3-employer-studio.png`
  4. `playstore-assets/screenshot-4-account-bilingual.png`

---

## 4. App Content & Policy Declarations
- **Privacy Policy URL**: `https://www.jobsewa.org/privacy-policy`
- **Account & Data Deletion URL**: `https://www.jobsewa.org/data-deletion-policy`
- **Ads**: `No, my app does not contain ads`
- **App Access**:
  - Choose: `All or some functionality is restricted` (or `All functionality is available without special access` if reviewers browse public jobs, **recommended**: provide a reviewer demo email/password account so Play reviewers can also test applying for jobs and posting a vacancy without getting blocked!).
- **Content Rating (IARC)**:
  - Category: `Reference, News, or Educational` / `All Other App Types` (`Utility, Productivity, Communication, or Other`)
  - Violence / Sexuality / Profanity / Controlled Substances / Gambling: `No`
  - User-generated content / Users interact: `Yes` (employers post job vacancies; job seekers submit applications)
  - Shares user personal info with third parties: `No` (strictly masked unless employer unlocks / applies to job)
  - Expected Rating: **Everyone / Rated for 3+ (PEGI 3 / USK 0)**
- **Target Audience and Content**:
  - Target age group: **18 and over** (employment & hiring platform; not directed to children)
  - Could store listing unintentionally appeal to children? **No**
- **News Apps**: `No`
- **COVID-19 Contact Tracing / Status**: `No`
- **Government Apps**: `No`
- **Financial Features**: `My app doesn't provide any financial features` (optional physical-service fees via external eSewa/Khalti/QR checkout only; no banking, lending, crypto, or wallet features)
- **Health Apps**: `My app does not have any health features`
- **Advertising ID**: `No` (no AdMob / advertising SDKs)

---

## 5. Data Safety Form Answers
- **Does your app collect or share any of the required user data types?** → **Yes**
- **Is all of the user data collected by your app encrypted in transit?** → **Yes** (HTTPS/TLS everywhere)
- **Do you provide a way for users to request that their data is deleted?** → **Yes**
  - **Delete account URL**: `https://www.jobsewa.org/data-deletion-policy`
  - **In-app path**: `Account → Request Account & Data Deletion` (also `Account → Help & Information → Data Deletion`)
- **Data Types Collected (NOT sold; NOT shared for advertising)**:
  1. **Personal info**:
     - `Name` — Collected · Required (for account/application) · App functionality, Account management
     - `Email address` — Collected · Required (for auth) · App functionality, Account management
     - `Phone number` — Collected · Optional (contact/WhatsApp coordination for job applications) · App functionality
     - `User IDs` — Collected · Required (Supabase auth UUID) · App functionality, Account management
  2. **Files and docs**:
     - `Files and docs` (optional uploaded CV/resume PDFs) — Collected · Optional · App functionality
  3. **Financial info**:
     - `Purchase history` (optional eSewa/Khalti/Manual QR service fee records) — Collected · Optional · App functionality, Fraud prevention & compliance
  4. **Device or other IDs**:
     - `Device or other IDs` (Expo/FCM push notification token, only if permission granted) — Collected · Optional · App functionality
- **Data Shared with Third Parties**: **None** (Supabase, Expo/FCM, eSewa/Khalti act strictly as service providers/processors; no ad networks or data brokers).
