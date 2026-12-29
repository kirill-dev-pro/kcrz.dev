// What the home page shows: the Mac apps on a Launchpad, the sites as Safari's favourites.
// `summary` is the one line a visitor reads when pointing at an icon.

export type App = {
  id: string;
  name: string;
  summary: string;
  /** Where the app is shown or downloaded; an app with nowhere public to go has none. */
  href?: string;
  /** On the macOS icon template: a 1024 canvas with an 824 body, transparent around it. */
  icon: string;
};

export type Site = {
  id: string;
  name: string;
  summary: string;
  href: string;
  /** The site's own touch icon. */
  icon: string;
  /** A transparent icon sits on a white tile with a margin, as Safari draws it. */
  inset?: boolean;
};

export const apps: App[] = [
  {
    id: 'agentic-context',
    name: 'Agentic Context',
    summary: 'Records your calls, transcribes them on the Mac and files them into your projects.',
    href: 'https://agentic-context.kcrz.dev/',
    icon: '/icons/apps/agentic-context.svg',
  },
  {
    id: 'agentic-decisions',
    name: 'Agentic Decisions',
    summary: 'Your agent writes down every choice you would not have guessed, so you review decisions, not diffs.',
    href: 'https://agentic-decisions.kcrz.dev/',
    icon: '/icons/apps/agentic-decisions.webp',
  },
  {
    id: 'agentic-design',
    name: 'Agentic Design',
    summary: 'A canvas your agent designs on: a native editor for .pen files, with MCP built in.',
    href: 'https://agentic-design.kcrz.dev',
    icon: '/icons/apps/agentic-design.webp',
  },
  {
    id: 'simple-flow',
    name: 'Simple Flow',
    summary: 'Push-to-talk dictation for macOS, written by an agent in two prompts.',
    href: '/blog/simple-flow-macos-dictation/',
    icon: '/icons/apps/simple-flow.webp',
  },
  {
    // An iPhone and iPad app that runs on the Mac too; in TestFlight, so it links to the site.
    id: 'boring-vpn',
    name: 'Boring VPN',
    summary: 'Switch it on and forget it: Russian services go direct, the rest through the VPN.',
    href: 'https://boring-vpn.com',
    icon: '/icons/apps/boring-vpn.webp',
  },
  {
    id: 'iqdoc',
    name: 'IQDOC',
    summary: 'AI search for doctors: clinical guidelines and regulations, with the sources attached.',
    href: 'https://iqdoc.ai',
    icon: '/icons/apps/iqdoc.webp',
  },
  {
    // The repository is private: the icon says what it is and goes nowhere.
    id: 'allo-yoba',
    name: 'allo-yoba',
    summary: 'A voice agent in the menu bar: talk to your Mac like on a phone call; hearing and speaking stay on the Mac.',
    icon: '/icons/apps/allo-yoba.svg',
  },
];

export const sites: Site[] = [
  {
    id: 'bunderstack',
    name: 'Bunderstack',
    summary: 'A type-safe backend foundation: one oRPC graph, the recurring decisions already made.',
    href: 'https://bunderstack.kcrz.dev',
    icon: '/icons/sites/bunderstack.webp',
    inset: true,
  },
  {
    id: 'bunderhost',
    name: 'Bunderhost',
    summary: 'Ships Bunderstack projects in one click, with logs, data, files and users in one dashboard.',
    href: 'https://bunderhost.kcrz.dev',
    icon: '/icons/sites/bunderhost.webp',
    inset: true,
  },
  {
    id: 'gamerstack',
    name: 'Gamerstack',
    summary: 'Multiplayer browser games on Bun: it runs the server and keeps the scores, you write the rules.',
    href: 'https://gamerstack.kcrz.dev',
    icon: '/icons/sites/gamerstack.svg',
  },
  {
    id: 'sqlive',
    name: 'sqlive',
    summary: 'Live queries for SQLite: any SELECT becomes a subscription, whoever writes.',
    href: 'https://sqlive.kcrz.dev',
    icon: '/icons/sites/sqlive.webp',
  },
  {
    id: 'klaud',
    name: 'Klaud',
    summary: 'Identity for OAuth, OIDC and SAML apps: groups connect people to applications.',
    href: 'https://klaud.me',
    icon: '/icons/sites/klaud.webp',
    inset: true,
  },
  {
    id: 'airealty',
    name: 'AI Realty',
    summary: 'Launches property ads in two minutes and optimises them across four networks.',
    href: 'https://airealty.global',
    icon: '/icons/sites/airealty.webp',
    inset: true,
  },
  {
    id: 'iqdoc',
    name: 'IQDOC',
    summary: 'Answers clinical questions from guidelines and regulations, with the sources attached.',
    href: 'https://iqdoc.ai',
    icon: '/icons/sites/iqdoc.webp',
  },
  {
    id: 'hrbreakers',
    name: 'HR Breakers',
    summary: 'Turns a vacancy and your resume into a focused PDF ready to send.',
    href: 'https://hrbreakers.com',
    icon: '/icons/sites/hrbreakers.webp',
  },
  {
    id: 'telegram-vpn',
    name: 'Telegram VPN',
    summary: 'Traffic-based VPN access sold and managed inside Telegram.',
    href: 'https://telegram-vpn.xyz',
    icon: '/icons/sites/telegram-vpn.webp',
  },
  {
    id: 'boring-vpn',
    name: 'Boring VPN',
    summary: 'Switch it on and forget it: a VPN for phones and computers, 300 ₽ a month.',
    href: 'https://boring-vpn.com',
    icon: '/icons/sites/boring-vpn.webp',
  },
  {
    // No icon of its own: Safari shows such a site as its first letter.
    id: 'seo',
    name: 'seo.kcrz.dev',
    summary: 'SEO on autopilot for Yandex and Google: it reads the site, sizes demand and says what to write next.',
    href: 'https://seo.kcrz.dev',
    icon: '/icons/sites/seo.svg',
  },
  {
    id: 'gem-radar',
    name: 'GemRadar',
    summary: 'AI digs through street finds and listings in Amsterdam. You get the gems.',
    href: 'https://gem-radar.kcrz.dev',
    icon: '/icons/sites/gem-radar.webp',
  },
  {
    id: 'walk-around',
    name: 'Walk around',
    summary: 'A city audio guide: put on headphones and walk, and places tell their stories as you reach them.',
    href: 'https://walk-around.kcrz.dev',
    icon: '/icons/sites/walk-around.webp',
  },
  {
    id: 'kerndeutsch',
    name: 'Kerndeutsch',
    summary: 'The 20% of German grammar that does 80% of the work: start speaking this week.',
    href: 'https://kerndeutsch-58bl.apps.kcrz.dev',
    icon: '/icons/sites/kerndeutsch.svg',
  },
  {
    id: 'opensteam',
    name: 'OpenSteam',
    summary: 'Games that run right in the browser, in one click, with screenshots and players’ reviews.',
    href: 'https://opensteam.kcrz.dev',
    icon: '/icons/sites/opensteam.svg',
  },
];

export const hostOf = (href: string) => {
  try {
    return new URL(href, 'https://kcrz.dev').host;
  } catch {
    return href;
  }
};
