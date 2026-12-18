export interface CommonBarrier {
  id: string;
  number: string;
  title: string;
  wcagNumber: string;
  wcagTitle: string;
  affectedPercent: number;
  affectedCount: number;
  severity: 'High' | 'Medium';
  shortSummary: string;
  explanation: string;
  civicExample: string;
  aaStandard: string;
}

export interface PrincipleFinding {
  id: string;
  principle: string;
  passPercent: number;
  needsWorkPercent: number;
  topGap: string;
}

export const STUDY_SCOPE = {
  portalsAudited: 60,
  pagesEvaluated: 1240,
  studyPeriod: '2025–2026 Public Web Audit',
};

export const COMMON_BARRIERS: CommonBarrier[] = [
  {
    id: 'low-contrast',
    number: '01',
    title: 'Low contrast',
    wcagNumber: 'WCAG 1.4.3',
    wcagTitle: 'Contrast (Minimum)',
    affectedPercent: 78,
    affectedCount: 47,
    severity: 'High',
    shortSummary: 'Light text on pale backgrounds fades out for many readers.',
    explanation:
      'When text blends into its background, people with low vision, color blindness, or older eyes—and anyone reading on a phone in sunlight—struggle to read essential civic notices.',
    civicExample:
      'Gray placeholder text inside tax forms or pale blue links on white alert banners.',
    aaStandard: 'Normal text needs at least 4.5:1 contrast; large text needs at least 3:1.',
  },
  {
    id: 'unlabeled-forms',
    number: '02',
    title: 'Unlabeled form fields',
    wcagNumber: 'WCAG 3.3.2 & 4.1.2',
    wcagTitle: 'Labels or Instructions / Name, Role, Value',
    affectedPercent: 68,
    affectedCount: 41,
    severity: 'High',
    shortSummary: 'Inputs without proper labels leave assistive tech users guessing.',
    explanation:
      'Placeholder text disappears as soon as you type. Without a linked label element, screen readers announce "edit text" with no clue whether to enter a street address, date of birth, or ID number.',
    civicExample:
      'Benefit applications or permit search bars that rely only on placeholder hints or magnifying-glass icons.',
    aaStandard: 'Every form field must have a persistent visible label connected in HTML.',
  },
  {
    id: 'untagged-pdfs',
    number: '03',
    title: 'PDFs not tagged',
    wcagNumber: 'WCAG 1.3.1',
    wcagTitle: 'Info and Relationships',
    affectedPercent: 65,
    affectedCount: 39,
    severity: 'High',
    shortSummary: 'Scanned or untagged PDFs read as blank or jumbled pages.',
    explanation:
      'Many public agencies upload scanned paper notices as PDFs. Screen readers cannot read text inside an untagged image scan or tell which columns belong together.',
    civicExample:
      'Town council meeting agendas, bus timetables, and printable licensing packets.',
    aaStandard: 'Publish key information as mobile-ready HTML pages, and tag any required PDF with headings and reading order.',
  },
  {
    id: 'missing-alt-text',
    number: '04',
    title: 'Missing alt text',
    wcagNumber: 'WCAG 1.1.1',
    wcagTitle: 'Non-text Content',
    affectedPercent: 62,
    affectedCount: 37,
    severity: 'High',
    shortSummary: 'Important images and charts lack text descriptions.',
    explanation:
      'Screen readers rely on alternative text to describe photos, service icons, and infographics. Without it, users hear raw filenames like "IMG_4021.jpg" or miss critical instructions.',
    civicExample:
      'Road-closure maps, vaccine clinic flyers posted as JPEGs, and icon-only download buttons.',
    aaStandard: 'Informative images need concise alt text; purely decorative graphics must be hidden from assistive tech.',
  },
  {
    id: 'poor-mobile-zoom',
    number: '05',
    title: 'Poor mobile zoom',
    wcagNumber: 'WCAG 1.4.4 & 1.4.10',
    wcagTitle: 'Resize Text / Reflow',
    affectedPercent: 53,
    affectedCount: 32,
    severity: 'Medium',
    shortSummary: 'Zooming to 200% clips buttons or forces sideways scrolling.',
    explanation:
      'People with low vision often enlarge text to 200% or view sites on narrow screens. Rigid fixed-width layouts overlap text or push "Submit" buttons off the edge of the screen.',
    civicExample:
      'Wide fee tables or sticky headers that cover half the screen when zoomed in.',
    aaStandard: 'Content must stay readable and usable at 200% zoom and 320px width without horizontal scrolling.',
  },
  {
    id: 'no-captions',
    number: '06',
    title: 'No captions',
    wcagNumber: 'WCAG 1.2.2',
    wcagTitle: 'Captions (Prerecorded)',
    affectedPercent: 48,
    affectedCount: 29,
    severity: 'Medium',
    shortSummary: 'Public briefings and how-to videos leave out deaf visitors.',
    explanation:
      'Videos without accurate captions exclude people who are deaf or hard of hearing, as well as citizens watching in noisy rooms or quiet libraries without headphones.',
    civicExample:
      'Mayor press updates, emergency preparedness clips, and voter registration explainers.',
    aaStandard: 'All prerecorded videos with speech must include accurate, synchronized captions.',
  },
  {
    id: 'keyboard-traps',
    number: '07',
    title: 'Keyboard traps',
    wcagNumber: 'WCAG 2.1.2',
    wcagTitle: 'No Keyboard Trap',
    affectedPercent: 37,
    affectedCount: 22,
    severity: 'High',
    shortSummary: 'Popups and widgets lock keyboard users inside with no way out.',
    explanation:
      'People who navigate with a keyboard, switch device, or voice control move from item to item with Tab. A poorly built modal or chat widget can trap focus so they can never reach the rest of the page.',
    civicExample:
      'Cookie consent banners, date pickers, and embedded map popups that ignore the Escape key.',
    aaStandard: 'Keyboard focus must move freely into and out of every component using standard keys.',
  },
];

export const PRINCIPLE_FINDINGS: PrincipleFinding[] = [
  {
    id: 'perceivable',
    principle: 'Perceivable',
    passPercent: 41,
    needsWorkPercent: 59,
    topGap: 'Low contrast & untagged PDFs',
  },
  {
    id: 'operable',
    principle: 'Operable',
    passPercent: 52,
    needsWorkPercent: 48,
    topGap: 'Missing focus rings & keyboard traps',
  },
  {
    id: 'understandable',
    principle: 'Understandable',
    passPercent: 46,
    needsWorkPercent: 54,
    topGap: 'Unlabeled inputs & complex wording',
  },
  {
    id: 'robust',
    principle: 'Robust',
    passPercent: 58,
    needsWorkPercent: 42,
    topGap: 'Custom widgets missing ARIA roles',
  },
];
