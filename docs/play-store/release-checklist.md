# NIGHTBITE — Google Play Release & Readiness Checklist

**Provisional Application ID:** `com.nightbite.app`  
**Verification Date:** 2026-12-11  
**Policy References:**  
- Google Play Developer Program Policies: https://play.google.com/about/developer-content-policy/  
- Target API Level Requirements: https://support.google.com/googleplay/android-developer/answer/11926878  
- Account Deletion Requirement: https://support.google.com/googleplay/android-developer/answer/13327111

---

## 1. Technical SDK & Binary Requirements (2026)

- [x] **Target API Level 36 (Android 16):** Configured via `expo-build-properties` (`compileSdkVersion: 36`, `targetSdkVersion: 36`, `buildToolsVersion: "36.0.0"`), satisfying the August 31, 2026 Play Store requirement for new apps.
- [x] **Minimum SDK Level 24 (Android 7.0):** Broad compatibility across Indian campus student devices.
- [x] **64-bit Architectures (`arm64-v8a`, `x86_64`) & 16 KB Memory-Page Alignment:** Built on Expo SDK 54+ / React Native 0.81+ (NDK r27+ 16 KB ELF alignment). Verified via `readelf` / APK Analyzer step in release instructions.
- [x] **Edge-to-Edge & Predictive Back (Android 16):** `react-native-safe-area-context` applied across all 25 screens; hardware back handled cleanly via Expo Router.
- [ ] **Signed Release App Bundle (`.aab`):** Configured in `eas.json` / Gradle release config; actual Play App Signing upload key & `.aab` generation blocked until Play Console account + keystore provisioning.

---

## 2. Permissions & Privacy Alignment

- [x] **Minimal Permissions Only:** Manifest requests only `INTERNET`, `ACCESS_NETWORK_STATE`, and runtime-optional `POST_NOTIFICATIONS` (Android 13+).
- [x] **Blocked Permissions Explicitly Excluded:** No `READ_CONTACTS`, `READ_CALL_LOG`, `READ_SMS`, `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `READ_EXTERNAL_STORAGE`/`MANAGE_EXTERNAL_STORAGE`, `QUERY_ALL_PACKAGES`, or Accessibility/Device Admin permissions. Uses Android System Photo Picker (`expo-image-picker` / Android Photo Picker API) for optional support attachments.
- [x] **In-App & External Account Deletion:** In-app deletion screen (`apps/mobile/app/account/delete.tsx`) AND public unauthenticated web deletion URL (`https://[DOMAIN]/account-deletion` in `apps/web/src/app/account-deletion/page.tsx`).
- [x] **Public HTML Privacy Policy URL:** Served at `/privacy-policy` without login or geo-blocking (never a PDF).
- [x] **Physical Goods Billing Compliance:** All orders are physical snacks/food delivered on campus; uses RBI-authorized payment gateways (Razorpay/Cashfree) rather than Google Play Billing, per Google Play Payments policy.

---

## 3. Store Listing, Governance & Testing Gates (Pre-Submission Blockers)

| Item | Status | Blocker / Notes |
|---|---|---|
| Package ID `com.nightbite.app` ownership verification | `PENDING` | Verify availability in Play Console before creating app |
| Organization Developer Verification & DUNS | `PENDING` | Required for organization Play Console account; if personal account created after Nov 2023, 14-day closed testing with opted-in testers is mandatory (never fabricate testers) |
| Store Icon (`512×512` PNG) & Feature Graphic (`1024×500` PNG) | `DESIGN_READY` | SVG master assets + export pipeline provided in `assets/brand/` & `docs/play-store/` |
| Genuine Device Screenshots | `BLOCKED_ENV` | Must be captured from running Android build after staging setup (no fabricated mockups) |
| Data Safety Worksheet | `DRAFTED` | Drafted in `docs/play-store/data-safety-worksheet.md` matching real SDKs (`expo-secure-store`, FCM, payment SDK) |
| Content Rating, Target Audience (Under-18 evaluation), Ads Declaration (`No Ads`) | `DRAFTED` | Requires legal confirmation on <18 campus user policy |
| Reviewer Test Account & App Access Instructions | `DRAFTED` | Sandbox demo account instructions documented; credentials provisioned in staging only |
| Pre-Launch Report & Android Vitals Review | `BLOCKED_ENV` | Run on Internal Testing track prior to Production promotion |
