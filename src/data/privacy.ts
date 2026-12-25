import { site } from '../config/siteConfig'

// ---------------------------------------------------------------------------
// MS Labs multi-app privacy system
// ---------------------------------------------------------------------------
// One central policy (/privacy/) plus one disclosure page per app
// (/privacy/<slug>/). Everything app-specific lives in `privacyApps` below.
//
// TO ADD A FUTURE APP:
//   1. Copy the Welvora entry, fill every field from that app's actual code:
//      package id, what it collects, what stays on the device, what is sent
//      to servers, every third-party SDK, advertising/analytics, sharing,
//      retention and the exact steps a user follows to delete their data.
//   2. The route, page, central-policy listing, footer link, SEO metadata,
//      breadcrumb structured data and sitemap entry are generated from the
//      registry automatically. No new page component is needed.
//   3. Never claim a practice the code does not implement (encryption,
//      accounts, cloud sync, consent toggles…). If it cannot be verified in
//      the app, put it in docs/privacy-verification-checklist.md instead of
//      the public policy, and get the policy legally reviewed before launch.
//
// Welvora facts below were verified against ~/Documents/Welvora
// (package.json, AndroidManifest, src/storage/*, src/services/firebaseIntegration.ts,
// src/types/*, App.tsx) on 2026-12-12. See the verification checklist for the
// items that still need human confirmation or code fixes before publication.
// ---------------------------------------------------------------------------

export const privacyLastUpdated = '2026-12-12'
export const privacyLastUpdatedLabel = '12 December 2026'

export type DocBlock =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { note: string }
  | { table: { headers: string[]; rows: string[][] } }

export type DocSection = { id: string; heading: string; blocks: DocBlock[] }

export type AppSdk = { name: string; provider: string; purpose: string; data: string }

export type AppPrivacy = {
  slug: string
  name: string
  packageId: string
  platforms: string[]
  purpose: DocBlock[]
  facts: [label: string, value: string][]
  collected: DocBlock[]
  storedLocally: DocBlock[]
  transmitted: DocBlock[]
  sdks: AppSdk[]
  advertising: DocBlock[]
  analytics: DocBlock[]
  sharing: DocBlock[]
  retention: DocBlock[]
  deletion: DocBlock[]
  children: DocBlock[]
}

const email = site.email

