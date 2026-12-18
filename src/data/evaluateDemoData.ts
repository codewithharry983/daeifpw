export interface EvaluationMethodStep {
  number: string;
  title: string;
  summary: string;
  catches: string;
}

export type IssueSeverity = 'Critical' | 'Serious' | 'Moderate' | 'Minor';
export type WcagPrinciple = 'Perceivable' | 'Operable' | 'Understandable' | 'Robust';

export interface SampleAuditIssue {
  id: string;
  severity: IssueSeverity;
  principle: WcagPrinciple;
  title: string;
  impact: string;
  wcag: string;
  methodFound: string;
  fixHint: string;
}

export interface SampleAuditReport {
  id: string;
  url: string;
  siteName: string;
  pageType: string;
  score: number;
  ratingLabel: string;
  methodScores: {
    automated: number;
    keyboard: number;
    screenReader: number;
    userFeedback: number;
  };
  issues: SampleAuditIssue[];
}

export const WCAG_PRINCIPLES: WcagPrinciple[] = [
  'Perceivable',
  'Operable',
  'Understandable',
  'Robust',
];

export const SEVERITY_ORDER: IssueSeverity[] = [
  'Critical',
  'Serious',
  'Moderate',
  'Minor',
];

export const EVALUATION_METHODS: EvaluationMethodStep[] = [
  {
    number: '01',
    title: 'Automated Tools',
    summary:
      'Scans HTML and CSS across every page for missing image descriptions, weak color contrast, and broken heading structure.',
    catches: 'Finds ~30% of barriers quickly at scale',
  },
  {
    number: '02',
    title: 'Manual Keyboard Test',
    summary:
      'Unplugs the mouse and walks through menus, date pickers, and forms using only Tab, Shift+Tab, Enter, and Escape.',
    catches: 'Catches focus traps and hidden menus',
  },
  {
    number: '03',
    title: 'Screen Reader Test',
    summary:
      'Tests pages aloud with NVDA and VoiceOver to confirm buttons, error messages, and data tables are clear without sight.',
    catches: 'Reveals unlabeled buttons and silent errors',
  },
  {
    number: '04',
    title: 'User Feedback',
    summary:
      'Observes citizens with low vision, motor disabilities, and cognitive differences completing real public-service tasks.',
    catches: 'Uncovers confusing language and layout strain',
  },
];

