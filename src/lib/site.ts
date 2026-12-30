// Links and texts that appear on every page.

// The contact address is not written in the code. Set PUBLIC_CONTACT_EMAIL in Netlify
// (Project configuration, Environment variables) or in a local .env file.
// Without it, the footer offers the call booking link instead.
export const EMAIL: string | undefined = import.meta.env.PUBLIC_CONTACT_EMAIL || undefined;

export const BOOKING = 'https://calendar.app.google/Gmr2TPbW92M8Fjj97';

export const NAV = [
  { text: 'Experience', url: '/experience/' },
  { text: 'Projects', url: '/projects/' },
  { text: 'Policy', url: '/policy/' },
  { text: 'Events', url: '/events/' },
  { text: 'Certificates', url: '/certificates/' },
  { text: 'Contact', url: '#contact' },
];

export const PROFILES = [
  { text: 'LinkedIn', url: 'https://www.linkedin.com/in/david-morcuende-cantador' },
  { text: 'GitHub', url: 'https://github.com/morcu' },
  { text: 'Medium', url: 'https://morcu.medium.com' },
  { text: 'Entangle', url: 'https://entangle.es/' },
];
