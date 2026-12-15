/** Site-wide facts. Anything marked TODO must be confirmed by Rosie (see CONTENT-TODO.md). */
export const site = {
  name: 'Rosie Hosts',
  hashtag: '#RosieHosts',
  person: 'Rose Gallo',
  handle: '@rosiehostsbyrosegallo',
  // {{TODO: confirm the exact profile URLs}}
  instagram: 'https://www.instagram.com/rosiehostsbyrosegallo',
  facebook: 'https://www.facebook.com/rosiehostsbyrosegallo',
  messenger: 'https://m.me/rosiehostsbyrosegallo',
  bookingYear: '2027',
  areas: ['Metro Manila', 'Cavite', 'Tagaytay', 'Laguna', 'Batangas'],
  // {{TODO: confirm email and mobile number}}
  email: '{{TODO: email}}',
  phone: '{{TODO: mobile number}}',
  nav: [
    { href: '/events', label: 'Events' },
    { href: '/packages', label: 'Packages' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/about', label: 'About' },
    { href: '/reviews', label: 'Reviews' },
    { href: '/faq', label: 'FAQ' },
  ],
  // {{TODO: confirm every number in the trust strip}}
  stats: [
    { value: '{{TODO}}', label: 'Events hosted' },
    { value: '{{TODO}}', label: 'Years on the mic' },
    { value: '{{TODO}}', label: 'Average rating' },
    { value: '{{TODO}}', label: 'Venues and counting' },
  ],
} as const;