export const FIXED_SAMPLE_PAGES: SampleAuditReport[] = [
  {
    id: 'city-permits',
    url: 'city-permits.gov/apply',
    siteName: 'City Building & Event Permits',
    pageType: 'Permit Application Form',
    score: 58,
    ratingLabel: 'Needs Major Fixes',
    methodScores: {
      automated: 66,
      keyboard: 48,
      screenReader: 52,
      userFeedback: 64,
    },
    issues: [
      {
        id: 'cp-1',
        severity: 'Critical',
        principle: 'Operable',
        title: 'Event date picker traps keyboard focus',
        impact: 'People navigating with only a keyboard cannot exit the calendar popup without reloading.',
        wcag: 'WCAG 2.1.2 No Keyboard Trap',
        methodFound: 'Manual Keyboard Test',
        fixHint: 'Allow Escape to close the calendar and restore focus to the trigger button.',
      },
      {
        id: 'cp-2',
        severity: 'Critical',
        principle: 'Robust',
        title: 'Document upload icon button has no accessible name',
        impact: 'Screen readers announce only "button" with no clue that it uploads a required permit PDF.',
        wcag: 'WCAG 4.1.2 Name, Role, Value',
        methodFound: 'Screen Reader Test',
        fixHint: 'Add visible button text or an aria-label such as "Upload site plan PDF".',
      },
      {
        id: 'cp-3',
        severity: 'Serious',
        principle: 'Perceivable',
        title: 'Helper text falls below 4.5:1 contrast',
        impact: 'Light gray fee instructions (#94a3b8 on white) fade out for readers with low vision.',
        wcag: 'WCAG 1.4.3 Contrast (Minimum)',
        methodFound: 'Automated Tools',
        fixHint: 'Darken helper copy to #475569 or darker against white surfaces.',
      },
      {
        id: 'cp-4',
        severity: 'Serious',
        principle: 'Understandable',
        title: 'Required fields rely on placeholder text instead of labels',
        impact: 'Once a user starts typing, the field name disappears and screen readers miss the prompt.',
        wcag: 'WCAG 3.3.2 Labels or Instructions',
        methodFound: 'User Feedback',
        fixHint: 'Place a persistent visible <label> connected with for/id above every input.',
      },
      {
        id: 'cp-5',
        severity: 'Moderate',
        principle: 'Robust',
        title: 'Form validation errors do not announce automatically',
        impact: 'Missing fields turn red visually without alerting screen-reader users.',
        wcag: 'WCAG 4.1.3 Status Messages',
        methodFound: 'Screen Reader Test',
        fixHint: 'Render an error summary inside a polite aria-live region and move focus to it.',
      },
      {
        id: 'cp-6',
        severity: 'Minor',
        principle: 'Perceivable',
        title: 'Heading skips from H1 directly to H4 in sidebar',
        impact: 'Screen-reader users jumping by headings think sections were missed.',
        wcag: 'WCAG 1.3.1 Info and Relationships',
        methodFound: 'Automated Tools',
        fixHint: 'Keep headings sequential (H1 -> H2 -> H3) across the page.',
      },
    ],
  },
  {
    id: 'transit-schedules',
    url: 'transit-schedules.gov/routes',
    siteName: 'Regional Bus & Rail Timetables',
    pageType: 'Live Route & Map Portal',
    score: 49,
    ratingLabel: 'Critical Barriers Found',
    methodScores: {
      automated: 56,
      keyboard: 40,
      screenReader: 44,
      userFeedback: 54,
    },
    issues: [
      {
        id: 'ts-1',
        severity: 'Critical',
        principle: 'Perceivable',
        title: 'Interactive route map has no text departure table',
        impact: 'Blind commuters cannot read arrival times locked inside the canvas map.',
        wcag: 'WCAG 1.1.1 Non-text Content',
        methodFound: 'Screen Reader Test',
        fixHint: 'Provide a matching accessible HTML departure table directly below the map.',
      },
      {
        id: 'ts-2',
        severity: 'Critical',
        principle: 'Operable',
        title: 'Route filter tabs strip away keyboard focus outlines',
        impact: 'Keyboard riders cannot tell which bus line button is currently selected.',
        wcag: 'WCAG 2.4.7 Focus Visible',
        methodFound: 'Manual Keyboard Test',
        fixHint: 'Keep a 3px high-contrast :focus-visible outline on all interactive controls.',
      },
      {
        id: 'ts-3',
        severity: 'Serious',
        principle: 'Perceivable',
        title: 'Printable timetables are untagged image scans',
        impact: 'Screen readers treat PDF bus schedules as blank pages.',
        wcag: 'WCAG 1.3.1 Info and Relationships',
        methodFound: 'User Feedback',
        fixHint: 'Publish mobile-ready HTML schedules alongside properly tagged PDFs.',
      },
      {
        id: 'ts-4',
        severity: 'Serious',
        principle: 'Operable',
        title: 'Service alert ticker scrolls with no Pause control',
        impact: 'Continuous movement makes reading hard for people with vestibular or attention sensitivities.',
        wcag: 'WCAG 2.2.2 Pause, Stop, Hide',
        methodFound: 'User Feedback',
        fixHint: 'Provide a clear Pause button or display alerts as a static banner.',
      },
      {
        id: 'ts-5',
        severity: 'Moderate',
        principle: 'Understandable',
        title: 'Stop codes use abbreviations without plain names',
        impact: 'Screen readers read unfamiliar codes like "STN-4B" instead of clear station names.',
        wcag: 'WCAG 3.1.4 Abbreviations',
        methodFound: 'User Feedback',
        fixHint: 'Write full station names in visible text or accessible labels.',
      },
      {
        id: 'ts-6',
        severity: 'Minor',
        principle: 'Robust',
        title: 'Live arrival counter updates too fast for speech output',
        impact: 'Aggressive aria-live="assertive" interrupts screen-reader navigation every 5 seconds.',
        wcag: 'WCAG 4.1.3 Status Messages',
        methodFound: 'Screen Reader Test',
        fixHint: 'Use aria-live="off" on ticking clocks and announce only user-requested refreshes.',
      },
    ],
  },
  {
    id: 'housing-benefits',
    url: 'housing-benefits.gov/eligibility',
    siteName: 'Housing & Utility Assistance',
    pageType: 'Multi-Step Eligibility Check',
    score: 76,
    ratingLabel: 'Partial Access — Gaps Remain',
    methodScores: {
      automated: 84,
      keyboard: 78,
      screenReader: 72,
      userFeedback: 70,
    },
    issues: [
      {
        id: 'hb-1',
        severity: 'Serious',
        principle: 'Operable',
        title: 'Session timeout warns with only 20 seconds left',
        impact: 'Applicants using switch controls or screen magnifiers lose typed answers before extending.',
        wcag: 'WCAG 2.2.1 Timing Adjustable',
        methodFound: 'User Feedback',
        fixHint: 'Warn 2 minutes early with a keyboard-focusable "Extend 20 minutes" button.',
      },
      {
        id: 'hb-2',
        severity: 'Serious',
        principle: 'Understandable',
        title: 'Income rules rely on legal jargon instead of plain language',
        impact: 'Complex clauses confuse residents about which pay stubs to upload.',
        wcag: 'WCAG 3.1.5 Reading Level',
        methodFound: 'User Feedback',
        fixHint: 'Rewrite requirements in short Grade 8 sentences with bulleted examples.',
      },
      {
        id: 'hb-3',
        severity: 'Moderate',
        principle: 'Perceivable',
        title: 'Walkthrough video lacks audio description',
        impact: 'Blind viewers miss visual steps shown silently on screen.',
        wcag: 'WCAG 1.2.5 Audio Description',
        methodFound: 'Screen Reader Test',
        fixHint: 'Add spoken narration describing every button and screen transition.',
      },
      {
        id: 'hb-4',
        severity: 'Moderate',
        principle: 'Robust',
        title: 'Custom accordion missing aria-expanded state',
        impact: 'Screen readers announce FAQ toggles as plain buttons without telling whether they are open.',
        wcag: 'WCAG 4.1.2 Name, Role, Value',
        methodFound: 'Automated Tools',
        fixHint: 'Bind aria-expanded="true/false" and aria-controls to the toggle button.',
      },
      {
        id: 'hb-5',
        severity: 'Minor',
        principle: 'Understandable',
        title: 'Step indicator uses color alone for current step',
        impact: 'Color-blind applicants cannot tell Step 2 from Step 3 without text.',
        wcag: 'WCAG 1.4.1 Use of Color',
        methodFound: 'Automated Tools',
        fixHint: 'Add "Current step" text or aria-current="step" with an explicit border badge.',
      },
    ],
  },
  {
    id: 'public-library',
    url: 'public-library.org/events',
    siteName: 'Civic Library Events & Rooms',
    pageType: 'Community Calendar & Booking',
    score: 88,
    ratingLabel: 'Strong Baseline — Minor Polish',
    methodScores: {
      automated: 94,
      keyboard: 90,
      screenReader: 85,
      userFeedback: 83,
    },
    issues: [
      {
        id: 'pl-1',
        severity: 'Moderate',
        principle: 'Perceivable',
        title: 'Event flyer thumbnails use "flyer.png" as alt text',
        impact: 'Screen readers announce the filename instead of the workshop date and room.',
        wcag: 'WCAG 1.1.1 Non-text Content',
        methodFound: 'Automated Tools',
        fixHint: 'Mark decorative thumbnails alt="" when full event details already appear beside them.',
      },
      {
        id: 'pl-2',
        severity: 'Moderate',
        principle: 'Operable',
        title: 'No skip link to bypass 18 branch filter checkboxes',
        impact: 'Keyboard visitors must press Tab 18 times to reach the first event listing.',
        wcag: 'WCAG 2.4.1 Bypass Blocks',
        methodFound: 'Manual Keyboard Test',
        fixHint: 'Provide a "Skip to event results" link directly above the filter sidebar.',
      },
      {
        id: 'pl-3',
        severity: 'Minor',
        principle: 'Understandable',
        title: 'Booking confirmation hides room accessibility notes',
        impact: 'Visitors looking for step-free entrance details must open a separate page.',
        wcag: 'WCAG 3.2.4 Consistent Identification',
        methodFound: 'User Feedback',
        fixHint: 'Include entrance and hearing-loop details directly in the booking summary.',
      },
      {
        id: 'pl-4',
        severity: 'Minor',
        principle: 'Robust',
        title: 'Calendar view switch lacks aria-pressed state',
        impact: 'Screen readers do not announce whether "List View" or "Grid View" is currently active.',
        wcag: 'WCAG 4.1.2 Name, Role, Value',
        methodFound: 'Screen Reader Test',
        fixHint: 'Add aria-pressed={isActive} to both view toggle buttons.',
      },
    ],
  },
];