export const companyPrivacySections: DocSection[] = [
  {
    id: 'introduction',
    heading: '1. Introduction',
    blocks: [
      { p: 'MS Labs (“MS Labs”, “we”, “our”) builds software products and digital solutions, including this website and mobile applications published under the MS Labs name. This Privacy Policy explains, in one place, how MS Labs handles personal information across the company — and where to find the detailed disclosure for each individual app.' },
      { p: 'We believe a privacy policy should describe what actually happens, not what sounds reassuring. Where a practice is specific to one app, the app’s own disclosure page says so, and that page is the more specific document for that app.' },
    ],
  },
  {
    id: 'scope',
    heading: '2. Scope of this Privacy Policy',
    blocks: [
      { p: 'This policy covers:' },
      { ul: [
        'this website, mslabs.online, including the contact page;',
        'enquiries sent to us by email, phone or WhatsApp; and',
        'the general privacy practices that apply to mobile apps published by MS Labs.',
      ] },
      { p: 'Each MS Labs app also has its own privacy disclosure linked below. The app disclosure describes that app’s specific data practices — what it collects, what stays on your device, what (if anything) is sent to servers, which third-party services it uses, and how to delete your data. If this company policy and an app disclosure ever differ on an app-specific practice, the app disclosure describes that app more accurately.' },
      { p: 'This policy does not apply to third-party websites, stores or services linked from our website or apps (for example WhatsApp, Google Play or the App Store). Those are governed by their own privacy policies.' },
    ],
  },
  {
    id: 'information-we-collect',
    heading: '3. Information We Collect',
    blocks: [
      { p: 'We only collect personal information that a feature actually needs. It falls into three groups:' },
      { ul: [
        '**Information you give us** — for example your name, contact details and message contents when you contact us about a project or an app.',
        '**Technical information** — basic data needed to deliver the website or an app securely, such as IP address, browser or device type and operating system version, processed by our hosting and service providers.',
        '**Information handled inside an app** — data you enter into an MS Labs app. For privacy-first apps such as Welvora this never leaves your device except for the limited analytics and notification services described in the app disclosure.',
      ] },
    ],
  },
  {
    id: 'information-you-provide',
    heading: '4. Information Provided by Users',
    blocks: [
      { p: `This website has no user accounts and does not store contact-form submissions on a server. When you use the contact form here, your message opens in WhatsApp and is sent under WhatsApp's own terms and privacy policy. If you email us at [${email}](mailto:${email}), call us, or message us on WhatsApp, we receive the details you choose to share — typically your name, contact details and the content of your enquiry — and use them to respond to you and to provide the service or project you asked about.` },
      { p: 'In our mobile apps, information you provide (such as health records in Welvora) is handled as described in that app’s disclosure. Generally, app content you create is stored on your own device unless the app disclosure clearly states otherwise.' },
    ],
  },
  {
    id: 'device-and-technical',
    heading: '5. Device and Technical Information',
    blocks: [
      { p: 'When you visit this website, our hosting provider processes technical information needed to serve the site, such as IP address, browser type, device type and pages visited. The website itself does not run advertising or analytics trackers.' },
      { p: 'Our apps may process limited device and app information through the third-party services listed in each app’s disclosure — for example, Google Analytics for Firebase on Android receives screen names and basic device/app details for Welvora. Each app disclosure states exactly what its services receive. We do not collect precise location or access your contacts, camera, photos or microphone unless an app feature you choose to use requires it and your operating system grants permission — and the app disclosure will say so.' },
    ],
  },
  {
    id: 'how-we-use',
    heading: '6. How We Use Information',
    blocks: [
      { p: 'We use information to:' },
      { ul: [
        'operate, secure and improve this website and our apps;',
        'respond to enquiries and provide services and support you request;',
        'deliver features you enable, such as local reminder notifications;',
        'understand, in aggregate, how our apps are used so we can fix problems and improve them;',
        'comply with legal obligations and protect against misuse.',
      ] },
      { p: 'We do not sell personal information. We do not use information entered into an app (such as journal entries or health records) for advertising.' },
    ],
  },
  {
    id: 'storage-and-security',
    heading: '7. Data Storage and Security',
    blocks: [
      { p: 'Information is stored where the relevant feature stores it: enquiries you send us are kept in our email and messaging systems, and app data is handled as described in each app’s disclosure (for Welvora, in an encrypted database on your device).' },
      { p: 'We apply technical and organisational safeguards appropriate to the data involved, including access controls, encrypted connections for data in transit, and — in apps designed for sensitive personal data — encryption of data at rest on the device. No method of storage or transmission is completely secure, and we do not promise absolute security. Protecting your device (screen lock, operating-system updates, app permissions) is an important part of keeping app data safe.' },
    ],
  },
  {
    id: 'retention-and-deletion',
    heading: '8. Data Retention and Deletion',
    blocks: [
      { p: 'We keep personal information only for as long as needed for the purpose it was collected or as required by law. Enquiry correspondence is retained while we work with you and for a reasonable period afterwards for support and record-keeping.' },
      { p: 'Data stored only on your device is deleted when you delete it in the app, clear the app’s storage, or uninstall the app — the exact steps are given in each app’s disclosure. Analytics data held by our analytics providers is retained according to those providers’ settings and policies.' },
    ],
  },
  {
    id: 'third-party-services',
    heading: '9. Third-Party Services and SDKs',
    blocks: [
      { p: 'We use a small number of third-party services to run this website and our apps. Each app disclosure lists the specific services and SDKs that app uses (for example, Google Firebase services in Welvora) and what information they receive. These providers process data under their own privacy policies and terms.' },
      { p: 'Links from this website to external services (such as WhatsApp or app stores) lead to services operated by third parties, who are responsible for their own handling of your information.' },
    ],
  },
  {
    id: 'advertising-and-analytics',
    heading: '10. Advertising and Analytics',
    blocks: [
      { p: 'This website does not use advertising or behavioural tracking. Our apps likewise do not sell data for advertising; where an app uses analytics, its disclosure describes what is measured (for example, which screens are viewed) and confirms what is not sent.' },
      { p: 'We may use aggregate, anonymised usage statistics to understand whether features work and where the app can be improved. Analytics providers such as Google receive the limited technical data described in the app disclosure. You can limit analytics collection in the ways described there and in your device or platform settings.' },
      { p: 'If advertising is ever introduced in an MS Labs app, that app’s disclosure will be updated before the advertising version is released, naming the ad service, the identifiers it receives and the consent or opt-out choices available.' },
    ],
  },
  {
    id: 'sharing',
    heading: '11. Information Sharing',
    blocks: [
      { p: 'We do not sell or rent personal information. We share information only:' },
      { ul: [
        'with service providers who process data on our behalf (such as hosting, email, messaging and analytics providers) and only what they need to provide their service;',
        'with third-party services you choose to communicate through, such as WhatsApp when you send us a message there;',
        'where required by law, or to protect our rights, safety or property or that of our users; and',
        'with our advisors and service providers under confidentiality obligations, where necessary.',
      ] },
      { p: 'Content you create inside an app (for example journal entries or health records in Welvora) is not shared with third parties by us. The exceptions are the limited technical data sent to the services listed in the app disclosure.' },
    ],
  },
  {
    id: 'children',
    heading: "12. Children's Privacy",
    blocks: [
      { p: 'This website is intended for a general adult audience and is not directed at children. Our apps are also not directed at children under 13 (or the minimum age required in your jurisdiction, if higher), unless an app disclosure states a different, age-appropriate audience. We do not knowingly collect personal information from children in a way that requires parental consent. If you believe a child has provided us personal information, contact us and we will delete it.' },
      { p: 'If an app is ever offered to families or younger audiences, its disclosure will address the applicable requirements (such as Google Play’s Families policy) before launch.' },
    ],
  },
  {
    id: 'transfers',
    heading: '13. International Data Transfers',
    blocks: [
      { p: 'MS Labs operates internationally, and service providers such as Google and WhatsApp/Meta may process information on servers located in other countries, which may have different data-protection laws than your own. Where required, we rely on appropriate safeguards provided by those processors, and we only use providers whose services are needed for the feature you are using.' },
    ],
  },
  {
    id: 'rights',
    heading: '14. Your Privacy Rights',
    blocks: [
      { p: 'Depending on where you live (for example under the GDPR/UK GDPR or California law), you may have rights to access, correct, delete, restrict or port your personal information, to object to certain processing, and to withdraw consent where processing is based on consent. You also have the right to complain to your local data-protection authority.' },
      { p: `For data stored only on your device, you can usually exercise these rights directly in the app or by deleting the app (see the app disclosure). For information we hold centrally, contact us at [${email}](mailto:${email}) and we will respond within a reasonable time.` },
    ],
  },
  {
    id: 'changes',
    heading: '15. Changes to This Policy',
    blocks: [
      { p: 'We may update this policy from time to time, for example when a new app launches or a practice changes. The “Last updated” date at the top of this page will change accordingly, and app disclosures carry their own dates. Material changes to an app’s practices will be reflected in that app’s disclosure before or when they take effect. Continuing to use the website or an app after an update means you accept the updated policy.' },
    ],
  },
  {
    id: 'contact',
    heading: '16. Contact Information',
    blocks: [
      { p: `Questions about this policy or your information? Contact MS Labs at [${email}](mailto:${email}). Please mention which app or part of the website your question concerns so we can point you to the right disclosure.` },
    ],
  },
]

