import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  downloadImprovedHtmlCopy,
  downloadImprovementsGuide,
  downloadReportCsv,
  downloadReportPdf,
  FullScanReport,
  ScanHistoryItem,
} from '../utils/reportExport';
import { useAccessibility } from '../context/AccessibilityContext';
import { AnimatedStatNumber } from './dashboard/AnimatedStatNumber';
import {
  CategoryFilter,
  DashboardNavTab,
  PROGRESS_STAGES,
  SAMPLE_TARGETS,
  SEVERITY_STYLE_DARK,
  SEVERITY_STYLE_LIGHT,
  SeverityFilter,
  WcagStandard,
} from './dashboard/DashboardTypes';
import { OverviewCharts } from './dashboard/OverviewCharts';

export type { CategoryFilter };

interface AccessibilityPlatformProps {
  initialTab?: 'dashboard' | 'report' | 'improve';
  initialUrl?: string;
  initialCategoryFilter?: CategoryFilter;
  autoScanOnMount?: boolean;
  onBackToHero: () => void;
  onBackToStage?: () => void;
  onReturnToCampus: () => void;
  onReplayPortal: () => void;
}

const TAB_META: Record<
  DashboardNavTab,
  { title: string; subtitle: string; badgeLabel?: string }
> = {
  dashboard: {
    title: 'Overview Dashboard',
    subtitle: 'Executive WCAG 2.2 AA metrics, live analytics, and recent audit activity',
  },
  scanner: {
    title: 'Website Scanner',
    subtitle: 'Inspect any live public website URL using Chromium and axe-core rules',
  },
  history: {
    title: 'Scan History',
    subtitle: 'Searchable archive of previously audited websites with scores and reports',
  },
  report: {
    title: 'Accessibility Issues',
    subtitle: 'Filterable WCAG findings with severity badges, DOM selectors, and explanations',
  },
  wcag: {
    title: 'WCAG Evaluation',
    subtitle: 'Category pass/fail breakdown, compliance pictograph, and automated rule checks',
  },
  improve: {
    title: 'AI Recommendations',
    subtitle: 'Contextual before-and-after code fixes and remediated HTML copy generation',
  },
  reports: {
    title: 'Reports & Exports',
    subtitle: 'Download executive PDFs with embedded bar graphs & pictographs, CSV, or Markdown guides',
  },
  settings: {
    title: 'Dashboard Settings',
    subtitle: 'Evaluation defaults, frosted backdrop appearance, and accessibility preferences',
  },
};

