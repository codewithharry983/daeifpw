import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import '../styles/cluleyStage.css';
import { useAccessibility } from '../context/AccessibilityContext';
import type { DashboardLaunchTab } from './AccessibilityHero';
import type { CategoryFilter } from './AccessibilityPlatform';

interface StageModuleSpec {
  id: string;
  lines: [string, string];
  shortTab: string;
  c1: string;
  c2: string;
  lidGrad: string;
  badge: [string, string];
  desc: string;
  targetTab: DashboardLaunchTab;
  targetCategory: CategoryFilter;
  tokens: string[];
  accent: string;
  photoSrc: string;
  photoAlt: string;
  photoTag: string;
  ruleSummary: string;
  kitActionLabel: string;
}

interface TokenDetail {
  code: string;
  token: string;
  wcagTitle: string;
  explanation: string;
  actionLabel: string;
  targetTab: DashboardLaunchTab;
  targetCategory: CategoryFilter;
}

interface SavedScanEntry {
  id: string;
  url: string;
  score: number;
  scannedAt?: string;
}

const MODULES: StageModuleSpec[] = [
  {
    id: 'visual',
    lines: ['Make Web', 'Accessible'],
    shortTab: 'Audit',
    c1: '#f0f7ff',
    c2: '#bfdbfe',
    lidGrad: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 55%, #1e40af 100%)',
    badge: ['WCAG', '2.2 AA'],
    desc: 'Digital Accessibility Evaluation and Improvement for Public Websites — open the audit kit to inspect contrast, alt text, focus, and live fixes.',
    targetTab: 'dashboard',
    targetCategory: 'Visual Accessibility',
    tokens: ['4.5:1', '1.4.3', 'ALT', '1.1.1', 'AA', 'ZOOM', '200%', 'TEXT', 'HUE', 'RGB'],
    accent: '#2563eb',
    photoSrc: '/assets/accessibility-workspace.jpg',
    photoAlt: 'Accessibility evaluation studio showing public portal checks on laptop screen',
    photoTag: '01 · Live Scanner Kit',
    ruleSummary: 'Perceivable: Color contrast (4.5:1), image alt text (1.1.1), and 200–400% zoom legibility.',
    kitActionLabel: 'Launch Visual Accessibility Audit →',
  },
  {
    id: 'keyboard',
    lines: ['Focus', 'Check'],
    shortTab: 'Focus',
    c1: '#ecfdf5',
    c2: '#a7f3d0',
    lidGrad: 'linear-gradient(145deg, #34d399 0%, #059669 55%, #065f46 100%)',
    badge: ['TAB', '2.4.7'],
    desc: 'Inspect keyboard Tab navigation order, verify skip links, detect clickable divs without roles, and enforce 3px visible focus outlines.',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
    tokens: ['TAB', '2.1.1', '3PX', '2.4.7', 'SKIP', '2.4.1', 'KEY', 'ESC', 'ENTER', 'ORDER'],
    accent: '#059669',
    photoSrc: '/assets/citnc-campus.jpg',
    photoAlt: 'Cambridge Institute of Technology North Campus building and grounds',
    photoTag: '02 · Campus & Civic Sites',
    ruleSummary: 'Operable: Full keyboard reachability (2.1.1), zero focus traps (2.1.2), and visible focus indicators (2.4.7).',
    kitActionLabel: 'Open Keyboard & Focus Report →',
  },
  {
    id: 'screen-reader',
    lines: ['Screen', 'Reader'],
    shortTab: 'Reader',
    c1: '#f5f3ff',
    c2: '#ddd6fe',
    lidGrad: 'linear-gradient(145deg, #a78bfa 0%, #6d28d9 55%, #4c1d95 100%)',
    badge: ['ARIA', '4.1.2'],
    desc: 'Verify form labels, ARIA accessible names on icon controls, landmarks, and screen-reader announcements across public service portals.',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
    tokens: ['ARIA', '4.1.2', 'LABEL', '3.3.2', 'ROLE', 'MAIN', 'NAV', 'NAME', 'NVDA', 'LIVE'],
    accent: '#6d28d9',
    photoSrc: '/assets/eyeglasses-ref.jpg',
    photoAlt: 'Precision eyewear optics representing clarity and screen reader compatibility',
    photoTag: '03 · Optical & Screen Reader',
    ruleSummary: 'Understandable & Robust: Explicit form labels (3.3.2), valid ARIA states (4.1.2), and live announcements.',
    kitActionLabel: 'Inspect Screen Reader Findings →',
  },
  {
    id: 'structure',
    lines: ['Markup', 'Rules'],
    shortTab: 'Markup',
    c1: '#fffbeb',
    c2: '#fde68a',
    lidGrad: 'linear-gradient(145deg, #fbbf24 0%, #d97706 55%, #92400e 100%)',
    badge: ['DOM', '3.1.1'],
    desc: 'Analyze HTML document language attributes, sequential H1–H6 heading hierarchy, landmark regions, and clean semantic DOM trees.',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
    tokens: ['LANG', '3.1.1', 'H1', '1.3.1', 'HTML5', 'DOM', '2.4.6', 'HEAD', 'TREE', 'AXE'],
    accent: '#d97706',
    photoSrc: '/assets/accessibility-workspace.jpg',
    photoAlt: 'Semantic HTML tree and WCAG evaluation tools in workspace',
    photoTag: '04 · Semantic DOM Audit',
    ruleSummary: 'Structural: Page language tag (3.1.1), ordered headings (1.3.1 / 2.4.6), and valid accessibility tree.',
    kitActionLabel: 'Check HTML & Structure Rules →',
  },
  {
    id: 'improve',
    lines: ['Smart', 'Fixes'],
    shortTab: 'Fixes',
    c1: '#fff1f2',
    c2: '#fecdd3',
    lidGrad: 'linear-gradient(145deg, #fb7185 0%, #e11d48 55%, #9f1239 100%)',
    badge: ['PDF', 'EXPORT'],
    desc: 'Generate contextual AI improvement suggestions, copy-ready Before/After code patches, remediated HTML copies, and downloadable PDF/CSV reports.',
    targetTab: 'improve',
    targetCategory: 'All',
    tokens: ['PATCH', 'DIFF', 'PDF', 'CSV', 'HTML', 'FIX', 'COPY', 'WCAG', '2.2', 'AI'],
    accent: '#e11d48',
    photoSrc: '/assets/citnc-campus.jpg',
    photoAlt: 'Public digital infrastructure improved to WCAG 2.2 AA standards',
    photoTag: '05 · AI Fixes & Export',
    ruleSummary: 'Improvement Mode: Contextual AI code fixes, editable patches, improved HTML starter downloads, and PDF/CSV exports.',
    kitActionLabel: 'Open AI Code Fixes & Exports →',
  },
];

