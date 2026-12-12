import { HeartPulse, type LucideIcon } from 'lucide-react'
export type Product = {
  slug: string; name: string; category: string; description: string; long?: string
  icon: LucideIcon; screenshot?: string; features: string[]; platforms: string[]
  appStore?: string; playStore?: string; status: 'live' | 'coming-soon'
}
// Add new products here — pages and cards update automatically.
export const products: Product[] = [
  {
    slug: 'welvora', name: 'Welvora', category: 'Mobile App', status: 'live', icon: HeartPulse,
    description: 'A private personal health and wellness organizer — health records, reminders, habits and a mood journal, stored only on your device.',
    long: 'Welvora keeps your health information organized in one calm, private place: prescriptions, lab reports, visits, vaccinations and notes; appointments and prescription reminders; daily habits; and a wellness journal with mood check-ins. No account, no ads — your entries live in an encrypted database on your device, never on MS Labs servers.',
    features: ['Health vault — prescriptions, lab reports, visits, insurance & vaccination notes', 'Key health information — blood group, allergies & emergency contacts', 'Reminders for appointments, prescriptions & check-ups', 'Habit tracking with weekly progress', 'Wellness journal with daily mood check-ins', 'Private by design — no account, no ads, encrypted on-device storage'],
    platforms: ['Android'],
    // playStore: 'https://play.google.com/store/apps/details?id=com.welvora', appStore: 'https://apps.apple.com/...', screenshot: '/screens/welvora.png',
  },
]
