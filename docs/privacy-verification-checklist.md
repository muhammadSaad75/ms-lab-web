# Privacy verification checklist

The public policies (`/privacy/` and `/privacy/<app>/`) describe only practices
verified in code. Everything below could not be fully verified, or is known to
mismatch the app today, and needs a human decision or code fix **before** the
policies are relied on for a store submission. Do not publish updated claims
until the matching item is resolved — update `src/data/privacy.ts` in the same
change as any app behaviour change.

## Blocking (fix or get legal sign-off first)

1. **Analytics consent currently does not work in Welvora (Android).**
   `App.tsx` enables Firebase Analytics on every startup; `setAnalyticsConsent()`
   in `src/services/firebaseIntegration.ts` ignores its argument and always
   enables collection; `firebase.json` sets `analytics_auto_collection_enabled: true`.
   The onboarding UI copy (`src/i18n/en.ts`) promises analytics is optional and
   changeable later, and `StartupPreferencesScreen` implements that choice — but
   that screen is never rendered, and `SettingsScreen` has no analytics/push toggle.
   Either wire the persisted toggle into Settings/startup (recommended) and keep
   the policy wording, or accept the current always-on behaviour with legal advice.
   The published policy intentionally does **not** promise an in-app analytics off-switch.

2. **Push permission is requested automatically at startup on Android.**
   `App.tsx` calls `setPushNotificationsEnabled(true)` during launch, so allowing
   the system notification permission also subscribes the device to the
   `welvora_broadcast` FCM topic. The policy states subscription only happens
   after the user allows notifications (true), but confirm this launch-time
   request is the intended UX/consent flow, ideally tied to the same preferences
   screen as item 1.

3. **Legal review required.** Have a qualified privacy lawyer review
   `/privacy/` and `/privacy/welvora/` before relying on them — especially
   health-data rules (e.g. GDPR Art. 9 special-category conditions), the stated
   minimum age, user-rights handling, and whether MS Labs needs a registered
   legal entity name/address or a DPO in its target markets.

## Verify against the release build

4. **SQLCipher in the shipped build.** The policy claims the local DB is
   SQLCipher-encrypted (key generated on-device, stored in OS secure storage,
   `src/storage/secureDatabase.ts`). Confirm the release AAB/APK was built with
   `op-sqlite.sqlcipher: true` (the app refuses to open storage otherwise) and
   test that: backup/restore to a new device does not silently include the DB
   or key, and Android `allowBackup=false` / `usesCleartextTraffic=false` hold
   in the merged release manifest.

5. **Unused dependencies / dormant schema.** `package.json` installs
   biometrics, image picker, document picker, PDF, share, blob-util and
   quick-base64, but none are imported in `src/`; the `vault_attachments` table
   exists with no attachment UI or repository flow found. The policy therefore
   makes no file-attachment, camera, photo-library, biometric or sharing claims.
   If any of these ship, update the policy first (what files, where stored,
   whether shared). Consider pruning unused deps before release.

6. **Emergency-contact / key-health-info editing & deletion paths.** The
   `key_health_information` table (blood group, allergies, notes, emergency
   contact name/phone) is stored in the same encrypted DB. Confirm every field
   is reachable and individually clearable in the shipped UI; the policy's
   deletion method (delete items in-app, or clear storage/uninstall) must stay true.

7. **No in-app "delete all data" action exists.** Welvora can delete records,
   reminders, journal entries and habits individually; full erasure is via
   Android *Clear storage* or uninstall (as the policy states). Adding an
   in-app erase-all (DB + keychain entries + files) is recommended.

## Store / platform settings

8. **Google Play Data Safety must match the policy.** Expected declarations for
   the current build: App activity (screen views) and Device/other IDs
   (Firebase app-instance ID) collected/shared with Google Analytics for
   Firebase; push token/topic for FCM; health/journal content **not** collected
   (on-device only). Confirm analytics is set to not use data for advertising
   personalisation in the Firebase console, and set/confirm the Analytics
   data-retention period — the policy deliberately does not state a number.