const TOKEN_DICTIONARY: Record<string, Omit<TokenDetail, 'code'>> = {
  '4.5:1': {
    token: '4.5:1 Contrast',
    wcagTitle: 'WCAG 1.4.3 — Contrast (Minimum)',
    explanation: 'Normal body text and form labels must maintain at least a 4.5:1 luminance ratio against their background.',
    actionLabel: 'Inspect Color Contrast Issues →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  '1.4.3': {
    token: 'WCAG 1.4.3 Luminance',
    wcagTitle: 'Text & Control Color Contrast',
    explanation: 'Automated contrast sampling flags pale text, muted placeholders, and washed-out buttons.',
    actionLabel: 'Run Luminance Contrast Check →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  ALT: {
    token: 'Image Alt Text',
    wcagTitle: 'WCAG 1.1.1 — Non-text Content',
    explanation: 'Informative photographs, charts, and icon buttons require meaningful alternative text descriptions.',
    actionLabel: 'Find Missing Alt Attributes →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  '1.1.1': {
    token: 'SC 1.1.1 Media Alternatives',
    wcagTitle: 'Alternative Text for Images',
    explanation: 'Detects missing alt attributes, raw filenames as alt text, and unlabeled graphic controls.',
    actionLabel: 'Audit Image & Media Labels →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  AA: {
    token: 'WCAG 2.2 Level AA',
    wcagTitle: 'Complete Level AA Compliance Suite',
    explanation: 'Primary public-sector benchmark covering Visual, Keyboard, Screen Reader, and Structural criteria.',
    actionLabel: 'View Full Level AA Overview →',
    targetTab: 'dashboard',
    targetCategory: 'All',
  },
  ZOOM: {
    token: '400% Reflow & Zoom',
    wcagTitle: 'WCAG 1.4.10 — Responsive Reflow',
    explanation: 'Ensures pages work cleanly at 320px width and 200–400% zoom without horizontal scrolling.',
    actionLabel: 'Check Reflow & Layout Scale →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  '200%': {
    token: '200% Text Scaling',
    wcagTitle: 'WCAG 1.4.4 — Resize Text',
    explanation: 'Verifies layouts do not clip buttons or truncate labels when font size doubles.',
    actionLabel: 'Audit Text Scaling Support →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  TEXT: {
    token: 'Text Spacing Overrides',
    wcagTitle: 'WCAG 1.4.12 — Text Spacing',
    explanation: 'Validates line height, letter spacing, and word spacing overrides remain legible.',
    actionLabel: 'Review Readability Checks →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  HUE: {
    token: 'Non-Color Cues',
    wcagTitle: 'WCAG 1.4.1 — Use of Color',
    explanation: 'Requires error alerts and status badges to combine color with text labels or icons.',
    actionLabel: 'Check Visual Status Indicators →',
    targetTab: 'report',
    targetCategory: 'Visual Accessibility',
  },
  RGB: {
    token: 'sRGB Contrast Sampler',
    wcagTitle: 'Computed Palette Ratio Audit',
    explanation: 'Computes foreground-to-background luminance contrast ratios across live styles.',
    actionLabel: 'Analyze Page Color Palette →',
    targetTab: 'dashboard',
    targetCategory: 'Visual Accessibility',
  },
  TAB: {
    token: 'Keyboard Tab Order',
    wcagTitle: 'WCAG 2.1.1 — Keyboard Operable',
    explanation: 'Verifies every control, link, drawer, and scanner action works cleanly via Tab and Enter.',
    actionLabel: 'Inspect Keyboard Tab Barriers →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  '2.1.1': {
    token: 'SC 2.1.1 Operability',
    wcagTitle: 'Non-Mouse Action Support',
    explanation: 'Catches clickable <div> or <span> elements missing keyboard triggers or focusability.',
    actionLabel: 'Find Unreachable Elements →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  '3PX': {
    token: 'Visible Focus Appearance',
    wcagTitle: 'WCAG 2.4.7 & 2.4.11 — Focus Ring',
    explanation: 'Ensures thick, high-contrast outlines remain clearly visible during keyboard navigation.',
    actionLabel: 'Check Focus Ring Styles →',
    targetTab: 'improve',
    targetCategory: 'Keyboard Accessibility',
  },
  '2.4.7': {
    token: 'SC 2.4.7 Focus Visible',
    wcagTitle: 'Active Keyboard Indicator',
    explanation: 'Detects stylesheets stripping outlines via outline: none without focus-visible styles.',
    actionLabel: 'Fix Hidden Focus Outlines →',
    targetTab: 'improve',
    targetCategory: 'Keyboard Accessibility',
  },
  SKIP: {
    token: 'Skip to Main Link',
    wcagTitle: 'WCAG 2.4.1 — Bypass Blocks',
    explanation: 'Checks for a first-focusable skip link that jumps past repetitive header menus.',
    actionLabel: 'Audit Skip Navigation Links →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  '2.4.1': {
    token: 'SC 2.4.1 Landmark Bypass',
    wcagTitle: 'Quick Keyboard Bypass',
    explanation: 'Enables keyboard and switch users to bypass multi-link nav bars quickly.',
    actionLabel: 'Review Landmark Bypass Rules →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  KEY: {
    token: 'Keyboard Interaction Map',
    wcagTitle: 'Standard Key Bindings',
    explanation: 'Audits Escape closing on dialogs, arrow steppers, and Space/Enter activation.',
    actionLabel: 'Test Keyboard Interactions →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  ESC: {
    token: 'No Keyboard Trap',
    wcagTitle: 'WCAG 2.1.2 — Focus Exit Safety',
    explanation: 'Confirms overlays, popovers, and widgets never trap focus when pressing Escape.',
    actionLabel: 'Verify Focus Trap Safety →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  ENTER: {
    token: 'Semantic Action Trigger',
    wcagTitle: 'Button & Link Semantics',
    explanation: 'Verifies interactive widgets respond natively to Enter and Space keys.',
    actionLabel: 'Inspect Trigger Semantics →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  ORDER: {
    token: 'Logical Focus Sequence',
    wcagTitle: 'WCAG 2.4.3 — Focus Order',
    explanation: 'Flags positive tabindex values or scrambled CSS orders breaking reading sequence.',
    actionLabel: 'Audit DOM Focus Order →',
    targetTab: 'report',
    targetCategory: 'Keyboard Accessibility',
  },
  ARIA: {
    token: 'WAI-ARIA Integrity',
    wcagTitle: 'WCAG 4.1.2 — Name, Role, Value',
    explanation: 'Validates aria-label, aria-expanded, aria-live, and custom widget states.',
    actionLabel: 'Inspect ARIA Role Findings →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  '4.1.2': {
    token: 'SC 4.1.2 Control State',
    wcagTitle: 'Accessible Control Metadata',
    explanation: 'Ensures assistive technologies announce every control name, role, and live state.',
    actionLabel: 'Audit Unlabeled Controls →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  LABEL: {
    token: 'Explicit Form Labels',
    wcagTitle: 'WCAG 3.3.2 — Labels or Instructions',
    explanation: 'Checks that every input, select, and textarea pairs cleanly with a visible <label>.',
    actionLabel: 'Check Form Input Labels →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  '3.3.2': {
    token: 'SC 3.3.2 Form Prompts',
    wcagTitle: 'Clear Input Guidance',
    explanation: 'Verifies required indicators, helper hints, and accessible error text.',
    actionLabel: 'Inspect Form Accessibility →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  ROLE: {
    token: 'Valid Landmark Roles',
    wcagTitle: 'Native vs ARIA Roles',
    explanation: 'Flags invalid role strings and encourages semantic native HTML5 elements.',
    actionLabel: 'Review ARIA Role Report →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  MAIN: {
    token: '<main> Region',
    wcagTitle: 'WCAG 1.3.1 — Landmark Structure',
    explanation: 'Verifies a single unambiguous <main> region frames the primary page workflow.',
    actionLabel: 'Check Page Landmarks →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  NAV: {
    token: '<nav> Landmarks',
    wcagTitle: 'Distinct Navigation Regions',
    explanation: 'Ensures navigation regions expose clear aria-label attributes.',
    actionLabel: 'Audit Navigation Regions →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  NAME: {
    token: 'Accessible Control Names',
    wcagTitle: 'Icon Button Naming',
    explanation: 'Detects unlabeled SVG icon buttons invisible to screen-reader users.',
    actionLabel: 'Find Missing Button Names →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  NVDA: {
    token: 'Screen Reader Output',
    wcagTitle: 'NVDA & VoiceOver Compatibility',
    explanation: 'Verifies headings, tables, and controls read coherently without silent gaps.',
    actionLabel: 'Open Screen Reader Report →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  LIVE: {
    token: 'ARIA Live Status',
    wcagTitle: 'WCAG 4.1.3 — Status Messages',
    explanation: 'Confirms scan status updates announce gracefully without stealing focus.',
    actionLabel: 'Check Live Region Messages →',
    targetTab: 'report',
    targetCategory: 'Screen Reader Accessibility',
  },
  LANG: {
    token: 'Document Language',
    wcagTitle: 'WCAG 3.1.1 — Language of Page',
    explanation: 'Requires a valid lang attribute on <html> for accurate speech synthesis.',
    actionLabel: 'Verify Page Language Tag →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  '3.1.1': {
    token: 'SC 3.1.1 Root Lang',
    wcagTitle: 'HTML Language Declaration',
    explanation: 'Flags missing or invalid BCP-47 lang tags at document root.',
    actionLabel: 'Inspect HTML Structural Audit →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  H1: {
    token: 'Heading Hierarchy',
    wcagTitle: 'WCAG 1.3.1 & 2.4.6 — Headings',
    explanation: 'Checks for a single primary <h1> and logical <h2>–<h6> section nesting.',
    actionLabel: 'Audit Heading Outline →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  '1.3.1': {
    token: 'SC 1.3.1 Semantic Tree',
    wcagTitle: 'Info & Relationships',
    explanation: 'Audits table headers, fieldsets, lists, and semantic relationships.',
    actionLabel: 'Review DOM Relationships →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  HTML5: {
    token: 'Clean HTML5 Landmarks',
    wcagTitle: 'Semantic Element Usage',
    explanation: 'Prefers <header>, <nav>, <main>, <button>, and <footer> over generic <div> tags.',
    actionLabel: 'Inspect Structural Issues →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  DOM: {
    token: 'Meaningful Sequence',
    wcagTitle: 'WCAG 1.3.2 — DOM Reading Order',
    explanation: 'Verifies visual order matches underlying document source order.',
    actionLabel: 'Check DOM Sequence Rules →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  '2.4.6': {
    token: 'SC 2.4.6 Clear Headings',
    wcagTitle: 'Descriptive Headings & Labels',
    explanation: 'Ensures section titles accurately communicate page sections.',
    actionLabel: 'Audit Heading Descriptors →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  HEAD: {
    token: 'Descriptive <title>',
    wcagTitle: 'WCAG 2.4.2 — Page Titled',
    explanation: 'Confirms <title> exists and identifies page topic cleanly.',
    actionLabel: 'Inspect Document Metadata →',
    targetTab: 'report',
    targetCategory: 'Structural Accessibility',
  },
  TREE: {
    token: 'Chromium AOM Tree',
    wcagTitle: 'Rendered Accessibility Tree',
    explanation: 'Inspects real browser accessibility nodes via headless Chromium.',
    actionLabel: 'Run Full DOM Tree Scan →',
    targetTab: 'dashboard',
    targetCategory: 'Structural Accessibility',
  },
  AXE: {
    token: 'axe-core 4.10 Engine',
    wcagTitle: 'Automated WCAG Test Runner',
    explanation: 'Executes genuine axe-core checks directly on the rendered public DOM.',
    actionLabel: 'Start Live axe-core Scan →',
    targetTab: 'dashboard',
    targetCategory: 'All',
  },
  PATCH: {
    token: 'Copy-Ready Code Fixes',
    wcagTitle: 'HTML & CSS Remediation Snippets',
    explanation: 'Generates tailored Before/After patches directly from each detected violation.',
    actionLabel: 'Open Before / After Code Fixes →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
  DIFF: {
    token: 'Before / After Preview',
    wcagTitle: 'Interactive Remediation Diff',
    explanation: 'Compare failing markup side-by-side against accessible corrected HTML.',
    actionLabel: 'Compare Remediation Patches →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
  PDF: {
    token: 'PDF Compliance Report',
    wcagTitle: 'Exportable Audit PDF',
    explanation: 'Generates formatted compliance reports with scores, WCAG citations, and fixes.',
    actionLabel: 'Go to PDF & CSV Exports →',
    targetTab: 'dashboard',
    targetCategory: 'All',
  },
  CSV: {
    token: 'CSV Issue Spreadsheet',
    wcagTitle: 'Structured Audit Log',
    explanation: 'Downloads every detected element, severity, and WCAG reference as CSV.',
    actionLabel: 'Open CSV Export Tools →',
    targetTab: 'dashboard',
    targetCategory: 'All',
  },
  HTML: {
    token: 'Remediated HTML Copy',
    wcagTitle: 'Starter Fixed Markup Export',
    explanation: 'Downloads an improved HTML copy safely without editing external live servers.',
    actionLabel: 'Generate Improved HTML Copy →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
  FIX: {
    token: 'Contextual AI Fixes',
    wcagTitle: 'Smart Remediation Advisor',
    explanation: 'Suggests alt text, compliant color pairs, ARIA attributes, and focus outlines.',
    actionLabel: 'View AI Code Suggestions →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
  COPY: {
    token: '1-Click Patch Copy',
    wcagTitle: 'Developer Clipboard Ready',
    explanation: 'Copy verified semantic HTML and CSS replacements with one click.',
    actionLabel: 'Open Copyable Fix Snippets →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
  WCAG: {
    token: 'WCAG 2.2 AA Matrix',
    wcagTitle: '4-Principle Audit Classification',
    explanation: 'Groups issues under Visual, Keyboard, Screen Reader, and Structural pillars.',
    actionLabel: 'Open Category Breakdown →',
    targetTab: 'dashboard',
    targetCategory: 'All',
  },
  '2.2': {
    token: 'WCAG 2.2 New Criteria',
    wcagTitle: 'Target Size & Focus Not Obscured',
    explanation: 'Verifies 44x44px touch targets and unobstructed focus indicators.',
    actionLabel: 'Review WCAG 2.2 AA Report →',
    targetTab: 'report',
    targetCategory: 'All',
  },
  AI: {
    token: 'AI Improvement Engine',
    wcagTitle: 'Grounded Automated Refactoring',
    explanation: 'Synthesizes actionable improvements strictly from observed audit findings.',
    actionLabel: 'Launch AI Improvement Mode →',
    targetTab: 'improve',
    targetCategory: 'All',
  },
};

const SAMPLE_PRESETS = [
  { label: 'City Permits Sample', url: '/sample-sites/city-permits.html' },
  { label: 'Transit Alerts Sample', url: '/sample-sites/transit-alerts.html' },
  { label: 'Civic Library Sample', url: '/sample-sites/accessible-portal.html' },
  { label: 'Example.com Live Web', url: 'https://example.com' },
];

const MINT_SLOTS = [
  { x: 778, y: 424, w: 86, h: 52 },
  { x: 582, y: 560, w: 88, h: 50 },
  { x: 696, y: 458, w: 92, h: 54 },
  { x: 524, y: 486, w: 86, h: 52 },
  { x: 604, y: 356, w: 88, h: 52 },
  { x: 476, y: 372, w: 86, h: 50 },
  { x: 522, y: 256, w: 88, h: 52 },
  { x: 344, y: 392, w: 88, h: 52 },
  { x: 360, y: 312, w: 84, h: 50 },
  { x: 204, y: 256, w: 90, h: 54 },
];

const SEED_SLOTS = [
  { x: 598, y: 185, w: 28, h: 28 },
  { x: 845, y: 307, w: 34, h: 34 },
  { x: 267, y: 432, w: 20, h: 20 },
  { x: 289, y: 439, w: 26, h: 26 },
  { x: 432, y: 506, w: 30, h: 30 },
];

const HUB_MOUTH = { x: 800, y: 500 };

interface CluleyDashboardStageProps {
  onLaunchAnalyzer: (opts: {
    tab?: DashboardLaunchTab;
    categoryFilter?: CategoryFilter;
    presetUrl?: string;
    autoScan?: boolean;
  }) => void;
  onOpenFeatureTiles: () => void;
  onReplaySpectacles: () => void;
  onReturnToCampus: () => void;
}

export function CluleyDashboardStage({
  onLaunchAnalyzer,
  onOpenFeatureTiles,
  onReplaySpectacles,
  onReturnToCampus,
}: CluleyDashboardStageProps) {
  const { isMotionDisabled } = useAccessibility();

  const shellRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const bg2Ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);
  const fruitRef = useRef<HTMLDivElement>(null);
  const tinRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLButtonElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const countRef = useRef<HTMLButtonElement>(null);

  const mintRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mintFloatRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const seedRefs = useRef<(HTMLDivElement | null)[]>([]);
  const seedFloatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pxRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [curIndex, setCurIndex] = useState(0);
  const [presetIndex, setPresetIndex] = useState(0);
  const [customUrl, setCustomUrl] = useState('');
  const [editingCustomUrl, setEditingCustomUrl] = useState(false);

  const [savedScans, setSavedScans] = useState<SavedScanEntry[]>([]);
  const [archiveError, setArchiveError] = useState('');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [workspaceDrawerOpen, setWorkspaceDrawerOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<TokenDetail | null>(null);

  const [headDisplayModule, setHeadDisplayModule] = useState(MODULES[0]);

  const busyRef = useRef(false);
  const curRef = useRef(0);
  const pendingRevealRef = useRef(false);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const fitStateRef = useRef({ scale: 1, artS: 1, mobile: false, artX: 0, artY: 0, artW: 1344 });

  const activeModule = MODULES[curIndex];
  const activeTargetUrl =
    editingCustomUrl && customUrl.trim() ? customUrl.trim() : SAMPLE_PRESETS[presetIndex].url;
  const activeTargetLabel =
    editingCustomUrl && customUrl.trim()
      ? customUrl.trim().replace(/^https?:\/\//i, '')
      : SAMPLE_PRESETS[presetIndex].label;

  const burstPath = (() => {
    let d = '';
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2;
      const r = k % 2 ? 43 : 51;
      d +=
        (k ? 'L' : 'M') +
        (Math.cos(a) * r).toFixed(1) +
        ' ' +
        (Math.sin(a) * r).toFixed(1);
    }
    return d + 'Z';
  })();

  useEffect(() => {
    let active = true;
    fetch('/api/scans')
      .then((r) => {
        if (!r.ok) {
          throw new Error(`Archive unavailable (${r.status})`);
        }
        return r.json();
      })
      .then((data) => {
        if (active && Array.isArray(data?.scans)) {
          setSavedScans(data.scans);
          setArchiveError('');
        }
      })
      .catch((err) => {
        if (active) {
          setArchiveError(
            err instanceof Error ? err.message : 'Unable to reach scan archive.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const fitStage = useCallback(() => {
    const stage = stageRef.current;
    const art = artRef.current;
    const head = headRef.current;
    if (!stage || !art || !head) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const mobile = W / H < 0.8 || W < 560;
    const rootEl = document.documentElement;
    rootEl.classList.toggle('cluley-m', mobile);
    if (mobile) rootEl.classList.remove('cluley-nonav');

    let scale = 1;
    let artS = 1;
    let artX = 0;
    let artY = 0;
    let artW = 1344;

    if (mobile) {
      const Dw = Math.max(400, (760 * W) / H);
      scale = W / Dw;
      const Hs = H / scale;
      stage.style.width = `${Dw}px`;
      stage.style.height = `${Hs}px`;
      stage.style.transform = `scale(${scale})`;
      artW = Dw;

      const bottom = Hs - 280;
      artS = Math.max(0.36, Math.min(0.54, (bottom - 360) / 466));
      artX = Dw + 6 - 1240 * artS;
      artY = bottom - 835 * artS;
      art.style.transform = `translate(${artX}px, ${artY}px) scale(${artS})`;
    } else {
      const Wd = Math.max(900, (752 * W) / H);
      scale = Math.min(H / 752, W / Wd);
      const Ws = Math.min(W / scale, 1560);
      const Hs = H / scale;
      const x = (W - Ws * scale) / 2;
      stage.style.width = `${Ws}px`;
      stage.style.height = `${Hs}px`;
      stage.style.transform = `translate(${x}px, 0px) scale(${scale})`;
      rootEl.classList.toggle('cluley-nonav', Ws < 1130);
      artS = Math.min(1, (Ws - 527) / 592);
      artX = Ws - 81 - 1263 * artS;
      artY = Hs - 752 * artS;
      art.style.transform = `translate(${artX}px, ${artY}px) scale(${artS})`;
    }

    fitStateRef.current = { scale, artS, mobile, artX, artY, artW };

    const lns = [...head.querySelectorAll<HTMLElement>('.ln')];
    if (!mobile) {
      head.style.fontSize = `${138 / artS}px`;
      head.style.left = `${(60 - artX) / artS}px`;
      head.style.top = `${(158 - artY) / artS}px`;
    } else if (lns.length) {
      head.style.fontSize = `${94 / artS}px`;
      const maxW = Math.max(...lns.map((l) => l.offsetLeft + l.offsetWidth)) * artS;
      const fs = Math.min(110, (94 * (artW - 60)) / Math.max(maxW, 1));
      head.style.fontSize = `${fs / artS}px`;
      head.style.left = `${(24 - artX) / artS}px`;
      head.style.top = `${(156 - artY) / artS}px`;
    }
  }, []);

  useEffect(() => {
    fitStage();
    window.addEventListener('resize', fitStage);
    return () => {
      window.removeEventListener('resize', fitStage);
      document.documentElement.classList.remove('cluley-m', 'cluley-nonav');
    };
  }, [fitStage, headDisplayModule]);

  const tlIn = useCallback(
    (first = false) => {
      const chars = headRef.current
        ? [...headRef.current.querySelectorAll<HTMLElement>('.ch')]
        : [];
      if (isMotionDisabled) {
        gsap.set(
          [
            lidRef.current,
            splashRef.current,
            fruitRef.current,
            badgeRef.current,
            descRef.current,
            numRef.current,
            ...chars,
            ...mintRefs.current,
            ...seedRefs.current,
          ].filter(Boolean),
          { clearProps: 'transform,opacity,clipPath' }
        );
        return Promise.resolve();
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } });
      activeTlRef.current = tl;

      tl.fromTo(
        lidRef.current,
        { x: -115, y: -22, rotation: first ? -34 : 0 },
        { x: 0, y: 0, rotation: 0, duration: 0.88, ease: 'back.out(1.6)' },
        0
      );

      tl.fromTo(
        splashRef.current,
        { clipPath: 'circle(0% at 97% 88%)', scale: 0.86 },
        { clipPath: 'circle(150% at 97% 88%)', scale: 1, duration: 1.0, ease: 'power2.out' },
        0.08
      );

      mintRefs.current.forEach((node, i) => {
        if (!node) return;
        const slot = MINT_SLOTS[i];
        const cx = slot.x + slot.w / 2;
        const cy = slot.y + slot.h / 2;
        tl.fromTo(
          node,
          {
            x: HUB_MOUTH.x - cx,
            y: HUB_MOUTH.y - cy,
            scale: 0.25,
            rotation: -140 - i * 24,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.9 + i * 0.03,
            ease: 'back.out(1.25)',
          },
          0.14 + i * 0.045
        );
      });

      seedRefs.current.forEach((node, i) => {
        if (!node) return;
        tl.fromTo(
          node,
          { scale: 0, rotation: -180 },
          { scale: 1, rotation: 0, duration: 0.75, ease: 'back.out(2)' },
          0.32 + i * 0.05
        );
      });

      tl.fromTo(
        fruitRef.current,
        { scale: 0, rotation: -55, x: 110, y: 170, opacity: 0 },
        { scale: 1, rotation: 0, x: 0, y: 0, opacity: 1, duration: 0.95, ease: 'back.out(1.5)' },
        0.2
      );

      if (chars.length) {
        tl.fromTo(
          chars,
          { yPercent: 115, rotation: 9 },
          { yPercent: 0, rotation: 0, duration: 0.78, stagger: 0.032, ease: 'power4.out' },
          0.12
        );
      }

      tl.fromTo(
        badgeRef.current,
        { scale: 0, rotation: -180 },
        { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(2.2)' },
        0.5
      );

      tl.fromTo(
        [descRef.current, numRef.current],
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06 },
        0.28
      );

      return new Promise<void>((res) => tl.eventCallback('onComplete', res));
    },
    [isMotionDisabled]
  );

  const tlOut = useCallback(() => {
    if (isMotionDisabled) return Promise.resolve();
    const chars = headRef.current
      ? [...headRef.current.querySelectorAll<HTMLElement>('.ch')]
      : [];

    const tl = gsap.timeline({ defaults: { ease: 'power3.in', force3D: true } });
    activeTlRef.current = tl;

    mintRefs.current.forEach((node, i) => {
      if (!node) return;
      const slot = MINT_SLOTS[i];
      const cx = slot.x + slot.w / 2;
      const cy = slot.y + slot.h / 2;
      const k = MINT_SLOTS.length - 1 - i;
      tl.to(
        node,
        {
          x: HUB_MOUTH.x - cx,
          y: HUB_MOUTH.y - cy,
          scale: 0.25,
          rotation: 120,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
        },
        k * 0.02
      );
    });

    seedRefs.current.forEach((node) => {
      if (node) tl.to(node, { scale: 0, duration: 0.24 }, 0);
    });

    tl.to(
      splashRef.current,
      { clipPath: 'circle(0% at 97% 88%)', scale: 0.9, duration: 0.46, ease: 'power2.in' },
      0.04
    );
    tl.to(
      fruitRef.current,
      { scale: 0, rotation: 55, x: 110, y: 170, opacity: 0, duration: 0.4 },
      0.02
    );
    if (chars.length) {
      tl.to(chars, { yPercent: -115, rotation: -6, duration: 0.36, stagger: 0.016 }, 0);
    }
    tl.to(badgeRef.current, { scale: 0, rotation: 150, duration: 0.32 }, 0);
    tl.to([descRef.current, numRef.current], { y: -12, opacity: 0, duration: 0.24 }, 0);
    tl.to(lidRef.current, { x: -115, y: -22, duration: 0.4, ease: 'power3.inOut' }, 0.14);

    return new Promise<void>((res) => tl.eventCallback('onComplete', res));
  }, [isMotionDisabled]);

  const go = useCallback(
    async (rawNext: number) => {
      const next = (rawNext + MODULES.length) % MODULES.length;
      if (busyRef.current || next === curRef.current) return;
      busyRef.current = true;
      setSelectedToken(null);

      const f = MODULES[next];
      const bg = bgRef.current;
      const bg2 = bg2Ref.current;

      if (isMotionDisabled) {
        curRef.current = next;
        setCurIndex(next);
        setHeadDisplayModule(f);
        if (bg) {
          bg.style.setProperty('--c1', f.c1);
          bg.style.setProperty('--c2', f.c2);
        }
        busyRef.current = false;
        return;
      }

      await tlOut();

      if (bg2 && bg && artRef.current) {
        bg2.style.setProperty('--c1', f.c1);
        bg2.style.setProperty('--c2', f.c2);
        const r = artRef.current.getBoundingClientRect();
        const k = fitStateRef.current.scale * fitStateRef.current.artS;
        const ox = r.left + (797 - 110 + 200) * k;
        const oy = r.top + (381 - 20 + 200) * k;
        const R =
          Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy)) +
          40;

        gsap.fromTo(
          bg2,
          { clipPath: `circle(0px at ${ox}px ${oy}px)` },
          {
            clipPath: `circle(${R}px at ${ox}px ${oy}px)`,
            duration: 0.85,
            ease: 'power2.inOut',
            onComplete: () => {
              bg.style.setProperty('--c1', f.c1);
              bg.style.setProperty('--c2', f.c2);
              gsap.set(bg2, { clipPath: `circle(0px at ${ox}px ${oy}px)` });
            },
          }
        );
      }

      await new Promise<void>((res) => {
        gsap
          .timeline({ onComplete: res })
          .to(lidRef.current, { rotation: 180, scale: 0.94, duration: 0.26, ease: 'power2.in' })
          .add(() => {
            curRef.current = next;
            pendingRevealRef.current = true;
            setCurIndex(next);
            setHeadDisplayModule(f);
          })
          .to(lidRef.current, { rotation: 360, scale: 1, duration: 0.32, ease: 'power2.out' })
          .set(lidRef.current, { rotation: 0 });
      });

      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      fitStage();
      await tlIn(false);
      busyRef.current = false;
    },
    [fitStage, isMotionDisabled, tlIn, tlOut]
  );

  useLayoutEffect(() => {
    if (!pendingRevealRef.current || isMotionDisabled || !headRef.current) return;
    pendingRevealRef.current = false;
    const chars = headRef.current.querySelectorAll<HTMLElement>('.ch');
    if (chars.length) {
      gsap.set(chars, { yPercent: 115, rotation: 9, force3D: true });
    }
  }, [headDisplayModule, isMotionDisabled]);

  useEffect(() => {
    let mounted = true;
    const bg = bgRef.current;
    const art = artRef.current;
    if (bg) {
      bg.style.setProperty('--c1', MODULES[0].c1);
      bg.style.setProperty('--c2', MODULES[0].c2);
    }

    if (art && !isMotionDisabled) {
      art.style.visibility = 'hidden';
    }

    const readyPromise = document.fonts?.ready ?? Promise.resolve();
    readyPromise.then(() => {
      if (!mounted) return;
      if (art) art.style.visibility = '';
      fitStage();
      tlIn(true);
    });

    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const onPointerMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onTick = (time: number) => {
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;

      if (!isMotionDisabled) {
        const pointerActive =
          Math.abs(mx) > 0.0002 || Math.abs(my) > 0.0002 || Math.abs(tx - mx) > 0.0002;
        if (pointerActive) {
          for (let i = 0; i < pxRefs.current.length; i++) {
            const node = pxRefs.current[i];
            if (!node) continue;
            const d = Number(node.dataset.d || 10);
            node.style.transform = `translate3d(${(-mx * d * 2).toFixed(2)}px, ${(-my * d * 1.4).toFixed(2)}px, 0)`;
          }
        }

        for (let i = 0; i < mintFloatRefs.current.length; i++) {
          const node = mintFloatRefs.current[i];
          if (!node) continue;
          const amp = 5 + (i % 3) * 2.4;
          const sp = 0.72 + (i % 4) * 0.14;
          const a = time * sp + i * 1.7;
          node.style.transform = `translate3d(${(Math.cos(a * 0.8) * amp * 0.5).toFixed(2)}px, ${(Math.sin(a) * amp).toFixed(2)}px, 0) rotate(${(Math.sin(a * 0.7) * 4.5).toFixed(2)}deg)`;
        }

        for (let i = 0; i < seedFloatRefs.current.length; i++) {
          const node = seedFloatRefs.current[i];
          if (!node) continue;
          const a = time * 1.1 + i * 2.3;
          node.style.transform = `translate3d(${(Math.cos(a * 0.8) * 3.5).toFixed(2)}px, ${(Math.sin(a) * 6).toFixed(2)}px, 0) rotate(${(Math.sin(a * 0.7) * 12).toFixed(2)}deg)`;
        }

        if (fruitRef.current?.firstElementChild) {
          const elChild = fruitRef.current.firstElementChild as HTMLElement;
          const a = time * 0.55 + 1.2;
          elChild.style.transform = `translate3d(${(Math.cos(a * 0.8) * 4).toFixed(2)}px, ${(Math.sin(a) * 7).toFixed(2)}px, 0) rotate(${(Math.sin(a * 0.7) * 3.5).toFixed(2)}deg)`;
        }
      }
    };

    gsap.ticker.add(onTick);

    return () => {
      mounted = false;
      gsap.ticker.remove(onTick);
      window.removeEventListener('pointermove', onPointerMove);
      activeTlRef.current?.kill();
    };
  }, [fitStage, isMotionDisabled, tlIn]);

  useEffect(() => {
    const anyModal = savedDrawerOpen || workspaceDrawerOpen || Boolean(selectedToken);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && anyModal) {
        setSavedDrawerOpen(false);
        setWorkspaceDrawerOpen(false);
        setSelectedToken(null);
        return;
      }
      if (anyModal || editingCustomUrl) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(curRef.current + 1);
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(curRef.current - 1);
    };

    let wheelAcc = 0;
    let wheelT = 0;
    const onWheel = (e: WheelEvent) => {
      if (anyModal) return;
      const now = performance.now();
      if (now - wheelT > 300) wheelAcc = 0;
      wheelT = now;
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) > 65 && !busyRef.current) {
        go(curRef.current + Math.sign(wheelAcc));
        wheelAcc = 0;
      }
    };

    let touchStart: [number, number] | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (!anyModal && e.touches[0]) {
        touchStart = [e.touches[0].clientX, e.touches[0].clientY];
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStart || !e.changedTouches[0] || anyModal) return;
      const dx = e.changedTouches[0].clientX - touchStart[0];
      const dy = e.changedTouches[0].clientY - touchStart[1];
      const dist = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      const target = e.target as HTMLElement | null;
      if (Math.abs(dist) > 50 && !target?.closest('button, a, input')) {
        go(curRef.current + (dist < 0 ? 1 : -1));
      }
      touchStart = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [editingCustomUrl, go, savedDrawerOpen, selectedToken, workspaceDrawerOpen]);

  const handleHeadPointerOver = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (isMotionDisabled || busyRef.current) return;
    const ch = (e.target as HTMLElement).closest('.ch');
    if (ch) {
      gsap.fromTo(
        ch,
        { scaleY: 0.78, scaleX: 1.12 },
        { scaleY: 1, scaleX: 1, duration: 0.85, ease: 'elastic.out(1, 0.35)', transformOrigin: '50% 100%' }
      );
    }
  };

  const handleLidTap = () => {
    if (isMotionDisabled || busyRef.current) return;
    gsap.fromTo(lidRef.current, { rotation: -5 }, { rotation: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.25)' });
    mintRefs.current.forEach((node, i) => {
      if (!node) return;
      gsap.fromTo(
        node,
        { y: -20 - (i % 3) * 8, rotation: (i % 2 ? 1 : -1) * 14 },
        { y: 0, rotation: 0, duration: 1.0, ease: 'elastic.out(1, 0.4)', delay: i * 0.02 }
      );
    });
  };

  const handleTokenInspect = (code: string, idx: number) => {
    const entry = TOKEN_DICTIONARY[code];
    const info: TokenDetail = entry
      ? { code, ...entry }
      : {
          code,
          token: code,
          wcagTitle: `WCAG 2.2 AA Criterion (${code})`,
          explanation: `Evaluates public websites for ${code} compliance in real Chromium scans.`,
          actionLabel: `Inspect ${code} Findings →`,
          targetTab: activeModule.targetTab,
          targetCategory: activeModule.targetCategory,
        };
    setSelectedToken(info);
    const btn = mintFloatRefs.current[idx];
    if (btn && !isMotionDisabled) {
      gsap.fromTo(btn, { scale: 1.24 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.35)' });
    }
  };

  const handleScanFlyAndLaunch = (
    autoScan = true,
    urlOverride?: string,
    tabOverride?: DashboardLaunchTab,
    categoryOverride?: CategoryFilter
  ) => {
    const targetUrl = urlOverride ?? activeTargetUrl;
    const targetTab = tabOverride ?? activeModule.targetTab;
    const targetCategory = categoryOverride ?? 'All';

    if (isMotionDisabled || !addBtnRef.current || !countRef.current) {
      onLaunchAnalyzer({
        tab: targetTab,
        categoryFilter: targetCategory,
        presetUrl: targetUrl,
        autoScan,
      });
      return;
    }

    const fromRect = addBtnRef.current.getBoundingClientRect();
    const toRect = countRef.current.getBoundingClientRect();
    const fx = fromRect.left + fromRect.width / 2;
    const fy = fromRect.top + fromRect.height / 2;
    const tx = toRect.left + toRect.width / 2;
    const ty = toRect.top + toRect.height / 2;

    for (let k = 0; k < 5; k++) {
      const chip = document.createElement('div');
      chip.className = 'cluley-fly';
      chip.textContent = activeModule.tokens[k % activeModule.tokens.length];
      chip.style.cssText =
        'padding:6px 12px;border-radius:999px;background:#1d4ed8;color:#ffffff;font:800 11px/1 "Plus Jakarta Sans",sans-serif;box-shadow:0 8px 20px rgba(15,23,42,0.22)';
      document.body.appendChild(chip);

      gsap
        .timeline({ delay: k * 0.06, onComplete: () => chip.remove() })
        .fromTo(
          chip,
          { x: fx - 40 + k * 14, y: fy - 14, scale: 0.4, opacity: 0 },
          { opacity: 1, scale: 1, duration: 0.14 }
        )
        .to(chip, { x: tx - 20, duration: 0.65, ease: 'power1.inOut' }, 0)
        .to(chip, { y: ty - 14, duration: 0.65, ease: 'back.in(1.1)' }, 0)
        .to(chip, { rotation: 360, scale: 0.4, duration: 0.65, ease: 'power1.in' }, 0);
    }

    gsap.delayedCall(0.68, () => {
      onLaunchAnalyzer({
        tab: targetTab,
        categoryFilter: targetCategory,
        presetUrl: targetUrl,
        autoScan,
      });
    });
  };

  return (
    <div
      ref={shellRef}
      className="cluley-shell"
      role="region"
      aria-label="Digital Accessibility Evaluation Pocket Tin Hero"
    >
      <div ref={bgRef} className="cluley-bg" />
      <div ref={bg2Ref} className="cluley-bg2" />
      <div className="cluley-grain" />

      <main ref={stageRef} className="cluley-stage">
        {/* Parallax & Animated Centerpiece Pocket Tin */}
        <div ref={artRef} className="cluley-art">
          {/* Luminous Daylight Halo */}
          <div
            ref={(el) => {
              pxRefs.current[0] = el;
            }}
            className="cluley-px"
            data-d="6"
          >
            <div
              ref={splashRef}
              className="cluley-abs"
              style={{ left: 80, top: 110, width: 840, height: 540, transformOrigin: '97% 88%' }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 840 540" className="h-full w-full">
                <defs>
                  <radialGradient id="auraGrad" cx="76%" cy="74%" r="68%">
                    <stop offset="0%" stopColor={activeModule.accent} stopOpacity="0.22" />
                    <stop offset="48%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="560" cy="340" rx="440" ry="260" fill="url(#auraGrad)" />
                <circle cx="640" cy="380" r="190" fill="none" stroke={activeModule.accent} strokeOpacity="0.25" strokeWidth="2" strokeDasharray="8 10" />
                <circle cx="640" cy="380" r="285" fill="none" stroke="#0f172a" strokeOpacity="0.1" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* Swapping Real Scene Photograph Medallion (Changes Smoothly Across 01..05) */}
          <div
            ref={(el) => {
              pxRefs.current[1] = el;
            }}
            className="cluley-px"
            data-d="18"
          >
            <div
              ref={fruitRef}
              className="cluley-abs"
              style={{ left: 598, top: 82, width: 228, height: 228 }}
            >
              <button
                type="button"
                onClick={() => setWorkspaceDrawerOpen(true)}
                aria-label={`${activeModule.photoTag}: inspect stage details`}
                className="group relative h-full w-full cursor-pointer overflow-hidden rounded-full border-[4px] border-white bg-white shadow-[0_22px_48px_rgba(15,23,42,0.22)] transition-transform duration-300 hover:scale-105 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#1d4ed8]"
              >
                <img
                  src={activeModule.photoSrc}
                  alt={activeModule.photoAlt}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0) 42%, rgba(15,23,42,0.82) 100%)',
                  }}
                />
                <span className="pointer-events-none absolute inset-x-3 bottom-3 rounded-full border border-white/40 bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0f172a]">
                  {activeModule.photoTag}
                </span>
              </button>
            </div>
          </div>

          {/* Floating Pastel Accents */}
          <div
            ref={(el) => {
              pxRefs.current[2] = el;
            }}
            className="cluley-px"
            data-d="12"
            aria-hidden="true"
          >
            {SEED_SLOTS.map((s, i) => (
              <div
                key={i}
                ref={(el) => {
                  seedRefs.current[i] = el;
                }}
                className="cluley-abs"
                style={{ left: s.x, top: s.y, width: s.w, height: s.h }}
              >
                <div
                  ref={(el) => {
                    seedFloatRefs.current[i] = el;
                  }}
                  className="h-full w-full rounded-full border border-white/80 bg-white/55 shadow-sm"
                />
              </div>
            ))}
          </div>

          {/* Tilted Light-Studio Hero Display Headline */}
          <div
            ref={(el) => {
              pxRefs.current[3] = el;
            }}
            className="cluley-px"
            data-d="-5"
          >
            <h1
              ref={headRef}
              onPointerOver={handleHeadPointerOver}
              className="cluley-head"
              style={{ color: '#0f172a' }}
            >
              {headDisplayModule.lines.map((line, lineIdx) => (
                <span key={`${headDisplayModule.id}-${lineIdx}`} className="ln">
                  {[...line].map((ch, ci) => (
                    <span key={ci} className="ch">
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          {/* 10 Erupting Interactive Porcelain WCAG Tokens */}
          <div>
            {MINT_SLOTS.map((slot, i) => {
              const code = activeModule.tokens[i];
              return (
                <div
                  key={i}
                  ref={(el) => {
                    pxRefs.current[4 + i] = el;
                  }}
                  className="cluley-px"
                  data-d={10 + i * 2.5}
                >
                  <div
                    ref={(el) => {
                      mintRefs.current[i] = el;
                    }}
                    className="cluley-abs"
                    style={{ left: slot.x, top: slot.y, width: slot.w, height: slot.h }}
                  >
                    <button
                      ref={(el) => {
                        mintFloatRefs.current[i] = el;
                      }}
                      type="button"
                      onClick={() => handleTokenInspect(code, i)}
                      aria-label={`Inspect WCAG rule ${code}`}
                      className="cluley-token-btn flex items-center justify-center rounded-2xl border border-slate-900/15 bg-white/95 px-2 font-display text-xs font-extrabold tracking-wider text-[#0f172a] shadow-[0_12px_26px_rgba(15,23,42,0.14)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#1d4ed8]"
                    >
                      {code}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3D Brushed Metallic Open Pocket Tin Base */}
          <div
            ref={(el) => {
              pxRefs.current[14] = el;
            }}
            className="cluley-px"
            data-d="9"
          >
            <div
              ref={tinRef}
              onClick={() => setWorkspaceDrawerOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setWorkspaceDrawerOpen(true);
                }
              }}
              aria-label="Open pocket audit tin checklist"
              className="cluley-abs"
              style={{ left: 676, top: 368, width: 326, height: 364 }}
            >
              <div className="cluley-tin-body">
                <div className="cluley-tin-cavity flex flex-col justify-between p-5 text-[#0f172a]">
                  <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-widest text-[#1d4ed8]">
                    <span>WCAG 2.2 AA TIN</span>
                    <span>50 CHECKS</span>
                  </div>

                  {/* Clean Porcelain Audit Cards inside Recessed Silver Tin Cavity */}
                  <div className="my-3 space-y-2.5">
                    <div className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-bold text-[#0f172a] shadow-sm">
                      {activeModule.lines.join(' ')} · Active
                    </div>
                    <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-[#1e3a8a]">
                      axe-core 4.10 · Live Chrome
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#065f46]">
                      Inspect {activeModule.shortTab} Kit →
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900/10 pt-2.5 text-xs text-[#334155]">
                    <span className="font-bold">{activeModule.shortTab} Module</span>
                    <span className="font-semibold text-[#1d4ed8]">Open Tray</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Sliding Anodized Enamel Pocket Tin Lid */}
          <div
            ref={(el) => {
              pxRefs.current[15] = el;
            }}
            className="cluley-px"
            data-d="14"
          >
            <div
              ref={lidRef}
              onClick={handleLidTap}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleLidTap();
                }
              }}
              aria-label="Tap metallic tin lid to bounce WCAG tokens"
              className="cluley-abs cluley-lid"
              style={{ left: 828, top: 416, width: 320, height: 320 }}
            >
              <div className="cluley-tin-lid">
                <div
                  className="cluley-tin-lid-face flex flex-col items-center justify-center p-5 text-center"
                  style={{ background: activeModule.lidGrad }}
                >
                  <div
                    className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rotate-45 bg-gradient-to-b from-white/30 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/75 bg-white/20 shadow-[inset_0_2px_10px_rgba(255,255,255,0.35),0_10px_24px_rgba(15,23,42,0.22)]">
                    <svg viewBox="0 0 24 24" fill="none" className="h-11 w-11 text-white">
                      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
                      <path d="m16.5 16.5 4 4" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="relative z-10 mt-4 font-display text-lg font-extrabold uppercase tracking-[0.14em] text-white">
                    WCAG 2.2 · TIN
                  </p>
                  <p className="relative z-10 mt-1 text-xs font-semibold tracking-wide text-white/95">
                    Tap lid to rattle tokens
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 32-Point Starburst Seal */}
          <div
            ref={(el) => {
              pxRefs.current[16] = el;
            }}
            className="cluley-px"
            data-d="22"
          >
            <button
              ref={badgeRef}
              type="button"
              onClick={() => setWorkspaceDrawerOpen(true)}
              aria-label={`Open ${activeModule.badge.join(' ')} compliance summary`}
              className="cluley-abs cluley-badge"
            >
              <svg viewBox="-52 -52 104 104" width="100%" height="100%" aria-hidden="true">
                <path d={burstPath} fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.2" />
              </svg>
              <div className="cluley-badgeTx">
                {activeModule.badge[0]}
                <br />
                {activeModule.badge[1]}
              </div>
            </button>
          </div>
        </div>

        {/* TOP BAR UI */}
        <a
          href="#spectacles"
          onClick={(e) => {
            e.preventDefault();
            onReplaySpectacles();
          }}
          className="cluley-logo"
          aria-label="Replay 3D spectacles portal introduction"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d4ed8] text-xs font-bold not-italic text-white shadow-sm">
            AA
          </span>
          <span>A11Y · AUDIT</span>
        </a>

        <nav className="cluley-nav" aria-label="Dashboard workspace views">
          {[
            { label: 'Scanner', action: () => onLaunchAnalyzer({ tab: 'dashboard', categoryFilter: 'All', presetUrl: activeTargetUrl, autoScan: false }) },
            { label: '6 Feature Tiles', action: onOpenFeatureTiles },
            { label: 'Detailed Report', action: () => onLaunchAnalyzer({ tab: 'report', categoryFilter: 'All', presetUrl: activeTargetUrl, autoScan: false }) },
            { label: 'Improve Code', action: () => onLaunchAnalyzer({ tab: 'improve', categoryFilter: 'All', presetUrl: activeTargetUrl, autoScan: false }) },
            { label: 'Optical Focus', action: onReturnToCampus },
          ].map((item, i) => (
            <button
              key={item.label}
              type="button"
              className={i === 0 ? 'on' : ''}
              onClick={item.action}
            >
              {item.label}
              <svg viewBox="0 0 68 7" preserveAspectRatio="none" aria-hidden="true">
                <path d="M1 4c5-5 8 5 13 0s8 5 13 0 8 5 13 0 8 5 13 0 8 5 13 0" />
              </svg>
            </button>
          ))}
        </nav>

        <button
          ref={countRef}
          type="button"
          className="cluley-mytin"
          aria-label="View saved accessibility audits"
          onClick={() => setSavedDrawerOpen(true)}
        >
          <span>Saved Audits</span>
          <b>{savedScans.length}</b>
        </button>

        {/* Top-Left Dimension Counter Label */}
        <div className="cluley-label">
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <path d="M9 0l1.6 5.1L15.4 2.6 12.9 7.4 18 9l-5.1 1.6 2.5 4.8-4.8-2.5L9 18l-1.6-5.1-4.8 2.5 2.5-4.8L0 9l5.1-1.6L2.6 2.6l4.8 2.5z" />
          </svg>
          <span>Digital Accessibility Evaluation</span>
          <i aria-hidden="true" />
          <span className="num">
            <span ref={numRef}>{`0${curIndex + 1} / 05`}</span>
          </span>
        </div>

        {/* Bottom-Left Module Description + Interactive Drawer CTA */}
        <div className="cluley-desc">
          <p ref={descRef}>{activeModule.desc}</p>
          <button type="button" onClick={() => setWorkspaceDrawerOpen(true)}>
            <u>Inspect {activeModule.lines.join(' ')} Kit</u>
            <span aria-hidden="true">+</span>
          </button>
        </div>

        {/* Bottom-Left Target URL Switcher + Custom URL Toggle + Launch Scan CTA */}
        <div className="cluley-ctrl">
          <div className="cluley-preset" aria-label="Target URL selector">
            <button
              type="button"
              aria-label="Previous target URL preset"
              onClick={() => {
                setEditingCustomUrl(false);
                setPresetIndex((p) => (p - 1 + SAMPLE_PRESETS.length) % SAMPLE_PRESETS.length);
              }}
            >
              ‹
            </button>

            {editingCustomUrl ? (
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleScanFlyAndLaunch(true);
                  }
                }}
                placeholder="https://example.gov"
                aria-label="Enter custom website URL to scan"
                className="w-36 bg-transparent px-1 text-center text-xs font-bold text-[#0f172a] placeholder:text-slate-500 focus:outline-none sm:w-44"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingCustomUrl(true)}
                title="Click to enter custom website URL"
                className="min-w-[132px] truncate px-1 text-center text-xs font-bold text-[#0f172a] hover:text-[#1d4ed8] sm:text-sm"
              >
                {activeTargetLabel}
              </button>
            )}

            <button
              type="button"
              aria-label="Next target URL preset"
              onClick={() => {
                setEditingCustomUrl(false);
                setPresetIndex((p) => (p + 1) % SAMPLE_PRESETS.length);
              }}
            >
              ›
            </button>
          </div>

          <button
            ref={addBtnRef}
            type="button"
            id="cluley-run-scan-btn"
            className="cluley-add"
            onClick={() => handleScanFlyAndLaunch(true)}
          >
            <span>Scan Website</span>
            <i aria-hidden="true" />
            <span>Live WCAG</span>
          </button>
        </div>

        {/* Right Side Vertical Module Selector (01..05 + Up/Down Arrows) */}
        <button
          type="button"
          className="cluley-arr up"
          aria-label="Previous evaluation stage"
          onClick={() => go(curIndex - 1)}
        >
          <svg viewBox="0 0 18 18">
            <path d="M9 15V3M4 8l5-5 5 5" />
          </svg>
        </button>

        <div className="cluley-sel" role="tablist" aria-label="Select evaluation dimension">
          {MODULES.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={curIndex === idx}
              aria-label={`0${idx + 1} ${mod.lines.join(' ')}`}
              className={curIndex === idx ? 'on' : ''}
              onClick={() => go(idx)}
            >
              <span className="font-display text-xs font-extrabold tracking-wider">
                {`0${idx + 1}`}
              </span>
              <span
                className={`mt-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  curIndex === idx ? 'text-blue-100' : 'text-[#1d4ed8]'
                }`}
              >
                {mod.shortTab}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="cluley-arr dn"
          aria-label="Next evaluation stage"
          onClick={() => go(curIndex + 1)}
        >
          <svg viewBox="0 0 18 18">
            <path d="M9 3v12M4 10l5 5 5-5" />
          </svg>
        </button>
      </main>

      {/* Interactive Token Rule Inspector Modal (Decent Light Surface + Unique Action per Rule) */}
      {selectedToken && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="token-dialog-title"
          onClick={() => setSelectedToken(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-[0_28px_60px_rgba(15,23,42,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#1d4ed8]">
                  WCAG Criterion · {selectedToken.code}
                </p>
                <h2 id="token-dialog-title" className="mt-1 font-display text-xl font-bold text-[#0f172a]">
                  {selectedToken.token}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  {selectedToken.wcagTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedToken(null)}
                aria-label="Close rule details"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-lg text-[#0f172a] hover:border-[#1d4ed8] hover:bg-blue-50"
              >
                ×
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {selectedToken.explanation}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedToken(null)}
                className="min-h-[44px] rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0f172a] hover:border-slate-500"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = selectedToken;
                  setSelectedToken(null);
                  handleScanFlyAndLaunch(
                    true,
                    undefined,
                    chosen.targetTab,
                    chosen.targetCategory
                  );
                }}
                className="min-h-[44px] rounded-full bg-[#1d4ed8] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1e40af]"
              >
                {selectedToken.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Stage Breakdown & Photo Kit Modal (Decent Light Surface) */}
      {workspaceDrawerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kit-dialog-title"
          onClick={() => setWorkspaceDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-[0_28px_60px_rgba(15,23,42,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#1d4ed8]">
                  {`0${curIndex + 1} / 05 · ${activeModule.photoTag}`}
                </p>
                <h2 id="kit-dialog-title" className="mt-1 font-display text-2xl font-bold text-[#0f172a]">
                  {activeModule.lines.join(' ')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWorkspaceDrawerOpen(false)}
                aria-label="Close kit modal"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-lg text-[#0f172a] hover:border-[#1d4ed8] hover:bg-blue-50"
              >
                ×
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
              <img
                src={activeModule.photoSrc}
                alt={activeModule.photoAlt}
                className="h-44 w-full object-cover"
              />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {activeModule.ruleSummary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {activeModule.tokens.slice(0, 6).map((tk, idx) => (
                <button
                  key={tk}
                  type="button"
                  onClick={() => {
                    setWorkspaceDrawerOpen(false);
                    handleTokenInspect(tk, idx);
                  }}
                  className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white"
                >
                  {tk}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setWorkspaceDrawerOpen(false);
                  onLaunchAnalyzer({
                    tab: activeModule.targetTab,
                    categoryFilter: activeModule.targetCategory,
                    presetUrl: activeTargetUrl,
                    autoScan: false,
                  });
                }}
                className="min-h-[44px] rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0f172a] hover:border-[#1d4ed8]"
              >
                Browse {activeModule.shortTab} Workspace
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceDrawerOpen(false);
                  onOpenFeatureTiles();
                }}
                className="min-h-[44px] rounded-full border border-slate-300 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0f172a] hover:border-[#1d4ed8]"
              >
                6 Feature Tiles
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspaceDrawerOpen(false);
                  handleScanFlyAndLaunch(
                    true,
                    undefined,
                    activeModule.targetTab,
                    activeModule.targetCategory
                  );
                }}
                className="min-h-[44px] rounded-full bg-[#1d4ed8] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1e40af]"
              >
                {activeModule.kitActionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Saved Audits Drawer (Decent Light Surface) */}
      {savedDrawerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-audits-title"
          onClick={() => setSavedDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-[0_28px_60px_rgba(15,23,42,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#1d4ed8]">
                  Recent Evaluation Archive
                </p>
                <h2 id="saved-audits-title" className="mt-1 font-display text-2xl font-bold text-[#0f172a]">
                  Saved WCAG Audits ({savedScans.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                aria-label="Close saved audits dialog"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-lg text-[#0f172a] hover:border-[#1d4ed8] hover:bg-blue-50"
              >
                ×
              </button>
            </div>

            <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
              {archiveError && (
                <p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
                  {archiveError}
                </p>
              )}
              {savedScans.length === 0 ? (
                <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  No scans recorded yet in this session. Launch a live scan below!
                </p>
              ) : (
                savedScans.map((scan) => (
                  <button
                    key={scan.id}
                    type="button"
                    onClick={() => {
                      setSavedDrawerOpen(false);
                      onLaunchAnalyzer({
                        tab: 'dashboard',
                        categoryFilter: 'All',
                        presetUrl: scan.url,
                        autoScan: true,
                      });
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-[#1d4ed8] hover:bg-blue-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0f172a]">{scan.url}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {scan.scannedAt ? new Date(scan.scannedAt).toLocaleString() : 'Live WCAG Audit'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#1d4ed8] px-3 py-1 text-xs font-extrabold text-white">
                      {scan.score}/100
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSavedDrawerOpen(false);
                  onLaunchAnalyzer({
                    tab: 'dashboard',
                    categoryFilter: 'All',
                    presetUrl: activeTargetUrl,
                    autoScan: false,
                  });
                }}
                className="min-h-[44px] rounded-full bg-[#1d4ed8] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1e40af]"
              >
                Open Light Dashboard Workspace →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
