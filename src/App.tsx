import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { EyeglassesPortal } from './components/EyeglassesPortal';
import type { DashboardLaunchTab } from './components/AccessibilityHero';
import type { CategoryFilter } from './components/AccessibilityPlatform';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const CampusPortalReveal = lazy(() =>
  import('./components/CampusPortalReveal').then((m) => ({ default: m.CampusPortalReveal }))
);
const CluleyDashboardStage = lazy(() =>
  import('./components/CluleyDashboardStage').then((m) => ({ default: m.CluleyDashboardStage }))
);
const AccessibilityHero = lazy(() =>
  import('./components/AccessibilityHero').then((m) => ({ default: m.AccessibilityHero }))
);
const AccessibilityPlatform = lazy(() =>
  import('./components/AccessibilityPlatform').then((m) => ({ default: m.AccessibilityPlatform }))
);

type Stage = 'spectacles' | 'campus' | 'hero' | 'tiles' | 'dashboard';

function StageLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] w-full items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-6 shadow-xl">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-light)] border-t-transparent" />
        <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          Loading Accessibility Suite...
        </p>
      </div>
    </div>
  );
}

function AppShell() {
  const { isMotionDisabled } = useAccessibility();

  const [stage, setStage] = useState<Stage>('spectacles');
  const [fadingPortalOut, setFadingPortalOut] = useState(false);
  const [revealStarted, setRevealStarted] = useState(false);
  const [portalRunKey, setPortalRunKey] = useState(0);
  const [dashboardTab, setDashboardTab] = useState<DashboardLaunchTab>('dashboard');
  const [dashboardCategory, setDashboardCategory] = useState<CategoryFilter>('All');
  const [analyzerPresetUrl, setAnalyzerPresetUrl] = useState<string | undefined>(undefined);
  const [analyzerAutoScan, setAnalyzerAutoScan] = useState(false);

  useSmoothScroll(isMotionDisabled || stage !== 'dashboard');

  // Preload CampusPortalReveal chunk cleanly while viewing the 3D spectacles so handoff is instantaneous
  useEffect(() => {
    void import('./components/CampusPortalReveal');
  }, []);

  const handlePortalEnterComplete = useCallback(() => {
    window.scrollTo(0, 0);
    setStage('campus');
    setFadingPortalOut(true);
    setRevealStarted(false);

    // Preload next Hero chunk cleanly while portal clears
    void import('./components/CluleyDashboardStage');

    const startRevealTimer = window.setTimeout(() => {
      setRevealStarted(true);
    }, 140);

    const endFadeTimer = window.setTimeout(() => {
      setFadingPortalOut(false);
    }, 850);

    return () => {
      window.clearTimeout(startRevealTimer);
      window.clearTimeout(endFadeTimer);
    };
  }, []);

  const handleReplaySpectacles = useCallback(() => {
    window.scrollTo(0, 0);
    setPortalRunKey((k) => k + 1);
    setFadingPortalOut(false);
    setRevealStarted(false);
    setStage('spectacles');
  }, []);

  const handleExploreFromCampus = useCallback(() => {
    window.scrollTo(0, 0);
    void import('./components/AccessibilityHero');
    void import('./components/AccessibilityPlatform');
    setStage('hero');
  }, []);

  const handleLaunchAnalyzerFromHero = useCallback(
    (opts: {
      tab?: DashboardLaunchTab;
      categoryFilter?: CategoryFilter;
      presetUrl?: string;
      autoScan?: boolean;
    }) => {
      window.scrollTo(0, 0);
      setDashboardTab(opts.tab ?? 'dashboard');
      setDashboardCategory(opts.categoryFilter ?? 'All');
      setAnalyzerPresetUrl(opts.presetUrl);
      setAnalyzerAutoScan(Boolean(opts.autoScan));
      setStage('dashboard');
    },
    []
  );

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)]">
      <Suspense fallback={<StageLoadingFallback />}>
        {stage === 'campus' && (
          <CampusPortalReveal
            justEntered={fadingPortalOut}
            portalComplete={revealStarted || !fadingPortalOut}
            onExploreAccessibility={handleExploreFromCampus}
            onReplayPortal={handleReplaySpectacles}
          />
        )}

        {stage === 'hero' && (
          <CluleyDashboardStage
            onLaunchAnalyzer={handleLaunchAnalyzerFromHero}
            onOpenFeatureTiles={() => {
              window.scrollTo(0, 0);
              setStage('tiles');
            }}
            onReplaySpectacles={handleReplaySpectacles}
            onReturnToCampus={() => {
              window.scrollTo(0, 0);
              setStage('campus');
            }}
          />
        )}

        {stage === 'tiles' && (
          <AccessibilityHero
            onEnterDashboard={(tab = 'dashboard') => {
              window.scrollTo(0, 0);
              setDashboardTab(tab);
              setDashboardCategory('All');
              setAnalyzerPresetUrl(undefined);
              setAnalyzerAutoScan(false);
              setStage('dashboard');
            }}
            onBackToTinHero={() => {
              window.scrollTo(0, 0);
              setStage('hero');
            }}
            onBackToCampus={() => {
              window.scrollTo(0, 0);
              setStage('campus');
            }}
            onReplaySpectacles={handleReplaySpectacles}
          />
        )}

        {stage === 'dashboard' && (
          <AccessibilityPlatform
            initialTab={dashboardTab}
            initialUrl={analyzerPresetUrl}
            initialCategoryFilter={dashboardCategory}
            autoScanOnMount={analyzerAutoScan}
            onBackToHero={() => {
              window.scrollTo(0, 0);
              setStage('hero');
            }}
            onReturnToCampus={() => {
              window.scrollTo(0, 0);
              setStage('campus');
            }}
            onReplayPortal={handleReplaySpectacles}
          />
        )}
      </Suspense>

      {(stage === 'spectacles' || fadingPortalOut) && (
        <div
          className={`fixed inset-0 z-50 transition-opacity duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            fadingPortalOut ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <EyeglassesPortal
            key={portalRunKey}
            onEnterComplete={handlePortalEnterComplete}
            campusImageUrl="/assets/accessibility-workspace.jpg"
          />
        </div>
      )}

      {stage !== 'spectacles' && <AccessibilityToolbar />}
    </div>
  );
}

export function App() {
  return (
    <AccessibilityProvider>
      <AppShell />
    </AccessibilityProvider>
  );
}

export default App;
