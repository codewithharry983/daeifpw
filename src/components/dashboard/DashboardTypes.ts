import type { AuditIssue } from '../../utils/reportExport';

export type DashboardNavTab =
  | 'dashboard'
  | 'scanner'
  | 'history'
  | 'report'
  | 'wcag'
  | 'improve'
  | 'reports'
  | 'settings';

export type SeverityFilter = 'All' | 'Critical' | 'Serious' | 'Moderate' | 'Minor';

export type CategoryFilter =
  | 'All'
  | 'Visual Accessibility'
  | 'Keyboard Accessibility'
  | 'Screen Reader Accessibility'
  | 'Structural Accessibility';

export type WcagStandard = 'wcag22aa' | 'wcag21aa' | 'wcag22aa-best';

export const PROGRESS_STAGES = [
  {
    index: 1,
    label: 'Validating URL',
    summary:
      'Sanitizes URL scheme (http/https), strips credentials, and blocks SSRF loopback or private network IPs before fetching.',
    targetTab: 'dashboard' as DashboardNavTab,
  },
  {
    index: 2,
    label: 'Loading website',
    summary:
      'Launches headless Chromium with controlled viewport and awaits rendered DOM settlement without modifying live pages.',
    targetTab: 'dashboard' as DashboardNavTab,
  },
  {
    index: 3,
    label: 'Analyzing HTML structure',
    summary:
      'Inspects <html lang>, heading outline (H1–H6), semantic landmarks (<main>, <nav>), and form control labels.',
    targetTab: 'report' as DashboardNavTab,
  },
  {
    index: 4,
    label: 'Checking accessibility standards',
    summary:
      'Evaluates live styles and Accessibility Object Model against automated WCAG 2.2 Level AA axe-core rules.',
    targetTab: 'wcag' as DashboardNavTab,
  },
  {
    index: 5,
    label: 'Identifying accessibility issues',
    summary:
      'Collects DOM selectors, contrast failures, missing alt descriptions, keyboard barriers, and ARIA mismatches.',
    targetTab: 'report' as DashboardNavTab,
  },
  {
    index: 6,
    label: 'Generating recommendations',
    summary:
      'Builds contextual Before/After HTML & CSS remediation snippets tailored strictly to each detected element.',
    targetTab: 'improve' as DashboardNavTab,
  },
  {
    index: 7,
    label: 'Preparing final report',
    summary:
      'Compiles automated score, severity charts, exportable PDF/CSV audit data, and downloadable improved starter HTML.',
    targetTab: 'reports' as DashboardNavTab,
  },
];

export const SAMPLE_TARGETS = [
  {
    label: 'City Permits Portal (Sample)',
    shortLabel: 'City Permits',
    url: '/sample-sites/city-permits.html',
    note: 'Real HTML portal with contrast, label, focus, and button defects',
  },
  {
    label: 'Regional Transit Alerts (Sample)',
    shortLabel: 'Transit Alerts',
    url: '/sample-sites/transit-alerts.html',
    note: 'Real commuter portal with alt, heading, and ARIA defects',
  },
  {
    label: 'Accessible Civic Library (Sample)',
    shortLabel: 'Civic Library',
    url: '/sample-sites/accessible-portal.html',
    note: 'Reference portal demonstrating strong WCAG 2.2 AA structure',
  },
  {
    label: 'Example.com (Live Public Web)',
    shortLabel: 'Example.com',
    url: 'https://example.com',
    note: 'Scans live external public website over HTTPS',
  },
];

export const SEVERITY_STYLE_LIGHT: Record<
  AuditIssue['severity'],
  { pill: string; dot: string; symbol: string }
> = {
  Critical: {
    pill: 'border-rose-200 bg-rose-50/95 text-rose-700',
    dot: 'bg-rose-600',
    symbol: '!',
  },
  Serious: {
    pill: 'border-orange-200 bg-orange-50/95 text-orange-800',
    dot: 'bg-orange-600',
    symbol: '▲',
  },
  Moderate: {
    pill: 'border-amber-200 bg-amber-50/95 text-amber-800',
    dot: 'bg-amber-500',
    symbol: '◆',
  },
  Minor: {
    pill: 'border-blue-200 bg-blue-50/95 text-blue-700',
    dot: 'bg-blue-600',
    symbol: '•',
  },
};

export const SEVERITY_STYLE_DARK: Record<
  AuditIssue['severity'],
  { pill: string; dot: string; symbol: string }
> = {
  Critical: {
    pill: 'border-rose-500/45 bg-rose-950/75 text-rose-200',
    dot: 'bg-rose-400',
    symbol: '!',
  },
  Serious: {
    pill: 'border-orange-500/45 bg-orange-950/75 text-orange-200',
    dot: 'bg-orange-400',
    symbol: '▲',
  },
  Moderate: {
    pill: 'border-amber-500/45 bg-amber-950/75 text-amber-200',
    dot: 'bg-amber-400',
    symbol: '◆',
  },
  Minor: {
    pill: 'border-sky-500/45 bg-sky-950/75 text-sky-200',
    dot: 'bg-sky-400',
    symbol: '•',
  },
};