export function AccessibilityPlatform({
  initialTab = 'dashboard',
  initialUrl,
  initialCategoryFilter = 'All',
  autoScanOnMount = false,
  onBackToHero,
  onBackToStage,
  onReturnToCampus,
  onReplayPortal,
}: AccessibilityPlatformProps) {
  const {
    prefs,
    isMotionDisabled,
    setTheme,
    setTextScale,
    toggleHighContrast,
    toggleReduceMotion,
    toggleDyslexicFont,
    resetPreferences,
  } = useAccessibility();
  const isLight = prefs.theme === 'light';
  const severityStyles = isLight ? SEVERITY_STYLE_LIGHT : SEVERITY_STYLE_DARK;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const viewContainerRef = useRef<HTMLDivElement>(null);
  const statsGridRef = useRef<HTMLDivElement>(null);
  const hasAutoScannedRef = useRef(false);

  // Navigation & shell UI state
  const [activeTab, setActiveTab] = useState<DashboardNavTab>(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [subtleBackdropMotion, setSubtleBackdropMotion] = useState(true);

  // Scanner controls state
  const [urlInput, setUrlInput] = useState(
    initialUrl || '/sample-sites/city-permits.html'
  );
  const [wcagStandard, setWcagStandard] = useState<WcagStandard>('wcag22aa');
  const [viewportPreset, setViewportPreset] = useState<'desktop' | 'mobile'>('desktop');
  const [isScanning, setIsScanning] = useState(false);
  const [completedStage, setCompletedStage] = useState(0);
  const [stageDetail, setStageDetail] = useState('');
  const [selectedPipelineStage, setSelectedPipelineStage] = useState<number | null>(null);
  const [scanError, setScanError] = useState('');
  const [statusMessage, setStatusMessage] = useState(
    'Accessibility Studio ready. Enter a public website URL or select a preset portal.'
  );

  // Report & History state
  const [report, setReport] = useState<FullScanReport | null>(null);
  const [recentScans, setRecentScans] = useState<ScanHistoryItem[]>([]);
  const [exportNotice, setExportNotice] = useState('');
  const [activityLog, setActivityLog] = useState<
    { id: string; time: string; message: string }[]
  >([]);

  // Filter & detail state
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(initialCategoryFilter);
  const [expandedIssues, setExpandedIssues] = useState<Record<string, boolean>>({});
  const [expandedPassedId, setExpandedPassedId] = useState<string | null>(null);
  const [copiedIssueId, setCopiedIssueId] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState('');
  const [historyBandFilter, setHistoryBandFilter] = useState<'all' | 'low' | 'mid' | 'high'>('all');
  const [historyPage, setHistoryPage] = useState(1);

  const pushActivity = (message: string) => {
    setActivityLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        message,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const fetchRecentScans = async () => {
    try {
      const res = await fetch('/api/scans');
      if (!res.ok) {
        setStatusMessage(`Saved scan archive unavailable (HTTP ${res.status}).`);
        return;
      }
      const data = await res.json();
      if (Array.isArray(data.scans)) {
        setRecentScans(data.scans);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch saved scan history.';
      setStatusMessage(`History sync paused: ${msg}`);
    }
  };

  // GSAP subtle entrance animation for tab transitions
  useEffect(() => {
    if (!viewContainerRef.current || isMotionDisabled) return;
    const tween = gsap.fromTo(
      viewContainerRef.current,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        ease: 'power2.out',
        force3D: true,
        clearProps: 'transform',
      }
    );
    return () => {
      tween.kill();
    };
  }, [activeTab, report?.id, isMotionDisabled]);

  // GSAP subtle stagger on Overview KPI cards when entering Dashboard
  useEffect(() => {
    if (activeTab !== 'dashboard' || !statsGridRef.current || isMotionDisabled) return;
    const cards = statsGridRef.current.querySelectorAll('.kpi-glass-card');
    if (!cards.length) return;
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 14, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.42,
        stagger: 0.055,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform',
      }
    );
    return () => {
      tween.kill();
    };
  }, [activeTab, report?.id, isMotionDisabled]);

  useEffect(() => {
    headingRef.current?.focus();
    fetchRecentScans();
    if (autoScanOnMount && !hasAutoScannedRef.current) {
      hasAutoScannedRef.current = true;
      void executeScan(initialUrl || '/sample-sites/city-permits.html');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setHistoryPage(1);
  }, [historySearch, historyBandFilter]);

  const loadPreviousReport = async (scanId: string, nextTab: DashboardNavTab = 'dashboard') => {
    try {
      setScanError('');
      const res = await fetch(`/api/scans/${encodeURIComponent(scanId)}`);
      if (!res.ok) {
        setScanError('Could not load saved report details.');
        return;
      }
      const data = await res.json();
      if (data?.report) {
        setReport(data.report);
        setUrlInput(data.report.url);
        setActiveTab(nextTab);
        setExpandedIssues(data.report.issues[0] ? { [data.report.issues[0].id]: true } : {});
        setStatusMessage(`Loaded saved audit report for ${data.report.url}.`);
        pushActivity(`Loaded saved scan for ${data.report.url} (${data.report.overallScore}/100)`);
      }
    } catch {
      setScanError('Failed to retrieve previous scan report.');
    }
  };

  const executeScan = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setScanError('Please enter a public website URL to scan.');
      return;
    }

    setIsScanning(true);
    setScanError('');
    setCompletedStage(0);
    setStageDetail('Connecting to SSRF-protected WCAG 2.2 AA scanner...');
    setStatusMessage(`Scanning ${trimmed} (${wcagStandard.toUpperCase()})...`);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: trimmed,
          standard: wcagStandard,
          viewport: viewportPreset,
        }),
      });

      if (!res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const errJson = await res.json();
        throw new Error(errJson.error || `Server returned HTTP ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response unavailable in this browser.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let finalResult: FullScanReport | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;
          const evt = JSON.parse(line);
          if (evt.type === 'progress') {
            setCompletedStage(Number(evt.stageIndex) || 0);
            setStageDetail(evt.detail || evt.label || '');
          } else if (evt.type === 'error') {
            throw new Error(evt.error || 'Audit failed.');
          } else if (evt.type === 'result' && evt.report) {
            finalResult = evt.report;
          }
        }
      }

      if (finalResult) {
        setReport(finalResult);
        setCompletedStage(7);
        setExpandedIssues(
          finalResult.issues[0] ? { [finalResult.issues[0].id]: true } : {}
        );
        setSeverityFilter('All');
        setCategoryFilter(hasAutoScannedRef.current ? initialCategoryFilter : 'All');
        if (!hasAutoScannedRef.current) {
          setActiveTab('dashboard');
        }
        setStatusMessage(
          `Completed audit for ${finalResult.url}: score ${finalResult.overallScore}/100 with ${finalResult.totalIssues} detected issues.`
        );
        pushActivity(
          `Completed scan for ${finalResult.url} — Score ${finalResult.overallScore}/100`
        );
        await fetchRecentScans();
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to complete the website accessibility audit.';
      setScanError(msg);
      setStatusMessage(`Scan stopped: ${msg}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isScanning) {
      executeScan(urlInput);
    }
  };

  const handleQuickSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (/^https?:\/\//i.test(q) || q.startsWith('/sample-sites/')) {
      setUrlInput(q);
      setActiveTab('scanner');
      void executeScan(q);
      return;
    }
    setHistorySearch(q);
    setActiveTab('history');
  };

  const handleExportFeedback = async (label: string, runner: () => void | Promise<void>) => {
    try {
      await runner();
      setExportNotice(`${label} downloaded cleanly.`);
      setStatusMessage(`${label} generated and downloaded.`);
      pushActivity(`Exported ${label}`);
      window.setTimeout(() => setExportNotice(''), 3200);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Download could not complete.';
      setScanError(msg);
    }
  };

  const toggleExpandIssue = (id: string) => {
    setExpandedIssues((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIssueId(id);
      setStatusMessage('Copied recommended accessible code snippet to clipboard.');
      window.setTimeout(() => setCopiedIssueId(null), 2200);
    } catch {
      setStatusMessage('Clipboard write blocked; please select and copy code manually.');
    }
  };

  const filteredIssues = useMemo(() => {
    if (!report) return [];
    return report.issues.filter((item) => {
      const matchSev = severityFilter === 'All' || item.severity === severityFilter;
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      return matchSev && matchCat;
    });
  }, [report, severityFilter, categoryFilter]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return recentScans.filter((item) => {
      const matchesQ =
        !q ||
        item.url.toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q);
      const matchesBand =
        historyBandFilter === 'all' ||
        (historyBandFilter === 'low' && item.overallScore < 60) ||
        (historyBandFilter === 'mid' && item.overallScore >= 60 && item.overallScore < 85) ||
        (historyBandFilter === 'high' && item.overallScore >= 85);
      return matchesQ && matchesBand;
    });
  }, [recentScans, historySearch, historyBandFilter]);

  const PAGE_SIZE = 8;
  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * PAGE_SIZE;
    return filteredHistory.slice(start, start + PAGE_SIZE);
  }, [filteredHistory, historyPage]);

  // Compute real historical deltas ONLY when backend history actually has prior entries
  const historicalTrends = useMemo(() => {
    const prevScan = recentScans.length >= 2 ? recentScans[1] : null;
    const activeSameUrlPrior =
      report &&
      recentScans.find(
        (s) => s.url === report.url && s.id !== report.id
      );

    const scoreDelta =
      report && prevScan ? report.overallScore - prevScan.overallScore : null;
    const issueDelta =
      report && prevScan ? report.totalIssues - prevScan.totalIssues : null;
    const resolvedVsPriorSameUrl =
      report && activeSameUrlPrior
        ? Math.max(0, activeSameUrlPrior.totalIssues - report.totalIssues)
        : null;

    return {
      scoreDelta,
      issueDelta,
      resolvedVsPriorSameUrl,
    };
  }, [report, recentScans]);

  // Score Ring metrics
  const scoreRing = useMemo(() => {
    const score = report?.overallScore ?? 0;
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset =
      circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
    const tier =
      score >= 85
        ? {
            label: 'High Conformance',
            color: '#0d9488',
            pill: isLight
              ? 'border-teal-200 bg-teal-50/95 text-teal-800'
              : 'border-teal-500/40 bg-teal-950/70 text-teal-300',
          }
        : score >= 60
        ? {
            label: 'Moderate Compliance',
            color: '#d97706',
            pill: isLight
              ? 'border-amber-200 bg-amber-50/95 text-amber-800'
              : 'border-amber-500/40 bg-amber-950/70 text-amber-300',
          }
        : {
            label: 'Needs Remediation',
            color: '#dc2626',
            pill: isLight
              ? 'border-rose-200 bg-rose-50/95 text-rose-700'
              : 'border-rose-500/40 bg-rose-950/70 text-rose-300',
          };
    return { radius, circumference, strokeDashoffset, tier };
  }, [report?.overallScore, isLight]);

  const progressPercent = isScanning
    ? Math.max(12, Math.round((completedStage / 7) * 100))
    : completedStage >= 7
    ? 100
    : 0;

  // Consistent frosted glass classes
  const glassCardClass = isLight
    ? 'border border-white/80 bg-white/82 backdrop-blur-md ring-1 ring-slate-900/[0.06] shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
    : 'border border-slate-700/60 bg-slate-900/75 backdrop-blur-md ring-1 ring-white/[0.05] shadow-[0_12px_36px_rgba(0,0,0,0.42)]';

  const glassSubClass = isLight
    ? 'border border-slate-200/80 bg-white/70 backdrop-blur-sm'
    : 'border border-slate-700/60 bg-slate-950/55 backdrop-blur-sm';

  const sidebarItems: {
    id: DashboardNavTab;
    buttonId: string;
    label: string;
    badge?: string;
    icon: JSX.Element;
  }[] = [
    {
      id: 'dashboard',
      buttonId: 'tab-btn-dashboard',
      label: 'Overview',
      badge: report ? `${report.overallScore}` : undefined,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'scanner',
      buttonId: 'tab-btn-scanner',
      label: 'Website Scanner',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      ),
    },
    {
      id: 'history',
      buttonId: 'tab-btn-history',
      label: 'Scan History',
      badge: `${recentScans.length}`,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      ),
    },
    {
      id: 'report',
      buttonId: 'tab-btn-report',
      label: 'Accessibility Issues',
      badge: report ? `${report.totalIssues}` : undefined,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
    },
    {
      id: 'wcag',
      buttonId: 'tab-btn-wcag',
      label: 'WCAG Evaluation',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 'improve',
      buttonId: 'tab-btn-improve',
      label: 'AI Recommendations',
      badge: report && report.issues.length > 0 ? `${report.issues.length}` : undefined,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ),
    },
    {
      id: 'reports',
      buttonId: 'tab-btn-reports',
      label: 'Reports',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <polyline points="9 15 12 18 15 15" />
        </svg>
      ),
    },
    {
      id: 'settings',
      buttonId: 'tab-btn-settings',
      label: 'Settings',
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
  ];

  const handleSelectNav = (tab: DashboardNavTab) => {
    setActiveTab(tab);
    setMobileDrawerOpen(false);
    setNotificationsOpen(false);
  };

  const renderScanningPanel = (compact = false) => (
    <section
      aria-labelledby={compact ? 'scanner-bar-heading' : 'scanner-panel-heading'}
      className={`rounded-2xl p-5 transition-all duration-300 ${glassCardClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1e3a8a] to-[#0d9488] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
              Live WCAG 2.2 AA Scanner
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isLight
                  ? 'border-cyan-200 bg-cyan-50/90 text-teal-800'
                  : 'border-cyan-500/35 bg-cyan-950/60 text-cyan-300'
              }`}
            >
              Optical Focus Engine
            </span>
          </div>
          <h2
            id={compact ? 'scanner-bar-heading' : 'scanner-panel-heading'}
            className="mt-2 font-display text-lg font-bold tracking-tight sm:text-xl"
          >
            Evaluate Any Public Website URL
          </h2>
        </div>

        {/* Scan configuration selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="wcag-standard-select" className="sr-only">
            WCAG Evaluation Standard
          </label>
          <select
            id="wcag-standard-select"
            value={wcagStandard}
            onChange={(e) => setWcagStandard(e.target.value as WcagStandard)}
            className={`touch-target rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              isLight
                ? 'border-slate-200 bg-white/90 text-slate-700'
                : 'border-slate-700 bg-slate-900/90 text-slate-200'
            }`}
          >
            <option value="wcag22aa">WCAG 2.2 Level AA</option>
            <option value="wcag21aa">WCAG 2.1 Level AA</option>
            <option value="wcag22aa-best">WCAG 2.2 AA + Best Practices</option>
          </select>

          <div
            role="group"
            aria-label="Viewport audit preset"
            className={`inline-flex rounded-xl border p-0.5 ${
              isLight ? 'border-slate-200 bg-slate-100/80' : 'border-slate-700 bg-slate-900'
            }`}
          >
            {(['desktop', 'mobile'] as const).map((vp) => (
              <button
                key={vp}
                type="button"
                aria-pressed={viewportPreset === vp}
                onClick={() => setViewportPreset(vp)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                  viewportPreset === vp
                    ? 'bg-[#1d4ed8] text-white shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {vp}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row" noValidate>
        <label htmlFor="analyzer-url-input" className="sr-only">
          Target Public Website URL
        </label>
        <div className="relative flex-1">
          <span
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[var(--text-muted)]"
            aria-hidden="true"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </span>
          <input
            id="analyzer-url-input"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Enter website URL (https://example.com)"
            disabled={isScanning}
            className={`touch-target w-full rounded-xl border py-2.5 pl-10 pr-4 font-mono text-xs transition focus:outline-none sm:text-sm ${
              isLight
                ? 'border-slate-300/90 bg-white/95 text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                : 'border-slate-700 bg-slate-950/80 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400'
            }`}
          />
        </div>
        <button
          type="submit"
          id="scan-website-btn"
          disabled={isScanning}
          className="touch-target inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1e40af] to-[#0f766e] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isScanning && (
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden="true"
            />
          )}
          <span>{isScanning ? 'Scanning…' : 'Scan Website'}</span>
        </button>
      </form>

      {/* Preset Sample Portals */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold text-[var(--text-muted)]">Presets:</span>
        {SAMPLE_TARGETS.map((sample) => {
          const isSelected = urlInput.trim() === sample.url;
          return (
            <button
              key={sample.url}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setUrlInput(sample.url);
                if (!isScanning) executeScan(sample.url);
              }}
              title={sample.note}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                isSelected
                  ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                  : isLight
                  ? 'border-slate-200/90 bg-white/75 text-slate-700 hover:border-blue-400 hover:text-blue-700'
                  : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
              }`}
            >
              {sample.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Live Progress Track & Clickable 7-Stage Stepper */}
      {(isScanning || completedStage > 0) && (
        <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">
              {stageDetail || statusMessage}
            </span>
            <span className="font-mono font-bold text-[#1d4ed8] dark:text-cyan-300">
              {completedStage}/7 stages ({progressPercent}%)
            </span>
          </div>
          <div
            className={`h-2 w-full overflow-hidden rounded-full ${
              isLight ? 'bg-slate-200/80' : 'bg-slate-800'
            }`}
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Live accessibility scan progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#0d9488] to-[#06b6d4] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
            {PROGRESS_STAGES.map((st) => {
              const done = completedStage >= st.index;
              const active = isScanning && completedStage === st.index - 1;
              const selected = selectedPipelineStage === st.index;
              return (
                <li key={st.index}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setSelectedPipelineStage((cur) => (cur === st.index ? null : st.index))
                    }
                    className={`touch-target flex w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition ${
                      selected
                        ? 'border-[#1d4ed8] bg-blue-50/90 font-semibold text-blue-900 dark:bg-slate-800 dark:text-cyan-200'
                        : done
                        ? isLight
                          ? 'border-teal-200 bg-teal-50/70 text-teal-950 hover:border-teal-400'
                          : 'border-teal-600/40 bg-slate-900/90 text-teal-200'
                        : active
                        ? isLight
                          ? 'border-blue-400 bg-blue-50 text-blue-900'
                          : 'border-cyan-400 bg-slate-800'
                        : isLight
                        ? 'border-slate-200/80 bg-white/70 text-slate-500'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400'
                    }`}
                  >
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                        done
                          ? 'bg-teal-600 text-white'
                          : active
                          ? 'bg-[#1d4ed8] text-white'
                          : isLight
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {done ? '✓' : st.index}
                    </span>
                    <span className="truncate">{st.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {selectedPipelineStage !== null && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs ${glassSubClass}`}
            >
              <div>
                <strong className="text-[#1d4ed8] dark:text-cyan-300">
                  Stage {selectedPipelineStage}:{' '}
                  {PROGRESS_STAGES[selectedPipelineStage - 1]?.label}
                </strong>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {PROGRESS_STAGES[selectedPipelineStage - 1]?.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const target =
                    PROGRESS_STAGES[selectedPipelineStage - 1]?.targetTab ?? 'dashboard';
                  setActiveTab(target);
                }}
                className="rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e40af]"
              >
                Open Related View →
              </button>
            </div>
          )}
        </div>
      )}

      {scanError && (
        <div
          role="alert"
          className={`mt-4 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            isLight
              ? 'border-rose-200 bg-rose-50/95 text-rose-800'
              : 'border-rose-500/60 bg-rose-950/75 text-rose-100'
          }`}
        >
          <strong className="block font-bold">Scan Could Not Complete:</strong>
          {scanError}
        </div>
      )}
    </section>
  );

  return (
    <div
      className={`relative min-h-screen font-sans ${
        isLight ? 'bg-[#eef4fb] text-[#0f172a]' : 'bg-[#070b14] text-slate-100'
      }`}
    >
      {/* Full-Viewport Fixed Subtle Blurred Photograph + Frosted Gradient Wash */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/accessibility-workspace.jpg"
          alt=""
          className={`h-full w-full scale-[1.06] object-cover object-center blur-[10px] transition-transform duration-1000 ${
            subtleBackdropMotion && !isMotionDisabled ? 'brightness-100' : 'brightness-95'
          }`}
        />
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            background: isLight
              ? 'linear-gradient(135deg, rgba(244, 248, 255, 0.84) 0%, rgba(232, 242, 254, 0.75) 50%, rgba(238, 250, 249, 0.86) 100%)'
              : 'linear-gradient(135deg, rgba(9, 14, 28, 0.88) 0%, rgba(15, 23, 42, 0.80) 50%, rgba(8, 20, 32, 0.90) 100%)',
          }}
        />
      </div>

      {/* Skip links */}
      <nav aria-label="Skip links" className="skip-links">
        <a href="#analyzer-url-input" className="skip-link">
          Skip to Website URL Scanner
        </a>
        <a href="#scan-results-area" className="skip-link">
          Skip to Dashboard Analytics &amp; Reports
        </a>
      </nav>

      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Responsive Shell: Glass Sidebar + Glass Workspace */}
      <div className="relative z-10 flex min-h-screen">
        {/* LEFT GLASSMORPHISM SIDEBAR */}
        <aside
          aria-label="Dashboard navigation sidebar"
          className={`fixed inset-y-0 left-0 z-50 flex flex-col justify-between transition-[width,transform] duration-300 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-screen ${
            mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${sidebarCollapsed ? 'w-64 lg:w-[78px]' : 'w-64'} ${
            isLight
              ? 'border-r border-white/80 bg-white/80 backdrop-blur-xl ring-1 ring-slate-900/[0.05] shadow-[4px_0_28px_rgba(15,23,42,0.06)]'
              : 'border-r border-slate-700/60 bg-slate-900/82 backdrop-blur-xl shadow-[4px_0_32px_rgba(0,0,0,0.45)]'
          }`}
        >
          <div className="flex flex-col gap-5 overflow-y-auto p-4">
            {/* Project Logo & Collapse Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1e40af] to-[#0d9488] font-display text-xs font-extrabold text-white shadow-sm"
                  aria-hidden="true"
                >
                  AA
                </span>
                {!sidebarCollapsed && (
                  <div className="min-w-0 leading-tight">
                    <div className="truncate font-display text-sm font-bold tracking-tight">
                      Accessibility Studio
                    </div>
                    <div className="truncate text-[11px] font-medium text-[var(--text-muted)]">
                      Public Web WCAG 2.2 AA
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs transition lg:inline-flex ${
                  isLight
                    ? 'border-slate-200 bg-white/80 text-slate-600 hover:bg-white'
                    : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {sidebarCollapsed ? '»' : '«'}
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-sm font-bold lg:hidden"
              >
                ✕
              </button>
            </div>

            {/* 8 Required Sidebar Navigation Tabs */}
            <nav aria-label="Platform workspace tabs" className="space-y-1">
              {sidebarItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    id={item.buttonId}
                    aria-pressed={isActive}
                    title={sidebarCollapsed ? item.label : undefined}
                    onClick={() => handleSelectNav(item.id)}
                    className={`touch-target group relative flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#1e40af] to-[#0f766e] text-white shadow-sm'
                        : isLight
                        ? 'text-slate-700 hover:bg-white/90 hover:text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && item.badge !== undefined && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : isLight
                            ? 'bg-slate-200/75 text-slate-700'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Drawer Quick Search / URL Bar */}
            <form onSubmit={(e) => { handleQuickSearchSubmit(e); setMobileDrawerOpen(false); }} className="lg:hidden">
              <label htmlFor="drawer-quick-search" className="sr-only">
                Search history or scan URL
              </label>
              <input
                id="drawer-quick-search"
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search history or URL…"
                className={`touch-target w-full rounded-xl border px-3 py-2 text-xs ${
                  isLight
                    ? 'border-slate-200 bg-white/90 text-slate-800 placeholder:text-slate-400'
                    : 'border-slate-700 bg-slate-950/80 text-slate-100 placeholder:text-slate-500'
                }`}
              />
            </form>
          </div>

          {/* Sidebar Footer: Experience Controls */}
          <div className="space-y-1.5 border-t border-[var(--border-subtle)] p-4">
            <button
              type="button"
              id="back-to-hero-btn"
              onClick={onBackToHero}
              title="Back to Product Hero"
              className={`touch-target flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition lg:justify-start ${
                isLight
                  ? 'border-slate-200/80 bg-white/75 text-slate-700 hover:border-blue-400 hover:text-blue-700'
                  : 'border-slate-700 bg-slate-800/75 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <span aria-hidden="true">←</span>
              {!sidebarCollapsed && <span>Back to Product Hero</span>}
            </button>

            {onBackToStage && !sidebarCollapsed && (
              <button
                type="button"
                id="back-to-stage-btn"
                onClick={onBackToStage}
                className={`touch-target flex w-full items-center rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  isLight
                    ? 'border-slate-200/80 bg-white/60 text-slate-600 hover:bg-white'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                Dashboard Stage
              </button>
            )}

            <div className={sidebarCollapsed ? 'grid grid-cols-1 gap-1.5' : 'grid grid-cols-2 gap-1.5'}>
              <button
                type="button"
                id="return-to-campus-btn"
                onClick={onReturnToCampus}
                title="Optical Focus Reveal"
                aria-label="Open Optical Focus reveal screen"
                className={`touch-target rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                  isLight
                    ? 'border-slate-200/80 bg-white/60 text-slate-600 hover:bg-white'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {sidebarCollapsed ? '◎' : 'Optical Focus'}
              </button>
              <button
                type="button"
                onClick={onReplayPortal}
                title="Replay 3D Spectacles Portal"
                aria-label="Replay 3D Spectacles Portal"
                className={`touch-target rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                  isLight
                    ? 'border-slate-200/80 bg-white/60 text-slate-600 hover:bg-white'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {sidebarCollapsed ? '👓' : '3D Lens'}
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT CONTENT WORKSPACE */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Glass Navigation Bar */}
          <header
            className={`sticky top-0 z-30 border-b px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8 ${
              isLight
                ? 'border-white/80 bg-white/75 shadow-[0_1px_8px_rgba(15,23,42,0.04)]'
                : 'border-slate-800/80 bg-slate-900/75'
            }`}
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
              {/* Mobile Drawer Toggle + Dynamic Page Title */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Open navigation drawer"
                  aria-expanded={mobileDrawerOpen}
                  className={`touch-target inline-flex items-center justify-center rounded-xl border p-2 lg:hidden ${
                    isLight
                      ? 'border-slate-200 bg-white text-slate-700'
                      : 'border-slate-700 bg-slate-800 text-slate-200'
                  }`}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                </button>
                <div>
                  <h1
                    id="analyzer-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-lg font-bold tracking-tight focus:outline-none sm:text-xl"
                  >
                    {TAB_META[activeTab].title}
                  </h1>
                  <p className="hidden text-xs text-[var(--text-muted)] sm:block">
                    {TAB_META[activeTab].subtitle}
                  </p>
                </div>
              </div>

              {/* Quick Search + Notifications + Settings Shortcut + Profile Avatar */}
              <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={handleQuickSearchSubmit} className="relative hidden md:block">
                  <label htmlFor="top-quick-search" className="sr-only">
                    Quick search history or paste URL to scan
                  </label>
                  <input
                    id="top-quick-search"
                    type="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search scans or paste URL…"
                    className={`w-56 rounded-xl border py-1.5 pl-3 pr-3 text-xs transition focus:w-64 focus:outline-none ${
                      isLight
                        ? 'border-slate-200/90 bg-white/85 text-slate-800 placeholder:text-slate-400 focus:border-blue-500'
                        : 'border-slate-700 bg-slate-950/75 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400'
                    }`}
                  />
                </form>

                {/* Real Activity Notifications Popover */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Toggle audit notifications"
                    aria-expanded={notificationsOpen}
                    onClick={() => setNotificationsOpen((o) => !o)}
                    className={`touch-target relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      isLight
                        ? 'border-slate-200/90 bg-white/85 text-slate-700 hover:border-blue-400'
                        : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    {activityLog.length > 0 && (
                      <span
                        className="absolute right-2 top-2 h-2 w-2 rounded-full bg-teal-500"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {notificationsOpen && (
                    <div
                      role="region"
                      aria-label="Audit activity notifications"
                      className={`absolute right-0 mt-2 w-72 rounded-2xl p-4 text-xs shadow-xl ${glassCardClass}`}
                    >
                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                        <span className="font-display font-bold">Audit Activity</span>
                        <button
                          type="button"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          Close
                        </button>
                      </div>
                      {activityLog.length === 0 ? (
                        <p className="py-3 text-[var(--text-muted)]">
                          No recent events yet. Run a scan or export a report to see live audit activity.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {activityLog.map((act) => (
                            <li key={act.id} className="leading-snug">
                              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                                {act.time}{' '}
                              </span>
                              <span className="text-[var(--text-secondary)]">{act.message}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Settings Shortcut */}
                <button
                  type="button"
                  aria-label="Open dashboard settings"
                  onClick={() => handleSelectNav('settings')}
                  className={`touch-target inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                    isLight
                      ? 'border-slate-200/90 bg-white/85 text-slate-700 hover:border-blue-400'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.18V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0-1.18-2.82H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 1.18 2.82H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>

                {/* Audit Team Profile Pill */}
                <button
                  type="button"
                  onClick={() => handleSelectNav('settings')}
                  className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition ${
                    isLight
                      ? 'border-slate-200/90 bg-white/85 text-slate-800 hover:border-blue-400'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-[11px] font-bold text-white"
                    aria-hidden="true"
                  >
                    AL
                  </span>
                  <span className="hidden leading-tight sm:block">
                    <span className="block font-semibold">Audit Lead</span>
                    <span className="block text-[10px] text-[var(--text-muted)]">Public Web</span>
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Workspace Area */}
          <main
            id="analyzer-main"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 pt-6 focus:outline-none sm:px-6 lg:px-8"
          >
            {/* ARIA Polite Status Region */}
            <div role="status" aria-live="polite" className="sr-only">
              {statusMessage}
            </div>

            {exportNotice && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50/95 px-4 py-2.5 text-xs font-bold text-emerald-900 shadow-sm"
              >
                ✓ {exportNotice}
              </div>
            )}

            <div id="scan-results-area" ref={viewContainerRef} className="scroll-mt-28 space-y-6">
              {/* ============================================================
                  1. OVERVIEW DASHBOARD VIEW
                  ============================================================ */}
              {activeTab === 'dashboard' && (
                <>
                  {/* Website Scanning Command Card right inside Overview */}
                  {renderScanningPanel(true)}

                  {/* 5 Real Statistic Cards */}
                  <section aria-label="Accessibility overview statistics">
                    <div
                      ref={statsGridRef}
                      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
                    >
                      {/* 1. Total Websites Scanned */}
                      <button
                        type="button"
                        onClick={() => handleSelectNav('history')}
                        className={`kpi-glass-card touch-target flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${glassCardClass}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Websites Scanned
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/12 text-[#1d4ed8] dark:text-cyan-300">
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M2 12h20" />
                            </svg>
                          </span>
                        </div>
                        <div className="mt-2 font-display text-3xl font-extrabold">
                          <AnimatedStatNumber value={recentScans.length} />
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          Saved in archive →
                        </div>
                      </button>

                      {/* 2. Total Issues Detected */}
                      <button
                        type="button"
                        onClick={() => {
                          setSeverityFilter('All');
                          setCategoryFilter('All');
                          handleSelectNav('report');
                        }}
                        className={`kpi-glass-card touch-target flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${glassCardClass}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Total Issues
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300">
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="9" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                          </span>
                        </div>
                        <div className="mt-2 font-display text-3xl font-extrabold">
                          <AnimatedStatNumber value={report ? report.totalIssues : null} />
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {historicalTrends.issueDelta !== null
                            ? `${historicalTrends.issueDelta > 0 ? '+' : ''}${historicalTrends.issueDelta} vs prior scan`
                            : report
                            ? `${report.failedChecksCount} failed checks`
                            : 'Run scan to detect'}
                        </div>
                      </button>

                      {/* 3. Critical Issues */}
                      <button
                        type="button"
                        onClick={() => {
                          setSeverityFilter('Critical');
                          setCategoryFilter('All');
                          handleSelectNav('report');
                        }}
                        className={`kpi-glass-card touch-target flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${glassCardClass}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Critical Issues
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-300">
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            </svg>
                          </span>
                        </div>
                        <div className="mt-2 font-display text-3xl font-extrabold text-rose-600 dark:text-rose-400">
                          <AnimatedStatNumber
                            value={report ? report.severityCounts.Critical : null}
                          />
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {report
                            ? `${report.severityCounts.Serious} serious · Filter →`
                            : 'High-impact barriers'}
                        </div>
                      </button>

                      {/* 4. Accessibility Score + Ring */}
                      <button
                        type="button"
                        onClick={() => handleSelectNav('wcag')}
                        className={`kpi-glass-card touch-target flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${glassCardClass}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Overall Score
                          </span>
                          <svg className="h-7 w-7 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                            <circle
                              cx="60"
                              cy="60"
                              r={scoreRing.radius}
                              fill="none"
                              stroke={isLight ? '#e2e8f0' : '#1e293b'}
                              strokeWidth="12"
                            />
                            <circle
                              cx="60"
                              cy="60"
                              r={scoreRing.radius}
                              fill="none"
                              stroke={scoreRing.tier.color}
                              strokeWidth="12"
                              strokeLinecap="round"
                              strokeDasharray={scoreRing.circumference}
                              strokeDashoffset={report ? scoreRing.strokeDashoffset : scoreRing.circumference}
                            />
                          </svg>
                        </div>
                        <div className="mt-2 font-display text-3xl font-extrabold text-[#1d4ed8] dark:text-cyan-300">
                          <AnimatedStatNumber value={report ? report.overallScore : null} suffix="/100" />
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {historicalTrends.scoreDelta !== null
                            ? `${historicalTrends.scoreDelta >= 0 ? '+' : ''}${historicalTrends.scoreDelta} pts vs prior`
                            : report
                            ? scoreRing.tier.label
                            : 'Automated score'}
                        </div>
                      </button>

                      {/* 5. Passed Checks / Issues Resolved */}
                      <button
                        type="button"
                        onClick={() => handleSelectNav('improve')}
                        className={`kpi-glass-card touch-target flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${glassCardClass}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            {historicalTrends.resolvedVsPriorSameUrl !== null
                              ? 'Issues Resolved'
                              : 'Passed Rules'}
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/12 text-teal-600 dark:text-teal-300">
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                              <path d="m9 12 2 2 4-4" />
                              <circle cx="12" cy="12" r="9" />
                            </svg>
                          </span>
                        </div>
                        <div className="mt-2 font-display text-3xl font-extrabold text-teal-700 dark:text-teal-300">
                          <AnimatedStatNumber
                            value={
                              historicalTrends.resolvedVsPriorSameUrl !== null
                                ? historicalTrends.resolvedVsPriorSameUrl
                                : report
                                ? report.passedChecksCount
                                : null
                            }
                          />
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {historicalTrends.resolvedVsPriorSameUrl !== null
                            ? 'Resolved since prior scan'
                            : report
                            ? 'Verified automated checks'
                            : 'Requires audit run'}
                        </div>
                      </button>
                    </div>
                  </section>

                  {/* Audited Target Context Banner + Export Actions */}
                  {report && (
                    <section className={`rounded-2xl p-5 ${glassCardClass}`}>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-cyan-400">
                              Audited Target
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSelectNav('wcag')}
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition hover:brightness-95 ${scoreRing.tier.pill}`}
                            >
                              {scoreRing.tier.label}
                            </button>
                          </div>
                          <h3 className="mt-1 break-all font-mono text-base font-bold sm:text-lg">
                            {report.url}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                            <span>{new Date(report.scannedAt).toLocaleString()}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSeverityFilter('All');
                                setCategoryFilter('Structural Accessibility');
                                handleSelectNav('report');
                              }}
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:border-blue-400 ${glassSubClass}`}
                            >
                              Lang: <strong>{report.structureSummary.lang}</strong>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSeverityFilter('All');
                                setCategoryFilter('Structural Accessibility');
                                handleSelectNav('report');
                              }}
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:border-blue-400 ${glassSubClass}`}
                            >
                              Headings: <strong className="tabular-nums">{report.structureSummary.headingCount}</strong>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSeverityFilter('All');
                                setCategoryFilter('Keyboard Accessibility');
                                handleSelectNav('report');
                              }}
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:border-blue-400 ${glassSubClass}`}
                            >
                              Controls: <strong className="tabular-nums">{report.structureSummary.controlCount}</strong>
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            id="improve-accessibility-btn"
                            onClick={() => handleSelectNav('improve')}
                            className="touch-target rounded-xl bg-gradient-to-r from-[#1e40af] to-[#0f766e] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:brightness-110"
                          >
                            IMPROVE ACCESSIBILITY
                          </button>
                          <button
                            type="button"
                            id="download-pdf-btn"
                            onClick={() =>
                              void handleExportFeedback('Accessibility PDF Report', () =>
                                downloadReportPdf(report)
                              )
                            }
                            className={`touch-target rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${glassSubClass}`}
                          >
                            Download PDF
                          </button>
                          <button
                            type="button"
                            id="download-csv-btn"
                            onClick={() =>
                              void handleExportFeedback('CSV Issue Spreadsheet', () =>
                                downloadReportCsv(report)
                              )
                            }
                            className={`touch-target rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${glassSubClass}`}
                          >
                            Download CSV
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-[var(--text-muted)]">
                        {report.disclaimer}
                      </p>
                    </section>
                  )}

                  {/* Recharts Analytics + Score Trend + Compliance Pictograph */}
                  <OverviewCharts
                    report={report}
                    recentScans={recentScans}
                    isLight={isLight}
                    isMotionDisabled={isMotionDisabled}
                    glassCardClass={glassCardClass}
                    onInspectSeverity={(sev) => {
                      setSeverityFilter(sev);
                      setCategoryFilter('All');
                      handleSelectNav('report');
                    }}
                    onInspectCategory={(cat) => {
                      setSeverityFilter('All');
                      setCategoryFilter(cat);
                      handleSelectNav('report');
                    }}
                    onNavigateTab={handleSelectNav}
                  />

                  {/* Overview Grid: Recent Scans Table + Recent Accessibility Issues */}
                  <div className="grid gap-5 xl:grid-cols-2">
                    {/* Recent Scans Table Preview */}
                    <section className={`overflow-hidden rounded-2xl ${glassCardClass}`}>
                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
                        <div>
                          <h3 className="font-display text-base font-bold">Recent Scans</h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            Latest audited websites from backend store
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectNav('history')}
                          className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-cyan-400"
                        >
                          View All ({recentScans.length}) →
                        </button>
                      </div>

                      {recentScans.length === 0 ? (
                        <p className="p-6 text-center text-xs text-[var(--text-secondary)]">
                          No historical scans recorded yet.
                        </p>
                      ) : (
                        <>
                          {/* Mobile Stacked Touch Cards */}
                          <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
                            {recentScans.slice(0, 5).map((scan) => (
                              <li key={scan.id} className="space-y-2.5 p-4 text-xs">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="truncate font-mono font-bold">
                                      {scan.url}
                                    </div>
                                    <div className="text-[11px] text-[var(--text-muted)]">
                                      {new Date(scan.scannedAt).toLocaleDateString()} · {scan.totalIssues} issues ({scan.severityCounts?.Critical ?? 0} critical)
                                    </div>
                                  </div>
                                  <span className="shrink-0 font-display text-sm font-extrabold tabular-nums">
                                    {scan.overallScore}/100
                                  </span>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => loadPreviousReport(scan.id, 'report')}
                                    className="touch-target flex-1 rounded-lg bg-[#1d4ed8] px-3 py-2 text-xs font-semibold text-white"
                                  >
                                    View Report
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setUrlInput(scan.url);
                                      if (!isScanning) void executeScan(scan.url);
                                    }}
                                    className={`touch-target rounded-lg border px-3 py-2 text-xs font-semibold ${glassSubClass}`}
                                  >
                                    Re-Scan
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>

                          {/* Desktop Table */}
                          <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                              <thead>
                                <tr className="border-b border-[var(--border-subtle)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  <th className="px-4 py-2.5">Website URL</th>
                                  <th className="px-3 py-2.5">Score</th>
                                  <th className="px-3 py-2.5">Issues</th>
                                  <th className="px-3 py-2.5">Critical</th>
                                  <th className="px-4 py-2.5 text-right">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-subtle)]">
                                {recentScans.slice(0, 5).map((scan) => (
                                  <tr
                                    key={scan.id}
                                    className="transition hover:bg-blue-500/[0.04]"
                                  >
                                    <td className="px-4 py-3">
                                      <div className="max-w-[180px] truncate font-mono font-semibold">
                                        {scan.url}
                                      </div>
                                      <div className="text-[10px] text-[var(--text-muted)]">
                                        {new Date(scan.scannedAt).toLocaleDateString()}
                                      </div>
                                    </td>
                                    <td className="px-3 py-3 font-bold tabular-nums">
                                      {scan.overallScore}/100
                                    </td>
                                    <td className="px-3 py-3 tabular-nums">{scan.totalIssues}</td>
                                    <td className="px-3 py-3 font-bold tabular-nums text-rose-600 dark:text-rose-400">
                                      {scan.severityCounts?.Critical ?? 0}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      <button
                                        type="button"
                                        onClick={() => loadPreviousReport(scan.id, 'report')}
                                        className="rounded-lg bg-[#1d4ed8] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1e40af]"
                                      >
                                        View Report
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </section>

                    {/* Recent Accessibility Issues Preview */}
                    <section className={`overflow-hidden rounded-2xl ${glassCardClass}`}>
                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
                        <div>
                          <h3 className="font-display text-base font-bold">
                            Recent Accessibility Issues
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            Active findings requiring remediation
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectNav('report')}
                          className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-cyan-400"
                        >
                          All Issues →
                        </button>
                      </div>

                      {!report || report.issues.length === 0 ? (
                        <p className="p-6 text-center text-xs text-[var(--text-secondary)]">
                          {report
                            ? 'Zero automated WCAG issues detected on the active scan.'
                            : 'Scan a website to inspect element-level accessibility issues.'}
                        </p>
                      ) : (
                        <ul className="divide-y divide-[var(--border-subtle)]">
                          {report.issues.slice(0, 4).map((issue) => (
                            <li
                              key={issue.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-blue-500/[0.04]"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${severityStyles[issue.severity].pill}`}
                                  >
                                    <span aria-hidden="true">{severityStyles[issue.severity].symbol}</span>
                                    {issue.severity}
                                  </span>
                                  <span className="truncate font-display text-sm font-bold">
                                    {issue.title}
                                  </span>
                                </div>
                                <div className="mt-1 truncate text-xs text-[var(--text-muted)]">
                                  {issue.wcag} · <code>{issue.element}</code>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSeverityFilter('All');
                                  setCategoryFilter(issue.category);
                                  setExpandedIssues({ [issue.id]: true });
                                  handleSelectNav('report');
                                }}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${glassSubClass}`}
                              >
                                View Details
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                </>
              )}

              {/* ============================================================
                  2. DEDICATED WEBSITE SCANNER VIEW
                  ============================================================ */}
              {activeTab === 'scanner' && (
                <div className="space-y-6">
                  {renderScanningPanel(false)}
                  <section className={`rounded-2xl p-6 ${glassCardClass}`}>
                    <h3 className="font-display text-base font-bold">
                      Automated WCAG Verification Scope
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      Every live audit inspects computed CSS color contrast (4.5:1 normal / 3:1 large), semantic landmarks, heading hierarchy, form label associations, accessible names, keyboard focus outlines, and mobile reflow readiness.
                    </p>
                  </section>
                </div>
              )}

              {/* ============================================================
                  3. SCAN HISTORY ARCHIVE VIEW
                  ============================================================ */}
              {activeTab === 'history' && (
                <section
                  aria-labelledby="full-history-heading"
                  className={`rounded-2xl p-6 ${glassCardClass}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-cyan-400">
                        Evaluation Archive
                      </p>
                      <h2
                        id="full-history-heading"
                        className="scroll-mt-32 mt-1 font-display text-2xl font-bold"
                      >
                        History of Already Scanned Websites ({recentScans.length})
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="search"
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        placeholder="Filter URL or title…"
                        aria-label="Filter scan history by URL or title"
                        className={`touch-target rounded-xl border px-3.5 py-2 text-sm ${
                          isLight
                            ? 'border-slate-300 bg-white/90 text-slate-900 placeholder:text-slate-400'
                            : 'border-slate-700 bg-slate-950/80 text-slate-100 placeholder:text-slate-500'
                        }`}
                      />
                      <div
                        role="group"
                        aria-label="Filter history by score tier"
                        className={`flex flex-wrap gap-1 rounded-xl border p-1 ${glassSubClass}`}
                      >
                        {(
                          [
                            { id: 'all', label: 'All' },
                            { id: 'low', label: '< 60' },
                            { id: 'mid', label: '60–84' },
                            { id: 'high', label: '85+' },
                          ] as const
                        ).map((tier) => (
                          <button
                            key={tier.id}
                            type="button"
                            aria-pressed={historyBandFilter === tier.id}
                            onClick={() => setHistoryBandFilter(tier.id)}
                            className={`touch-target rounded-lg px-3 py-1 text-xs font-semibold transition ${
                              historyBandFilter === tier.id
                                ? 'bg-[#1d4ed8] text-white'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {tier.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {paginatedHistory.length === 0 ? (
                    <p className={`mt-6 rounded-xl border border-dashed p-8 text-center text-sm text-[var(--text-secondary)] ${glassSubClass}`}>
                      No scanned websites match this filter.
                    </p>
                  ) : (
                    <>
                      {/* Mobile Stacked Archive Cards */}
                      <div className="mt-5 space-y-3 md:hidden">
                        {paginatedHistory.map((item) => (
                          <article key={item.id} className={`rounded-xl p-4 ${glassSubClass}`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="truncate font-mono text-xs font-bold">
                                  {item.url}
                                </div>
                                <div className="truncate text-xs text-[var(--text-muted)]">
                                  {item.title || 'Public Web Document'}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  item.overallScore >= 85
                                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                                }`}
                              >
                                {item.overallScore}/100
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                              <span>{new Date(item.scannedAt).toLocaleDateString()}</span>
                              <span>{item.totalIssues} total issues</span>
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                {item.severityCounts?.Critical ?? 0} critical
                              </span>
                            </div>
                            <div className="mt-3 flex gap-2">
                              <button
                                type="button"
                                onClick={() => loadPreviousReport(item.id, 'dashboard')}
                                className="touch-target flex-1 rounded-lg bg-[#1d4ed8] px-3 py-2 text-xs font-semibold text-white"
                              >
                                View Report
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setUrlInput(item.url);
                                  if (!isScanning) void executeScan(item.url);
                                }}
                                className={`touch-target rounded-lg border px-3 py-2 text-xs font-semibold ${glassCardClass}`}
                              >
                                Re-Scan
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>

                      {/* Desktop Archive Table */}
                      <div className="mt-5 hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              <th className="py-3 pr-3">Website URL</th>
                              <th className="px-2.5 py-3">Scan Date</th>
                              <th className="px-2.5 py-3">Score</th>
                              <th className="px-2.5 py-3">Issues</th>
                              <th className="px-2.5 py-3">Critical</th>
                              <th className="px-2.5 py-3">Status</th>
                              <th className="py-3 pl-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {paginatedHistory.map((item) => (
                              <tr key={item.id} className="transition hover:bg-blue-500/[0.04]">
                                <td className="py-3 pr-3">
                                  <div className="max-w-[180px] truncate font-mono text-xs font-bold xl:max-w-[230px]">
                                    {item.url}
                                  </div>
                                  <div className="max-w-[180px] truncate text-xs text-[var(--text-muted)] xl:max-w-[230px]">
                                    {item.title || 'Public Web Document'}
                                  </div>
                                </td>
                                <td className="px-2.5 py-3 text-xs text-[var(--text-secondary)]">
                                  {new Date(item.scannedAt).toLocaleDateString()}
                                </td>
                                <td className="px-2.5 py-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-display font-bold tabular-nums">
                                      {item.overallScore}/100
                                    </span>
                                    <div
                                      className={`hidden h-2 w-14 overflow-hidden rounded-full xl:block ${
                                        isLight ? 'bg-slate-200' : 'bg-slate-700'
                                      }`}
                                    >
                                      <div
                                        className="h-full rounded-full"
                                        style={{
                                          width: `${item.overallScore}%`,
                                          backgroundColor:
                                            item.overallScore >= 85
                                              ? '#0d9488'
                                              : item.overallScore >= 60
                                              ? '#d97706'
                                              : '#dc2626',
                                        }}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="px-2.5 py-3 font-semibold tabular-nums">
                                  {item.totalIssues}
                                </td>
                                <td className="px-2.5 py-3 font-bold tabular-nums text-rose-600 dark:text-rose-400">
                                  {item.severityCounts?.Critical ?? 0}
                                </td>
                                <td className="px-2.5 py-3">
                                  <span
                                    className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                                      item.overallScore >= 85
                                        ? isLight
                                          ? 'border-teal-200 bg-teal-50 text-teal-800'
                                          : 'border-teal-500/40 bg-teal-950/60 text-teal-300'
                                        : isLight
                                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                                        : 'border-amber-500/40 bg-amber-950/60 text-amber-300'
                                    }`}
                                  >
                                    {item.overallScore >= 85 ? 'Compliant' : 'Needs Fix'}
                                  </span>
                                </td>
                                <td className="py-3 pl-2.5 text-right">
                                  <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => loadPreviousReport(item.id, 'dashboard')}
                                      className="touch-target rounded-lg bg-[#1d4ed8] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1e40af]"
                                    >
                                      View Report
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUrlInput(item.url);
                                        if (!isScanning) void executeScan(item.url);
                                      }}
                                      className={`touch-target rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${glassSubClass}`}
                                    >
                                      Re-Scan
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {totalHistoryPages > 1 && (
                        <div className="mt-4 flex items-center justify-between text-xs">
                          <span className="text-[var(--text-muted)]">
                            Page {historyPage} of {totalHistoryPages}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={historyPage <= 1}
                              onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                              className={`rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-45 ${glassSubClass}`}
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              disabled={historyPage >= totalHistoryPages}
                              onClick={() =>
                                setHistoryPage((p) => Math.min(totalHistoryPages, p + 1))
                              }
                              className={`rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-45 ${glassSubClass}`}
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </section>
              )}

              {/* ============================================================
                  4. ACCESSIBILITY ISSUES VIEW
                  ============================================================ */}
              {activeTab === 'report' && (
                <section className={`rounded-2xl p-6 ${glassCardClass}`}>
                  {!report ? (
                    <div className="py-8 text-center">
                      <h2 className="font-display text-xl font-bold">No Active Scan Loaded</h2>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Run an audit in Website Scanner or select a scan from Scan History.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('scanner')}
                        className="mt-4 rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold uppercase text-white"
                      >
                        Go to Website Scanner →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-xl font-bold">
                            Detected Accessibility Issues ({filteredIssues.length})
                          </h2>
                          <p className="text-xs text-[var(--text-muted)]">
                            Target: {report.url}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const next: Record<string, boolean> = {};
                              filteredIssues.forEach((i) => {
                                next[i.id] = true;
                              });
                              setExpandedIssues(next);
                            }}
                            className={`touch-target rounded-xl border px-3 py-2 text-xs font-semibold ${glassSubClass}`}
                          >
                            Expand All
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedIssues({})}
                            className={`touch-target rounded-xl border px-3 py-2 text-xs font-semibold ${glassSubClass}`}
                          >
                            Collapse All
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectNav('improve')}
                            className="touch-target rounded-xl bg-gradient-to-r from-[#1e40af] to-[#0f766e] px-4 py-2 text-xs font-bold text-white"
                          >
                            Open AI Recommendations →
                          </button>
                        </div>
                      </div>

                      {/* Filters */}
                      <div className="flex flex-wrap gap-3 border-y border-[var(--border-subtle)] py-4">
                        <div
                          role="group"
                          aria-label="Filter issues by severity"
                          className="flex flex-wrap gap-1.5"
                        >
                          {(['All', 'Critical', 'Serious', 'Moderate', 'Minor'] as const).map(
                            (sev) => (
                              <button
                                key={sev}
                                type="button"
                                aria-pressed={severityFilter === sev}
                                onClick={() => setSeverityFilter(sev)}
                                className={`touch-target rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                  severityFilter === sev
                                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                                    : glassSubClass
                                }`}
                              >
                                {sev}
                              </button>
                            )
                          )}
                        </div>

                        <div
                          role="group"
                          aria-label="Filter issues by category"
                          className="flex flex-wrap gap-1.5"
                        >
                          {(
                            [
                              'All',
                              'Visual Accessibility',
                              'Keyboard Accessibility',
                              'Screen Reader Accessibility',
                              'Structural Accessibility',
                            ] as const
                          ).map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              aria-pressed={categoryFilter === cat}
                              onClick={() => setCategoryFilter(cat)}
                              className={`touch-target rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                categoryFilter === cat
                                  ? 'border-teal-600 bg-teal-600 text-white'
                                  : glassSubClass
                              }`}
                            >
                              {cat === 'All' ? 'All Categories' : cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Accordion Issues */}
                      <div className="space-y-3">
                        {filteredIssues.length === 0 ? (
                          <p className={`rounded-xl p-6 text-sm text-[var(--text-secondary)] ${glassSubClass}`}>
                            No issues match the current filters.
                          </p>
                        ) : (
                          filteredIssues.map((issue) => {
                            const expanded = Boolean(expandedIssues[issue.id]);
                            return (
                              <article
                                key={issue.id}
                                className={`overflow-hidden rounded-xl ${glassSubClass}`}
                              >
                                <button
                                  type="button"
                                  aria-expanded={expanded}
                                  aria-controls={`issue-body-${issue.id}`}
                                  onClick={() => toggleExpandIssue(issue.id)}
                                  className="touch-target flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-blue-500/[0.04]"
                                >
                                  <div className="flex flex-wrap items-center gap-3">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${severityStyles[issue.severity].pill}`}
                                    >
                                      <span aria-hidden="true">{severityStyles[issue.severity].symbol}</span>
                                      {issue.severity}
                                    </span>
                                    <span className="font-display text-base font-bold">
                                      {issue.title}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                                    <span>{issue.wcag}</span>
                                    <span className="font-bold text-[#1d4ed8] dark:text-cyan-300">
                                      {expanded ? 'Hide Details −' : 'View Details +'}
                                    </span>
                                  </div>
                                </button>

                                {expanded && (
                                  <div
                                    id={`issue-body-${issue.id}`}
                                    className="space-y-4 border-t border-[var(--border-subtle)] px-5 py-5 text-sm"
                                  >
                                    <div className="grid gap-4 md:grid-cols-2">
                                      <div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1d4ed8] dark:text-cyan-400">
                                          Why It Affects Accessibility
                                        </h3>
                                        <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                                          {issue.why}
                                        </p>
                                      </div>
                                      <div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                                          Recommended Improvement
                                        </h3>
                                        <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                                          {issue.recommendation}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="text-xs text-[var(--text-muted)]">
                                      <strong>Category:</strong> {issue.category} ·{' '}
                                      <strong>Affected Element:</strong>{' '}
                                      <code className="font-mono text-[var(--text-primary)]">
                                        {issue.element}
                                      </code>
                                    </div>

                                    <div className="grid gap-4 lg:grid-cols-2">
                                      <div className="rounded-xl border border-rose-500/35 bg-[#0f172a] p-4">
                                        <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                                          Detected HTML / CSS Snippet
                                        </div>
                                        <pre className="mt-2 overflow-x-auto font-mono text-xs text-rose-100">
                                          <code>{issue.snippet || `Selector: ${issue.element}`}</code>
                                        </pre>
                                      </div>

                                      <div className="rounded-xl border border-teal-500/35 bg-[#0f172a] p-4">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                                            Corrected Code Example
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => handleCopyCode(issue.id, issue.afterCode)}
                                            className="rounded-lg border border-teal-400/50 bg-teal-950/80 px-2.5 py-1 text-[11px] font-bold text-teal-200 hover:bg-teal-900"
                                          >
                                            {copiedIssueId === issue.id ? 'Copied ✓' : 'Copy Code'}
                                          </button>
                                        </div>
                                        <pre className="mt-2 overflow-x-auto font-mono text-xs text-teal-100">
                                          <code>{issue.afterCode}</code>
                                        </pre>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </article>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* ============================================================
                  5. WCAG EVALUATION VIEW
                  ============================================================ */}
              {activeTab === 'wcag' && (
                <div className="space-y-6">
                  <OverviewCharts
                    report={report}
                    recentScans={recentScans}
                    isLight={isLight}
                    isMotionDisabled={isMotionDisabled}
                    glassCardClass={glassCardClass}
                    onInspectSeverity={(sev) => {
                      setSeverityFilter(sev);
                      setCategoryFilter('All');
                      handleSelectNav('report');
                    }}
                    onInspectCategory={(cat) => {
                      setSeverityFilter('All');
                      setCategoryFilter(cat);
                      handleSelectNav('report');
                    }}
                    onNavigateTab={handleSelectNav}
                  />

                  {report && (
                    <section className={`overflow-hidden rounded-2xl ${glassCardClass}`}>
                      <div className="border-b border-[var(--border-subtle)] px-5 py-4">
                        <h2 className="font-display text-lg font-bold">
                          Passed Automated WCAG Rules ({report.passedChecksCount})
                        </h2>
                        <p className="text-xs text-[var(--text-muted)]">
                          Click any verified rule to inspect automated coverage scope
                        </p>
                      </div>
                      <ul className="divide-y divide-[var(--border-subtle)]">
                        {report.passedChecks.map((pass) => {
                          const isOpen = expandedPassedId === pass.ruleId;
                          return (
                            <li key={pass.ruleId}>
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() =>
                                  setExpandedPassedId((cur) =>
                                    cur === pass.ruleId ? null : pass.ruleId
                                  )
                                }
                                className="touch-target flex w-full flex-col items-start gap-1.5 px-5 py-3.5 text-left transition hover:bg-blue-500/[0.04]"
                              >
                                <div className="flex w-full items-center justify-between gap-3">
                                  <div>
                                    <div className="text-sm font-semibold">{pass.title}</div>
                                    <div className="text-xs text-[var(--text-muted)]">
                                      {pass.category} · {pass.wcag}
                                    </div>
                                  </div>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                      isLight
                                        ? 'border-teal-200 bg-teal-50 text-teal-700'
                                        : 'border-teal-500/40 bg-teal-950/60 text-teal-300'
                                    }`}
                                  >
                                    PASS
                                  </span>
                                </div>
                                {isOpen && (
                                  <p className="text-xs text-[var(--text-secondary)]">
                                    Rule <code className="font-mono">{pass.ruleId}</code> verified across{' '}
                                    {pass.elementsChecked} node(s) in headless Chromium.
                                  </p>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}
                </div>
              )}

              {/* ============================================================
                  6. AI RECOMMENDATIONS & REMEDIATION VIEW
                  ============================================================ */}
              {activeTab === 'improve' && (
                <section className={`rounded-2xl p-6 ${glassCardClass}`}>
                  {!report ? (
                    <div className="py-8 text-center">
                      <h2 className="font-display text-xl font-bold">
                        Run an Audit to Generate Code Fixes
                      </h2>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Before-and-after code remediations are synthesized directly from real detected barriers.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('scanner')}
                        className="mt-4 rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold uppercase text-white"
                      >
                        Go to Website Scanner →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                        <div>
                          <h2 className="font-display text-xl font-bold">
                            AI-Assisted Code Remediation ({report.issues.length})
                          </h2>
                          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                            Copy corrected HTML/CSS snippets directly into your application without modifying live sites.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleExportFeedback('Improved HTML Copy', () =>
                                downloadImprovedHtmlCopy(report)
                              )
                            }
                            className="touch-target rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af]"
                          >
                            Download Improved HTML Copy
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleExportFeedback('Improvement Report (.md)', () =>
                                downloadImprovementsGuide(report)
                              )
                            }
                            className={`touch-target rounded-xl border px-4 py-2 text-xs font-semibold ${glassSubClass}`}
                          >
                            Export Fixes (.md)
                          </button>
                        </div>
                      </div>

                      {report.issues.length === 0 ? (
                        <div className="rounded-xl border border-teal-300 bg-teal-50/90 p-6 text-sm text-teal-900">
                          Zero automated code fixes required for this document.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {report.issues.map((issue, idx) => (
                            <article key={issue.id} className={`rounded-2xl p-5 ${glassSubClass}`}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="font-mono text-xs font-bold text-[#1d4ed8] dark:text-cyan-400">
                                    FIX {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <h3 className="font-display text-base font-bold sm:text-lg">
                                    {issue.title}
                                  </h3>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${severityStyles[issue.severity].pill}`}
                                  >
                                    {issue.severity}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCode(issue.id, issue.afterCode)}
                                  className="touch-target rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                                >
                                  {copiedIssueId === issue.id ? 'Copied ✓' : 'Copy Corrected Code'}
                                </button>
                              </div>

                              <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
                                <strong className="text-[var(--text-primary)]">Recommendation: </strong>
                                {issue.why} {issue.recommendation}
                              </p>

                              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                <div className="rounded-xl border border-rose-500/35 bg-[#0f172a] p-4">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                                    Before (Detected Source)
                                  </div>
                                  <pre className="mt-2 overflow-x-auto font-mono text-xs text-rose-100">
                                    <code>{issue.snippet || `Element: ${issue.element}`}</code>
                                  </pre>
                                </div>
                                <div className="rounded-xl border border-teal-500/40 bg-[#0f172a] p-4">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                                    After (Accessible Correction)
                                  </div>
                                  <pre className="mt-2 overflow-x-auto font-mono text-xs text-teal-100">
                                    <code>{issue.afterCode}</code>
                                  </pre>
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* ============================================================
                  7. REPORTS & EXPORT CENTER VIEW
                  ============================================================ */}
              {activeTab === 'reports' && (
                <section className={`rounded-2xl p-6 ${glassCardClass}`}>
                  {!report ? (
                    <div className="py-8 text-center">
                      <h2 className="font-display text-xl font-bold">
                        Select a Website Scan to Export Reports
                      </h2>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        PDF reports include embedded vector bar charts, the 50-unit compliance pictograph, and detailed WCAG issue cards.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('history')}
                        className="mt-4 rounded-xl bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold uppercase text-white"
                      >
                        Choose from Scan History →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="border-b border-[var(--border-subtle)] pb-4">
                        <h2 className="font-display text-xl font-bold">
                          Export Audit Reports for {report.url}
                        </h2>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Scanned {new Date(report.scannedAt).toLocaleString()} · Score{' '}
                          {report.overallScore}/100 · {report.totalIssues} detected issues
                        </p>
                      </div>

                      {/* Report Contents Preview */}
                      <div className={`grid gap-3 rounded-2xl p-4 sm:grid-cols-4 ${glassSubClass}`}>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Overall Score
                          </div>
                          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#1d4ed8] dark:text-cyan-300">
                            {report.overallScore}/100
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Critical / Serious
                          </div>
                          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                            {report.severityCounts.Critical} / {report.severityCounts.Serious}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Moderate / Minor
                          </div>
                          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums">
                            {report.severityCounts.Moderate} / {report.severityCounts.Minor}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Included Visuals
                          </div>
                          <div className="mt-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
                            Bar Charts + 50-Unit Pictograph
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className={`flex flex-col justify-between rounded-2xl p-5 ${glassSubClass}`}>
                          <div>
                            <h3 className="font-display text-base font-bold">
                              Executive PDF Report
                            </h3>
                            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                              Full audit document with vector Category &amp; Severity bar charts, 50-unit compliance pictograph, and issue breakdowns.
                            </p>
                          </div>
                          <button
                            type="button"
                            id="download-pdf-btn"
                            onClick={() =>
                              void handleExportFeedback('Accessibility PDF Report', () =>
                                downloadReportPdf(report)
                              )
                            }
                            className="mt-4 touch-target rounded-xl bg-gradient-to-r from-[#1e40af] to-[#0f766e] px-4 py-2 text-xs font-bold text-white"
                          >
                            Download PDF Report
                          </button>
                        </div>

                        <div className={`flex flex-col justify-between rounded-2xl p-5 ${glassSubClass}`}>
                          <div>
                            <h3 className="font-display text-base font-bold">CSV Data Table</h3>
                            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                              Spreadsheet-ready export of every finding, severity, WCAG criterion, and affected selector.
                            </p>
                          </div>
                          <button
                            type="button"
                            id="download-csv-btn"
                            onClick={() =>
                              void handleExportFeedback('CSV Issue Spreadsheet', () =>
                                downloadReportCsv(report)
                              )
                            }
                            className="mt-4 touch-target rounded-xl bg-[#1d4ed8] px-4 py-2 text-xs font-bold text-white"
                          >
                            Download CSV
                          </button>
                        </div>

                        <div className={`flex flex-col justify-between rounded-2xl p-5 ${glassSubClass}`}>
                          <div>
                            <h3 className="font-display text-base font-bold">
                              Remediation Guide (.md)
                            </h3>
                            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                              Developer Markdown checklist containing before/after HTML &amp; CSS snippets.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void handleExportFeedback('Improvement Report (.md)', () =>
                                downloadImprovementsGuide(report)
                              )
                            }
                            className={`mt-4 touch-target rounded-xl border px-4 py-2 text-xs font-bold ${glassCardClass}`}
                          >
                            Export Fixes (.md)
                          </button>
                        </div>

                        <div className={`flex flex-col justify-between rounded-2xl p-5 ${glassSubClass}`}>
                          <div>
                            <h3 className="font-display text-base font-bold">
                              Improved HTML Copy
                            </h3>
                            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                              Download an annotated, remediated copy of the inspected HTML document.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void handleExportFeedback('Improved HTML Copy', () =>
                                downloadImprovedHtmlCopy(report)
                              )
                            }
                            className={`mt-4 touch-target rounded-xl border px-4 py-2 text-xs font-bold ${glassCardClass}`}
                          >
                            Download HTML Copy
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* ============================================================
                  8. SETTINGS VIEW
                  ============================================================ */}
              {activeTab === 'settings' && (
                <section className={`rounded-2xl p-6 ${glassCardClass}`}>
                  <div className="border-b border-[var(--border-subtle)] pb-4">
                    <h2 className="font-display text-xl font-bold">
                      Studio &amp; Accessibility Preferences
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Settings persist automatically in localStorage and synchronize with the global Accessibility Toolbar.
                    </p>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className={`rounded-2xl p-5 ${glassSubClass}`}>
                      <h3 className="font-display text-sm font-bold">Theme &amp; Text Scaling</h3>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          aria-pressed={prefs.theme === 'light'}
                          onClick={() => setTheme('light')}
                          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                            prefs.theme === 'light'
                              ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                              : glassCardClass
                          }`}
                        >
                          Light Frosted Glass
                        </button>
                        <button
                          type="button"
                          aria-pressed={prefs.theme === 'dark'}
                          onClick={() => setTheme('dark')}
                          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                            prefs.theme === 'dark'
                              ? 'border-cyan-500 bg-cyan-600 text-white'
                              : glassCardClass
                          }`}
                        >
                          Dark Slate Glass
                        </button>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-muted)]">
                          Text Size:
                        </span>
                        {(['sm', 'md', 'lg'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            aria-pressed={prefs.textScale === sz}
                            onClick={() => setTextScale(sz)}
                            className={`rounded-lg border px-3 py-1 text-xs font-bold uppercase ${
                              prefs.textScale === sz
                                ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                                : glassCardClass
                            }`}
                          >
                            {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={`space-y-2.5 rounded-2xl p-5 ${glassSubClass}`}>
                      <h3 className="font-display text-sm font-bold">
                        Motion, Readability &amp; Default Scan Options
                      </h3>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                        <span className="text-xs font-medium">Default WCAG Standard</span>
                        <select
                          aria-label="Default WCAG Standard in Settings"
                          value={wcagStandard}
                          onChange={(e) => setWcagStandard(e.target.value as WcagStandard)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${glassCardClass}`}
                        >
                          <option value="wcag22aa">WCAG 2.2 Level AA</option>
                          <option value="wcag21aa">WCAG 2.1 Level AA</option>
                          <option value="wcag22aa-best">WCAG 2.2 AA + Best</option>
                        </select>
                      </div>
                      <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                        <span>High Contrast Mode</span>
                        <input
                          type="checkbox"
                          checked={prefs.highContrast}
                          onChange={toggleHighContrast}
                          className="h-4 w-4 accent-[#1d4ed8]"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                        <span>Reduce Motion (Prefer Static Transitions)</span>
                        <input
                          type="checkbox"
                          checked={prefs.reduceMotion}
                          onChange={toggleReduceMotion}
                          className="h-4 w-4 accent-[#1d4ed8]"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                        <span>Dyslexia-Friendly Typography</span>
                        <input
                          type="checkbox"
                          checked={prefs.dyslexicFont}
                          onChange={toggleDyslexicFont}
                          className="h-4 w-4 accent-[#1d4ed8]"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                        <span>Subtle Ambient Backdrop Depth</span>
                        <input
                          type="checkbox"
                          checked={subtleBackdropMotion}
                          onChange={() => setSubtleBackdropMotion((v) => !v)}
                          className="h-4 w-4 accent-[#1d4ed8]"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap justify-between gap-3">
                    <button
                      type="button"
                      onClick={resetPreferences}
                      className={`rounded-xl border px-4 py-2 text-xs font-semibold ${glassSubClass}`}
                    >
                      Reset Accessibility Preferences
                    </button>
                  </div>
                </section>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
