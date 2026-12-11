# NIGHTBITE — Google Play Store Listing, Data Safety Worksheet & Android Release Guide

**Provisional Package ID:** `com.nightbite.app`  
**Target SDK:** API Level 36 (Android 16) · **Min SDK:** API Level 24 (Android 7.0)  
**Target Architecture:** 64-bit (`arm64-v8a`, `x86_64`) with 16 KB ELF page alignment

---

## 1. Play Store Listing Copy
- **App Name:** NIGHTBITE: Campus Snacks & Food
- **Short Description (<=80 chars):** Campus snacks, chilled drinks & fresh canteen meals in one OTP-verified order.
- **Full Description:**
  NIGHTBITE — EVERY CRAVING. ONE PLACE.
  Order packaged snacks, cold beverages, instant noodles, and freshly prepared campus canteen meals together in one unified cart with transparent pricing and one coordinated handover at university-approved hostel delivery points.
  - Browse freely without forced sign-in or mandatory GPS location
  - Choose Midnight Premium or Modern Commerce themes
  - Full product weight, unit price, MRP, ingredients, and allergen disclosures
  - OTP-verified handover at approved hostel gates
  - Built-in support tickets, DPDP privacy controls, and in-app + web account deletion

---

## 2. Play Console Declarations & Data Safety Worksheet
- **Ads Declaration:** No, my app does not contain ads.
- **Target Audience & Under-18 Strategy:** University campus audience may include 16–17 year-old freshmen; avoid falsely declaring 18+ only; behavioral profiling & ad SDKs disabled; verifiable parental consent workflow prepared pending legal counsel review.
- **Public Privacy Policy URL (HTML, no login):** `https://[PRODUCTION_DOMAIN]/privacy-policy`
- **External Account Deletion URL (HTML, no login):** `https://[PRODUCTION_DOMAIN]/account-deletion`
- **Data Safety Worksheet Summary:**
  - *Personal info (Name, Email, Phone):* Collected (optional until checkout/account); App functionality & account management; Encrypted in transit (TLS 1.2+) and at rest; User can request deletion in-app & via web.
  - *Financial info (Purchase history, Gateway payment reference):* Collected via RBI-authorized gateway SDK; App functionality & statutory accounting; Raw card/UPI PIN NOT collected by app.
  - *Location:* **Approximate/Precise GPS NOT collected** (manual hostel selection only).
  - *App activity / Device IDs:* Push token (`FCM`) collected only for transactional order alerts if notifications allowed; **no advertising IDs or cross-app tracking**.

---

## 3. Android Release & 16 KB Alignment Verification Instructions
1. Verify Expo config & native dependencies:
   ```bash
   pnpm --filter @nightbite/mobile doctor
   ```
2. Build signed Android App Bundle (`.aab`) via EAS or Gradle (with Play App Signing enabled and upload key stored in managed secrets):
   ```bash
   eas build --platform android --profile production
   ```
3. Inspect `.aab` native `.so` libraries for 16 KB page alignment (`readelf -l <lib>.so | grep LOAD` showing `0x4000` alignment or Android Studio APK Analyzer check).
4. Audit final merged `AndroidManifest.xml` to confirm only `INTERNET`, `ACCESS_NETWORK_STATE`, and `POST_NOTIFICATIONS` appear.
5. Publish to **Internal Testing** → verify Pre-Launch Report & Android Vitals → complete **Closed Testing** (if required by developer account type/date) → request explicit stakeholder approval before Production rollout.
