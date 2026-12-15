/**
 * Copy for the generated Open Graph cards (1200x630), one per `og` key that
 * BaseLayout can emit. Headlines are written in Rosie's voice; the words in
 * `ink` render in berry-ink on the rose ground, everything else in white.
 * Use `br` to set the lines yourself; keep each line under ~22 characters.
 */
export interface OgCard {
  /** Caps label in the white pill. */
  label: string;
  /** Headline split into runs; `ink: true` runs are berry-ink, `br: true` starts a new line. */
  headline: { text: string; ink?: boolean; br?: boolean }[];
}

export const ogCards = {
  home: {
    label: 'Now booking · 2027',
    headline: [{ text: 'Got a date?' }, { text: "I've got", ink: true, br: true }, { text: 'the mic.' }],
  },
  events: {
    label: 'Events I host',
    headline: [{ text: 'Weddings to launches.' }, { text: 'I host', ink: true, br: true }, { text: 'them all.' }],
  },
  weddings: {
    label: 'Weddings',
    headline: [{ text: 'Your love story,' }, { text: 'hosted right.', ink: true, br: true }],
  },
  debuts: {
    label: 'Debuts',
    headline: [{ text: 'Eighteen roses,' }, { text: 'zero dead air.', ink: true, br: true }],
  },
  birthdays: {
    label: 'Birthdays',
    headline: [{ text: 'Bring the cake.' }, { text: "I'll bring", ink: true, br: true }, { text: 'the energy.' }],
  },
  corporate: {
    label: 'Corporate events',
    headline: [{ text: 'Town halls people' }, { text: 'actually enjoy.', ink: true, br: true }],
  },
  packages: {
    label: 'Packages',
    headline: [{ text: 'Clear packages.' }, { text: 'No surprises.', ink: true, br: true }],
  },
  gallery: {
    label: 'Gallery',
    headline: [{ text: 'Real events,' }, { text: 'real kilig.', ink: true, br: true }],
  },
  about: {
    label: 'Meet Rosie',
    headline: [{ text: "Hi, I'm Rosie." }, { text: 'Your host.', ink: true, br: true }],
  },
  reviews: {
    label: 'Reviews',
    headline: [{ text: "Don't take" }, { text: 'my word', ink: true, br: true }, { text: 'for it.' }],
  },
  faq: {
    label: 'FAQ',
    headline: [{ text: 'Questions?' }, { text: "I've got", ink: true, br: true }, { text: 'answers.' }],
  },
  book: {
    label: 'Book Rosie',
    headline: [{ text: 'Got a date?' }, { text: "Let's lock", ink: true, br: true }, { text: 'it in.' }],
  },
  privacy: {
    label: 'Privacy',
    headline: [{ text: 'Your details,' }, { text: 'kept safe', ink: true, br: true }, { text: 'with me.' }],
  },
} satisfies Record<string, OgCard>;

export type OgKey = keyof typeof ogCards;
export const ogKeys = Object.keys(ogCards) as OgKey[];