export const privacyApps: AppPrivacy[] = [
  {
    slug: 'welvora',
    name: 'Welvora',
    packageId: 'com.welvora (Android)',
    platforms: ['Android'],
    purpose: [
      { p: 'Welvora is a personal health and wellness organizer by MS Labs. It helps you keep, in one private place on your device:' },
      { ul: [
        'personal health records and notes (prescriptions, lab reports, visits, insurance, vaccinations and more);',
        'key health information such as blood group, allergies and emergency contacts;',
        'reminders for appointments, prescriptions and check-ups;',
        'habit tracking and streaks;',
        'a wellness journal with daily mood check-ins.',
      ] },
      { p: 'This disclosure supplements the [MS Labs Privacy Policy](/privacy/) with the practices specific to Welvora. It describes the Android app (package `com.welvora`). If an iOS version of Welvora is released, this page will be updated to cover it.' },
    ],
    facts: [
      ['Application', 'Welvora — personal health & wellness organizer'],
      ['Publisher', 'MS Labs'],
      ['Package identifier', 'com.welvora (Android)'],
      ['Account required', 'No — Welvora has no sign-up or sign-in'],
      ['Your health & journal data', 'Stored on your device only — not uploaded to MS Labs servers'],
      ['Advertising', 'Non-personalized ads only — no advertising identifiers used for tracking'],
      ['Analytics', 'Google Analytics for Firebase (Android), screen-usage only'],
    ],
    collected: [
      { p: 'Welvora does not ask you to register, and there is no account. The information below is information you choose to enter into the app. With the exceptions listed under “Sent to servers”, it is not transmitted to MS Labs or to any third party.' },
      { ul: [
        '**Health records** — titles, categories (such as prescriptions, lab reports, visits, insurance and vaccination notes), provider names, dates and notes you add.',
        '**Key health information** — you may optionally record your blood group, allergies, general health notes and an emergency contact’s name and phone number.',
        '**Journal** — mood check-ins (five levels, from “Very low” to “Great”) and the written reflections you add.',
        '**Habits** — habit names and descriptions, how often they repeat, and which days you marked complete.',
        '**Reminders** — titles, descriptions, type (appointment, prescription, check-up or custom), dates, times and repetition.',
        '**Preferences** — an optional display name (shown in a greeting) and your date- and time-format choices.',
        '**Health-related sensitivity** — because these entries can reveal information about your health, Welvora treats everything you enter as sensitive personal information and stores it as described below.',
      ] },
      { note: 'Welvora helps you stay organized. It does not provide medical advice, diagnosis or treatment, and your entries are not reviewed by medical professionals.' },
    ],
    storedLocally: [
      { p: 'Everything you enter in Welvora is stored only on your device, in a private local database — there is no Welvora cloud account, sync service or MS Labs server holding your records.' },
      { ul: [
        'The database is encrypted at rest using SQLCipher. A random encryption key is generated on your device when the app first runs and is stored using your operating system’s secure credential storage (Android Keystore / iOS Keychain) — the key itself never leaves the device.',
        'On Android, the app is configured to exclude its data from Android’s automatic backup, so your Welvora database is not uploaded to Google Drive or device backups made through that mechanism.',
        'Your choices (for example whether notifications are enabled) and app preferences are likewise kept on the device.',
      ] },
      { p: 'Keeping your device secure still matters: anyone with access to your unlocked device may be able to see what is in the app. Use a device screen lock and keep your operating system up to date.' },
    ],
    transmitted: [
      { p: 'Welvora’s own features make no requests to MS Labs servers, and your journal entries, mood check-ins, habits, health records, key health information and reminders are not sent anywhere. Two Google Firebase services on Android do receive limited technical information:' },
      { ul: [
        '**Google Analytics for Firebase (usage analytics)** — receives which top-level screens you view (such as the main tabs) and basic device and app information that Firebase collects automatically, such as device model, operating system and app version, plus a Firebase app-instance identifier. It does **not** receive your journal text, mood values, habit names, health records, reminders or any other content you enter — the app only reports screen names.',
        '**Firebase Cloud Messaging (optional update notifications)** — only if you allow notifications, the app subscribes to a single broadcast topic (“welvora_broadcast”) so MS Labs can send general Welvora update announcements to opted-in installations. Google processes your device’s push registration token and topic subscription to deliver those messages. Broadcast messages are general announcements; personal wellness information is never put into them.',
      ] },
      { p: 'Data sent to Google is transmitted over encrypted connections and processed under Google’s privacy policy. Reminder notifications themselves are scheduled locally on your device; a reminder’s title and description appear in the notification, so — depending on your device’s lock-screen settings — they may be visible to someone holding your phone. Consider this before adding sensitive detail to a reminder.' },
    ],
    sdks: [
      { name: 'Google Analytics for Firebase', provider: 'Google LLC', purpose: 'Measure which screens are used so the app can be improved (Android)', data: 'Screen names, device/app information, Firebase app-instance identifier' },
      { name: 'Firebase Cloud Messaging', provider: 'Google LLC', purpose: 'Deliver optional general update broadcasts to users who allow notifications (Android)', data: 'Push registration token, topic subscription' },
      { name: 'SQLCipher (via op-sqlite)', provider: 'On-device', purpose: 'Encrypt the local database at rest', data: 'No data is sent; encryption key stays in OS secure storage on your device' },
      { name: 'react-native-notify-kit (local notifications)', provider: 'On-device', purpose: 'Schedule reminder alerts locally', data: 'Reminder title/description shown in the on-device notification' },
      { name: 'Google Mobile Ads (AdMob)', provider: 'Google LLC', purpose: 'Serve non-personalized ads (banners and interstitials)', data: 'Device and advertising information, ad interactions' },
    ],
    advertising: [
      { p: 'Welvora now shows non-personalized ads only. Ads appear as banners and interstitials in browsing screens — never while you are viewing or editing a health record, journal entry, mood check-in, habit or reminder. No advertising identifier is used for tracking or marketing profiles, and your health records, journal entries, moods, habits and reminders are not used for advertising targeting.' },
      { p: 'We do not sell personal information and we do not share your health, journal, habit or reminder content for advertising. If personalized advertising is added in a future version, this disclosure will be updated before that version is released, naming the ad service, the identifiers it receives, the consent and opt-out choices available, and the updated deletion instructions — and the app’s store privacy declarations will be updated to match in the same release.' },
    ],
    analytics: [
      { p: 'On Android, Welvora uses Google Analytics for Firebase to record screen views (which top-level screen you opened) and basic device/app information, so MS Labs can understand which features are used and fix problems. As noted above, the content you create — journal reflections, moods, habits, health records, key health information and reminders — is never sent to analytics.' },
      { p: 'Analytics data is processed by Google under Google’s privacy policy and retained according to the analytics retention settings configured for the project. Uninstalling Welvora stops all further collection from that installation.' },
    ],
    sharing: [
      { p: 'We do not sell personal information, and we do not share the health, journal, habit or reminder content you create with third parties. The only information shared is the limited technical data sent to Google Firebase (analytics, and push delivery if you enable notifications) plus device and ad-interaction data sent to Google Mobile Ads when ads are served, as described above, plus disclosures required by law.' },
    ],
    retention: [
      { p: 'Information you enter stays on your device until you delete it, clear the app’s storage or uninstall Welvora — there is no server-side copy held by MS Labs to expire. Analytics information held by Google is retained according to Google Analytics’ configured retention period and Google’s policies. Ad-related data held by Google is retained according to Google’s ad policies. If you turn notifications off, the app unsubscribes from the broadcast topic, although Google may retain delivery-related logs for a period under its own policies.' },
    ],
    deletion: [
      { p: 'Because Welvora has no account and stores your content only on your device, you control deletion directly:' },
      { ol: [
        '**Delete individual items in the app** — records, reminders, journal entries and habits can be deleted from their respective tabs.',
        '**Delete everything at once** — either uninstall Welvora, or on Android open Settings → Apps → Welvora → Storage & cache → Clear storage. This permanently removes the encrypted database and the encryption key stored for the app from the device.',
        '**Notifications** — turning notifications off in Android settings (or uninstalling) unsubscribes the installation from Welvora’s update broadcasts.',
        '**Analytics** — uninstalling stops collection from that installation and invalidates its app-instance identifier for future events.',
      ] },
      { p: `There is no Welvora account and no server copy of your entries to delete. If you have questions about data held by Google, you can also contact Google through its privacy controls. For anything else, email [${email}](mailto:${email}).` },
    ],
    children: [
      { p: 'Welvora is a personal organization tool intended for adults. It is not directed at children under 13 (or the minimum age of consent in your jurisdiction, if higher), and we do not knowingly collect personal information from children through the app. Parents or guardians who believe a child has used Welvora may contact us and, where any data under our control is involved, we will delete it.' },
    ],
  },
  {
    slug: 'movio',
    name: 'Movio',
    packageId: 'com.movio',
    platforms: ['Android', 'iOS'],
    purpose: [
      { p: 'Movio is a local video player and organizer by MS Labs. It helps you watch and manage the videos already on your device:' },
      { ul: [
        'browse and play videos from your device media store and folders you choose;',
        'organize videos into custom folders and mark favorites;',
        'resume playback where you left off;',
        'set daily watch reminders and receive new-video alerts;',
        'subscribe to Movio Premium for ad-free playback and advanced customization.',
      ] },
      { p: 'Movio works entirely offline for playback and library browsing. This disclosure supplements the [MS Labs Privacy Policy](/privacy/) with the practices specific to Movio. It describes the Android app (package `com.movio`). If an iOS version of Movio is released, this page will be updated to cover it.' },
    ],
    facts: [
      ['Application', 'Movio — local video player & organizer'],
      ['Publisher', 'MS Labs'],
      ['Package identifier', 'com.movio (Android)'],
      ['Account required', 'No — Movio has no sign-up or sign-in'],
      ['Your video library', 'Read from your device locally — video filenames, paths, URIs, thumbnails and media metadata are never transmitted'],
      ['Advertising', 'Non-personalized ads only (free tier; never during playback, never for Premium users)'],
      ['Analytics & crash reporting', 'Google Firebase — only with your consent, on by default, no media content sent'],
    ],
    collected: [
      { p: 'Movio does not ask you to register, and there is no account. With the exceptions listed under “Sent to servers”, everything below stays on your device and is not transmitted to MS Labs or to any third party.' },
      { ul: [
        '**Video library** — folder names, video titles, durations, file sizes, dimensions and dates, read locally from your device’s media store so you can browse and play your own videos. These details are never uploaded.',
        '**Favorites** — the videos you mark as favorites, stored locally so they appear in the Favorites tab.',
        '**Playback resume positions** — where you stopped watching each video, stored locally so you can resume later.',
        '**Preferences** — folder view mode, sort order, subtitle delay and subtitle style, stored locally.',
        '**Notification settings** — whether daily reminders and new-video alerts are enabled and their scheduled time, stored locally.',
        '**Premium status** — whether you have an active subscription and when it expires, stored locally so premium features stay unlocked.',
      ] },
      { note: 'Movio is a media player, not a health or social app. It does not collect your name, email, contacts, precise location, messages, or any content from other apps. It does not access your camera or microphone.' },
    ],
    storedLocally: [
      { p: 'Everything Movio knows about your library is kept only on your device, in local storage (React Native AsyncStorage) and the device media store — there is no Movio cloud account, sync service or MS Labs server holding your video list or playback history.' },
      { ul: [
        'Favorites, folder access, sort/view preferences, playback resume positions, privacy settings, notification settings and cached premium status are all written to local device storage only.',
        'Android: the app does not participate in automatic backups, so your Movio library data is not uploaded to Google Drive or device backups through that mechanism.',
      ] },
      { p: 'Keeping your device secure still matters: anyone with access to your unlocked device may be able to see your video library and favorites in the app. Use a device screen lock and keep your operating system up to date.' },
    ],
    transmitted: [
      { p: 'Movio’s own features make no requests to MS Labs servers, and your video list, favorites, resume positions and playback history are not sent anywhere. The following services receive limited information only:' },
      { ul: [
        '**Google Analytics for Firebase** — only if you keep “Privacy-safe analytics” enabled (on by default, toggled in Settings). Receives anonymous app events such as app open, video play/pause/seek, picture-in-picture entry and premium screen views. It never receives filenames, file paths, URIs, titles, thumbnails or any other media content.',
        '**Firebase Crashlytics** — only if you keep crash reporting enabled (on by default, toggled in Settings). Receives crash reports and logged errors tagged with context such as “playback” or “subtitle settings”. It never receives your video files, filenames or personal media details.',
        '**Firebase Remote Config** — receives feature-flag values (for example whether ads or premium promos are enabled) and basic device/app information Firebase collects automatically. No personal or media data is sent.',
        '**Firebase Cloud Messaging / notifee** — only if you grant notification permission. Receives your device’s push registration token so Movio can send you daily watch reminders and new-video alerts. These are local or broadcast notifications; your video library is never put into them.',
        '**Google Play Billing** — only if you subscribe to Movio Premium. Receives your subscription purchase details and product IDs to validate and restore your premium status, processed under Google Play’s own terms.',
        '**Google Mobile Ads (AdMob)** — only in the free tier when ads are enabled. Receives device and advertising information needed to serve non-personalized ads (requestNonPersonalizedAdsOnly is set), such as device model and ad interactions. Ads are never shown during active video playback and never shown to Premium users.',
      ] },
      { p: 'Data sent to Google is transmitted over encrypted connections and processed under Google’s privacy policy.' },
    ],
    sdks: [
      { name: 'Google Analytics for Firebase', provider: 'Google LLC', purpose: 'Anonymous usage events so MS Labs can understand which features are used and fix problems', data: 'App events (e.g. app_open, video_play), device/app information, Firebase app-instance identifier' },
      { name: 'Firebase Crashlytics', provider: 'Google LLC', purpose: 'Crash and error reports to improve playback stability', data: 'Crash reports, context tags, device/app information' },
      { name: 'Firebase Remote Config', provider: 'Google LLC', purpose: 'Remote feature flags (ads, premium promos, subtitle delay)', data: 'Device/app information, Firebase app-instance identifier' },
      { name: 'Firebase Cloud Messaging', provider: 'Google LLC', purpose: 'Deliver daily reminders and new-video alerts to users who allow notifications', data: 'Push registration token, topic subscription' },
      { name: 'Google Mobile Ads (AdMob)', provider: 'Google LLC', purpose: 'Serve non-personalized ads in the free tier', data: 'Device and advertising information, ad interactions' },
      { name: 'Google Play Billing', provider: 'Google LLC', purpose: 'Process and restore Movio Premium subscriptions', data: 'Subscription purchase details and product IDs' },
      { name: '@notifee/react-native', provider: 'Notifee', purpose: 'Schedule and display local notifications (reminders and new-video alerts)', data: 'Notification title/body shown on your device; push token via FCM' },
      { name: '@react-native-async-storage/async-storage', provider: 'On-device', purpose: 'Persist preferences, favorites, resume positions and settings locally', data: 'No data is sent; stays on your device' },
    ],
    advertising: [
      { p: 'The free tier of Movio shows non-personalized ads only: `requestNonPersonalizedAdsOnly` is enabled, so ads are not personalized to you and no advertising identifier is used for tracking or marketing profiles. Ads appear as banners inside library browsing screens only — never during active video playback and never for Premium users. Rewarded and interstitial ads may also be offered in the free tier under the same non-personalized settings.' },
      { p: 'We do not sell personal information and we do not share your video library, favorites or playback history for advertising. If personalized advertising is added in a future version, this disclosure will be updated before that version is released, naming the ad service, the identifiers it receives, the consent and opt-out choices available, and the updated deletion instructions.' },
    ],
    analytics: [
      { p: 'On Android and iOS, Movio can use Google Analytics for Firebase to record anonymous app events (such as app open, video play/pause/seek and premium screen views) so MS Labs can understand which features are used and fix problems. Analytics is gated behind the “Privacy-safe analytics” toggle in Settings and is on by default; turning it off stops all further analytics collection from that installation.' },
      { p: 'Your video filenames, paths, URIs, titles, thumbnails, resume positions and favorites are never sent to analytics. Analytics data is processed by Google under Google’s privacy policy and retained according to the analytics retention settings configured for the project.' },
    ],
    sharing: [
      { p: 'We do not sell personal information, and we do not share your video library, favorites, resume positions or playback history with third parties. The only information shared is the limited technical data sent to the Google Firebase and AdMob services described above (when you have consented to analytics or crash reporting, allowed notifications, viewed ads in the free tier, or subscribed to Premium), plus disclosures required by law.' },
    ],
    retention: [
      { p: 'Information you create in Movio stays on your device until you delete it, clear the app’s storage, or uninstall Movio — there is no server-side copy held by MS Labs to expire. Analytics and crash information held by Google is retained according to Google’s configured retention periods and policies. If you disable notifications, the app stops scheduling reminders and alerts, although Google may retain delivery-related logs for a period under its own policies.' },
    ],
    deletion: [
      { p: 'Because Movio has no account and stores your library data only on your device, you control deletion directly:' },
      { ol: [
        '**Remove individual items in the app** — unfavorite videos or remove folders from your library.',
        '**Delete everything at once** — uninstall Movio, or on Android open Settings → Apps → Movio → Storage → Clear storage. This permanently removes the local database, preferences and preferences keyed to your device.',
        '**Analytics & crash reporting** — turn off “Privacy-safe analytics” and “Crash reporting” in Settings, or uninstall the app to stop collection and invalidate the app-instance identifier.',
        '**Notifications** — turn off notifications in device settings (or uninstall) to stop reminders and alerts and unsubscribe from broadcast topics.',
        '**Premium** — cancel your subscription in Google Play; premium status is removed locally when it expires or the app is uninstalled.',
      ] },
      { p: `There is no Movio account and no server copy of your library data to delete. If you have questions about data held by Google, you can also contact Google through its privacy controls. For anything else, email [${email}](mailto:${email}).` },
    ],
    children: [
      { p: 'Movio is a general-audience media player intended for adults. It is not directed at children under 13 (or the minimum age required in your jurisdiction, if higher), and we do not knowingly collect personal information from children through the app. Parents or guardians who believe a child has used Movio may contact us and, where any data under our control is involved, we will delete it.' },
    ],
  },
]

export const privacyAppBySlug = (slug: string) => privacyApps.find(a => a.slug === slug)
export const privacyPath = (slug: string) => `/privacy/${slug}/`