9. **Target audience / Families.** The policy states Welvora is not directed at
   under-13s. Confirm Play Console target-audience settings agree; a families/
   younger-audience target would require stricter disclosures and SDK rules.

10. **iOS is not covered by the current Welvora disclosure.** iOS bundle ID is
    still the React Native template, there is no `GoogleService-Info.plist`,
    all Firebase code is Android-gated, `PrivacyInfo.xcprivacy` declares no
    collected data, and `Info.plist` contains an empty
    `NSLocationWhenInUseUsageDescription` leftover. Before any iOS release:
    finalise the bundle ID, decide whether Firebase ships on iOS (if it links
    via autolinking, the privacy manifest/labels must change), remove the
    location key if location is unused, and extend `/privacy/welvora/`.

11. **Policy URL must be live.** Play requires a reachable privacy-policy URL;
    after deploy, verify `https://mslabs.online/privacy/welvora/` returns 200
    (the build prerenders it to `dist/privacy/welvora/index.html`).

## Adding ads to Welvora in the future (do ALL of this before enabling ads)

The live policy currently (accurately) states there are no ads, plus a promise
that advertising will be disclosed before an ads version ships. When ads are
actually added — expect Google AdMob / Google Mobile Ads SDK unless another
network is chosen — complete every step below in the **same release**:

1. **Update `src/data/privacy.ts` first, from the real SDK behaviour:**
   add the ad SDK row to the SDK table (name, provider, purpose, data) and
   rewrite the Advertising section: advertising identifier (Android
   Advertising ID / iOS IDFA if used), IP address, device/OS and app version,
   ad-interaction data, cookies/SDK-generated identifiers, and coarse
   (IP-derived, never precise) location if the SDK sends it; purposes
   (advertising/marketing, analytics, fraud prevention); that this data is
   *shared* with the ad provider/partners. Update the facts table and the
   “Shared/sold” Data Safety answers to match.
2. **Health-data guardrails (non-negotiable for Welvora):** never send journal
   text, moods, habits, health records, key health information or reminder
   content to the ad SDK or as analytics events, and never build health-based
   ad-targeting profiles. Check Google Play’s personalised-ads and sensitive-
   category rules for the chosen ad format before launch.
3. **Consent & platform controls:** integrate Google’s User Messaging
   Platform (UMP) for GDPR/UK/ePrivacy regions with a reject/opt-out path for
   personalised ads; on iOS request App Tracking Transparency permission
   before using IDFA and update `PrivacyInfo.xcprivacy` + the App Store
   privacy label (Tracking = yes only if IDFA is used for tracking);
   document how to reset/delete the Advertising ID in device settings and
   withdraw ad consent, in the policy deletion section.
4. **Store declarations in the same release:** Play Console “Contains ads:
   Yes”, updated Data Safety form (Device/other IDs collected **and shared**
   for Advertising purposes), and — if the target audience ever includes
   families/younger users — only Play-certified ad SDKs, no interest-based
   ads to children, per the Families policy.
5. **Re-verify:** load a test ad build, capture what the SDK actually sends
   (network inspector / SDK privacy docs), confirm no health content leaks,
   then get the updated policy legally reviewed before publishing.

## Website-side assumptions to confirm

12. Hosting/CDN log retention (GitHub Pages) matches the "technical information"
    wording in `/privacy/` sections 3/5; no website analytics or ad trackers are
    present today — re-check if any are added (`index.html`, `src/`).

13. Company details: policies use "MS Labs" and `hello@mslabs.online` only.
    Add a legal entity name/address if counsel advises it for target markets.

## Adding a future app

Copy the Welvora entry in `src/data/privacy.ts`, fill every field from that
app's code (package id, purpose, collected, stored locally, transmitted, SDKs,
advertising, analytics, sharing, retention, deletion steps, children), and the
route, listing, footer link, SEO and sitemap update automatically. Add any
unverifiable items to this checklist instead of guessing in the public text.
