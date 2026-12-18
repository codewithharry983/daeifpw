import { IssueSeverity, WcagPrinciple } from './evaluateDemoData';

export interface AuditTableRow {
  id: string;
  issue: string;
  criterion: string;
  principle: WcagPrinciple;
  severity: IssueSeverity;
  severityRank: number; // 4=Critical, 3=Serious, 2=Moderate, 1=Minor
  affectedPages: number;
  status: 'Open' | 'In Progress' | 'Fixed';
  plainSummary: string;
}

// Placeholder audit table data — replace with your pasted [AUDIT TABLE] rows anytime
export const AUDIT_DASHBOARD_ROWS: AuditTableRow[] = [
  {
    id: 'row-1',
    issue: 'Helper text & gray links below 4.5:1 contrast',
    criterion: '1.4.3 Contrast (Minimum)',
    principle: 'Perceivable',
    severity: 'Serious',
    severityRank: 3,
    affectedPages: 47,
    status: 'Open',
    plainSummary: 'Pale gray text blends into light backgrounds for low-vision readers.',
  },
  {
    id: 'row-2',
    issue: 'Form inputs missing linked <label> elements',
    criterion: '3.3.2 Labels or Instructions',
    principle: 'Understandable',
    severity: 'Critical',
    severityRank: 4,
    affectedPages: 41,
    status: 'In Progress',
    plainSummary: 'Screen readers announce "edit text" without naming what to type.',
  },
  {
    id: 'row-3',
    issue: 'Scanned PDFs uploaded without text tags',
    criterion: '1.3.1 Info and Relationships',
    principle: 'Perceivable',
    severity: 'Serious',
    severityRank: 3,
    affectedPages: 39,
    status: 'Open',
    plainSummary: 'Image-only PDFs read as blank pages in assistive tools.',
  },
  {
    id: 'row-4',
    issue: 'Service flyers & maps missing alt descriptions',
    criterion: '1.1.1 Non-text Content',
    principle: 'Perceivable',
    severity: 'Serious',
    severityRank: 3,
    affectedPages: 37,
    status: 'In Progress',
    plainSummary: 'Blind visitors miss clinic times and road closures shown in images.',
  },
  {
    id: 'row-5',
    issue: 'Horizontal scroll & clipped buttons at 400% zoom',
    criterion: '1.4.10 Reflow',
    principle: 'Perceivable',
    severity: 'Moderate',
    severityRank: 2,
    affectedPages: 32,
    status: 'Open',
    plainSummary: 'Fixed-width containers push submit buttons off narrow screens.',
  },
  {
    id: 'row-6',
    issue: 'Icon-only upload & menu buttons lack aria-label',
    criterion: '4.1.2 Name, Role, Value',
    principle: 'Robust',
    severity: 'Critical',
    severityRank: 4,
    affectedPages: 29,
    status: 'Open',
    plainSummary: 'Buttons without text names leave screen-reader users guessing.',
  },
  {
    id: 'row-7',
    issue: 'Public briefing videos published without captions',
    criterion: '1.2.2 Captions (Prerecorded)',
    principle: 'Perceivable',
    severity: 'Moderate',
    severityRank: 2,
    affectedPages: 28,
    status: 'In Progress',
    plainSummary: 'Deaf and hard-of-hearing residents cannot follow spoken updates.',
  },
  {
    id: 'row-8',
    issue: 'Date picker modals trap keyboard Tab focus',
    criterion: '2.1.2 No Keyboard Trap',
    principle: 'Operable',
    severity: 'Critical',
    severityRank: 4,
    affectedPages: 22,
    status: 'Open',
    plainSummary: 'Keyboard users get stuck inside calendar popups with no Escape exit.',
  },
  {
    id: 'row-9',
    issue: 'Missing "Skip to main content" link at top of page',
    criterion: '2.4.1 Bypass Blocks',
    principle: 'Operable',
    severity: 'Moderate',
    severityRank: 2,
    affectedPages: 26,
    status: 'Fixed',
    plainSummary: 'Keyboard visitors must Tab past 20+ header links on every page.',
  },
  {
    id: 'row-10',
    issue: 'Focus outline removed with outline: none',
    criterion: '2.4.7 Focus Visible',
    principle: 'Operable',
    severity: 'Serious',
    severityRank: 3,
    affectedPages: 24,
    status: 'Fixed',
    plainSummary: 'Keyboard users cannot see which link or button is selected.',
  },
  {
    id: 'row-11',
    issue: 'Error messages do not announce in aria-live region',
    criterion: '4.1.3 Status Messages',
    principle: 'Robust',
    severity: 'Minor',
    severityRank: 1,
    affectedPages: 19,
    status: 'Open',
    plainSummary: 'Validation alerts appear silently without notifying screen readers.',
  },
  {
    id: 'row-12',
    issue: 'Session timeout warns too late without extend button',
    criterion: '2.2.1 Timing Adjustable',
    principle: 'Operable',
    severity: 'Moderate',
    severityRank: 2,
    affectedPages: 14,
    status: 'In Progress',
    plainSummary: 'Users who need extra reading or typing time lose form progress.',
  },
];

export const TOP_THREE_PLAIN_SUMMARY = [
  {
    rank: '01',
    title: 'Text that is too faint to read',
    affected: '47 portals · WCAG 1.4.3',
    who: 'People with low vision, color blindness, older adults, and anyone on a phone outdoors.',
    summary:
      'Light gray labels and pale blue links fade into white backgrounds. Darkening body text and helper hints to at least 4.5:1 contrast immediately makes notices clear for everyone.',
  },
  {
    rank: '02',
    title: 'Form fields and buttons without real names',
    affected: '41 portals · WCAG 3.3.2 & 4.1.2',
    who: 'Blind and low-vision residents using screen readers or voice dictation.',
    summary:
      'When forms rely on disappearing placeholder hints or unlabeled icons, assistive tools only say "edit text" or "button". Visible HTML labels fix both screen readers and touch usability.',
  },
  {
    rank: '03',
    title: 'Keyboard traps and invisible focus rings',
    affected: '24+ portals · WCAG 2.1.2 & 2.4.7',
    who: 'People using keyboards, switch controls, or sip-and-puff devices.',
    summary:
      'Hidden focus outlines and popups that ignore the Escape key lock citizens out of permit dates and filters. Keeping a 3px visible outline and Escape support restores full independence.',
  },
];
