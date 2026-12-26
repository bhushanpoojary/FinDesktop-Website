export interface NavPage {
  path: string;
  label: string;
  description: string;
}

export const NAV_GROUPS: { title: string; pages: NavPage[] }[] = [
  {
    title: 'Start here',
    pages: [
      { path: '/getting-started', label: 'Getting Started', description: 'Install and run FinDesktop' },
      { path: '/core-concepts', label: 'Core Concepts', description: 'Desktop bus, channels and workspaces' },
    ],
  },
  {
    title: 'Build',
    pages: [
      { path: '/configuration', label: 'Configuration', description: 'Branding, auth, apps and themes' },
      { path: '/extensibility', label: 'Extensibility', description: 'Add apps and services safely' },
      { path: '/how-tos', label: 'How-Tos', description: 'Step-by-step recipes' },
    ],
  },
  {
    title: 'Reference',
    pages: [
      { path: '/api-reference', label: 'API Reference', description: 'Interfaces, hooks and types' },
      { path: '/faq', label: 'FAQ', description: 'Troubleshooting and common questions' },
    ],
  },
];

export const DOC_PAGES = NAV_GROUPS.flatMap((group) => group.pages);

export const REPO_URL = 'https://github.com/bhushanpoojary/fin-desktop';
export const DEMO_URL = 'https://bhushanpoojary.github.io/fin-desktop/';
