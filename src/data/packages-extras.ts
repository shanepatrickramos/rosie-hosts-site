/**
 * Everything on /packages that isn't a tier card: the comparison matrix, add-ons,
 * the "which one?" helper and booking terms. Tier facts (name, hours, price, inclusions)
 * live in src/content/packages/*.md. Anything in {{TODO: ...}} must be confirmed by Rosie.
 */

export type PackageId = 'essentials' | 'signature' | 'vip';

/** true = included, false = not included, string = included, with a note. */
export type Cell = boolean | string;

export interface CompareRow {
  feature: string;
  /** short helper line under the feature name */
  note?: string;
  values: Record<PackageId, Cell>;
}

/** Comparison matrix. Hours come from the package content, so they are not repeated here. */
export const compareRows: CompareRow[] = [
  {
    feature: 'Pre-event call',
    note: 'You and I plan your program around your crowd and must-haves.',
    values: { essentials: true, signature: true, vip: 'Plus check-ins as needed' },
  },
  {
    feature: 'Program script',
    values: { essentials: 'Written for your crowd', signature: 'Written for your crowd', vip: 'Fully custom' },
  },
  {
    feature: 'Coordination with your planner or coordinator',
    values: { essentials: true, signature: true, vip: true },
  },
  {
    feature: 'English, Filipino or Taglish hosting',
    values: { essentials: true, signature: true, vip: true },
  },
  {
    feature: 'Games with prize cues',
    values: { essentials: false, signature: 'Picked for your guests', vip: 'Custom-made' },
  },
  {
    feature: 'Entourage and VIP introductions',
    values: { essentials: false, signature: true, vip: true },
  },
  {
    feature: 'Supplier sync',
    note: 'Lights, sounds and catering cues.',
    values: { essentials: false, signature: true, vip: true },
  },
  {
    feature: 'Rehearsal attendance',
    values: { essentials: 'Add-on', signature: 'Add-on', vip: true },
  },
  {
    feature: 'Priority hold on your date',
    values: { essentials: false, signature: false, vip: true },
  },
];

export interface AddOn {
  id: string;
  title: string;
  text: string;
  price: string;
  icon: 'clock' | 'map' | 'mic' | 'dice';
}

export const addOns: AddOn[] = [
  {
    id: 'extra-hour',
    title: 'Extra hour',
    text: 'Party too good to end? I stay on the mic. I always check with you or your coordinator first.',
    price: '₱{{TODO: overtime rate}} / hour',
    icon: 'clock',
  },
  {
    id: 'out-of-town',
    title: 'Out-of-town fee',
    text: 'Tagaytay, Batangas, a beach in Palawan: I go where the party is. Transport and stay go in your quote.',
    price: '₱{{TODO: out-of-town fee}}',
    icon: 'map',
  },
  {
    id: 'rehearsal',
    title: 'Rehearsal attendance',
    text: 'I walk the entourage through every cue the day before, so nobody freezes at the aisle. Already in VIP.',
    price: '₱{{TODO: rehearsal fee}}',
    icon: 'mic',
  },
  {
    id: 'custom-games',
    title: 'Custom games',
    text: 'Games built around your story, your barkada and your inside jokes. Already in VIP.',
    price: '₱{{TODO: custom games fee}}',
    icon: 'dice',
  },
];

export interface Pointer {
  pkg: PackageId;
  ifYou: string;
  pick: string;
  why: string;
}

/** "Not sure which one?" helper. */
export const pointers: Pointer[] = [
  {
    pkg: 'essentials',
    ifYou: 'An intimate party, a short program',
    pick: 'Essentials',
    why: 'Small birthdays, launches and dinners. You need a warm voice, a tight flow and zero dead air.',
  },
  {
    pkg: 'signature',
    ifYou: 'The full program, games and all',
    pick: 'Signature',
    why: 'Weddings, debuts and big birthdays. Entourage intros, games your Titas will actually join, every cue on time.',
  },
  {
    pkg: 'vip',
    ifYou: 'Rehearsal plus custom everything',
    pick: 'VIP',
    why: 'You want me at rehearsal, a script and games made from scratch, and your date held first.',
  },
];

export interface Term {
  title: string;
  text: string;
}

/** Booking terms, in Rosie's voice. The contract is the final word. */
export const terms: Term[] = [
  {
    title: 'Deposit',
    text: 'A {{TODO: deposit amount or percentage}} deposit locks your date. Until it is in, your date stays open to other inquiries. The balance is due {{TODO: balance due date}}.',
  },
  {
    title: 'Rescheduling',
    text: 'Life happens, I get it. Tell me as early as you can and I will do my best to move with you: {{TODO: reschedule policy, e.g. one free move within 12 months, subject to availability}}.',
  },
  {
    title: 'Cancellation',
    text: 'If you need to cancel, {{TODO: cancellation and refund policy}}. It is all written into your contract, so you know exactly where you stand.',
  },
  {
    title: 'Travel',
    text: 'Within Metro Manila, no travel fee. For Cavite, Tagaytay, Laguna and Batangas, I add {{TODO: nearby provinces travel fee}}. Farther out, transport and accommodation go in your quote: {{TODO: out-of-town policy}}.',
  },
];
