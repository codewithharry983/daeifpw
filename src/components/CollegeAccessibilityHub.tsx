import { useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { ChapterEvaluate } from './ChapterEvaluate';
import { AuditDashboard } from './AuditDashboard';
import { ChapterFindings } from './ChapterFindings';
import { ChapterImprove } from './ChapterImprove';
import { FixesGallery } from './FixesGallery';
import { ChapterImpact } from './ChapterImpact';
import { AboutAndFooter } from './AboutAndFooter';

interface CollegeAccessibilityHubProps {
  onReturnToCampus: () => void;
  onReplayPortal: () => void;
  onOpenThreeUiStory: () => void;
}

const FACILITY_ITEMS = [
  {
    area: 'Main Academic Block',
    badge: 'Step-Free Entry',
    details:
      'Barrier-free inclined ramps with slip-resistant surfacing and dual-height handrails connecting the central lawn path directly to the main lobby and elevators.',
  },
  {
    area: 'Lifts & Inter-Floor Access',
    badge: 'Braille & Audio',
    details:
      'Wide elevator cabins serving all academic floors, outfitted with Braille call buttons, low-mounted control panels, and spoken floor announcements.',
  },
  {
    area: 'Central Library & CSE Lab',
    badge: 'Assistive Bench',
    details:
      'Dedicated workstations running NVDA screen reader, magnification tools, high-contrast displays, and tactile keyboard overlays for independent coursework.',
  },
  {
    area: 'Campus Grounds & Walkways',
    badge: 'Tactile Paving',
    details:
      'Continuous warning and directional tactile pavers around crosswalks, drop-off bays, and building thresholds alongside high-contrast nighttime path lighting.',
  },
  {
    area: 'Lecture Halls & Auditorium',
    badge: 'Accessible Seating',
    details:
      'Reserved level wheelchair spaces with companion seating, adjustable podium clearances, and visual caption display readiness during seminars.',
  },
  {
    area: 'Restrooms & Student Transit',
    badge: 'Universal Facilities',
    details:
      'Accessible gender-neutral and ground-floor restrooms with grab bars and turning radii, plus designated accessible drop-off near main block.',
  },
];

export function CollegeAccessibilityHub({
  onReturnToCampus,
  onReplayPortal,
  onOpenThreeUiStory,
}: CollegeAccessibilityHubProps) {
  const {
    prefs,
    setTextScale,
    toggleHighContrast,
    toggleDyslexicFont,
    toggleUnderlineLinks,
    setTheme,
  } = useAccessibility();

  const headingRef = useRef<HTMLHeadingElement>(null);
  const [liveStatus, setLiveStatus] = useState(
    'Entered the Public Accessibility Experience. All tools are active and keyboard accessible.'
  );
  const [voiceSpeaking, setVoiceSpeaking] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  useEffect(() => {
    headingRef.current?.focus();
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeakSummary = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setLiveStatus(
        'Voice synthesis is unavailable in this browser; readable transcripts remain displayed onscreen.'
      );
      return;
    }

    if (voiceSpeaking) {
      window.speechSynthesis.cancel();
      setVoiceSpeaking(false);
      setLiveStatus('Voice guidance paused.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      'Welcome to Cambridge Institute of Technology North Campus Accessibility Experience. Use the interactive controls to adjust text size, enable high contrast mode, test screen reader announcements, explore accessible campus facilities, or audit public websites against WCAG 2.2 AA.'
    );
    utterance.rate = 0.96;
    utterance.onend = () => setVoiceSpeaking(false);
    utterance.onerror = () => setVoiceSpeaking(false);
    setVoiceSpeaking(true);
    setLiveStatus('Playing spoken voice-assisted campus accessibility guide.');
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceCommandJump = (targetId: string, label: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: prefs.reduceMotion || prefs.pauseAnimations ? 'auto' : 'smooth' });
    }
    setLiveStatus(`Navigated to ${label}.`);
    setVoiceTranscript(`Navigated -> ${label}`);
  };

  const handleStartSpeechRecognition = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setVoiceTranscript(
        'Microphone voice commands are not supported in this browser. Use the Spoken Guide or Voice Shortcut buttons instead.'
      );
      setLiveStatus(
        'Microphone recognition unavailable in this browser; fallback voice shortcuts are active.'
      );
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setVoiceListening(true);
    setVoiceTranscript('Listening... say "facilities", "scanner", "dashboard", or "campus".');

    recognition.onresult = (event) => {
      const spoken = String(event.results?.[0]?.[0]?.transcript || '').toLowerCase();
      setVoiceTranscript(`Heard: "${spoken}"`);
      if (spoken.includes('campus') || spoken.includes('home') || spoken.includes('back')) {
        onReturnToCampus();
      } else if (spoken.includes('facilit')) {
        handleVoiceCommandJump('campus-facilities', 'Campus Facilities Access');
      } else if (spoken.includes('scan') || spoken.includes('evaluat')) {
        handleVoiceCommandJump('evaluate', 'Sample WCAG Audit Scanner');
      } else if (spoken.includes('dash') || spoken.includes('find')) {
        handleVoiceCommandJump('audit-dashboard', 'Audit Dashboard');
      } else if (spoken.includes('contrast')) {
        toggleHighContrast();
        setLiveStatus('Toggled high contrast mode by voice command.');
      }
    };
    recognition.onerror = () => {
      setVoiceListening(false);
      setVoiceTranscript('Voice recognition paused. You can use the voice shortcut buttons below.');
    };
    recognition.onend = () => {
      setVoiceListening(false);
    };
    recognition.start();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Skip links */}
      <nav aria-label="Skip links" className="skip-links">
        <a href="#a11y-hub-main" className="skip-link">
          Skip to accessibility hub content
        </a>
        <a href="#campus-facilities" className="skip-link">
          Skip to campus facility access
        </a>
        <a href="#evaluate" className="skip-link">
          Skip to WCAG audit scanner
        </a>
      </nav>

      {/* Sticky Return & Section Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="return-to-campus-btn"
              onClick={onReturnToCampus}
              className="touch-target inline-flex items-center gap-2 rounded-full border border-[var(--accent-light)] bg-[var(--accent-light)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition hover:bg-[var(--accent-light-hover)]"
            >
              <span aria-hidden="true">←</span>
              <span>Return to Campus Homepage</span>
            </button>
          </div>

          <nav aria-label="Accessibility hub navigation" className="flex flex-wrap items-center gap-2">
            <a
              href="#a11y-features"
              className="touch-target inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              6 Core Features
            </a>
            <a
              href="#campus-facilities"
              className="touch-target inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              Campus Facilities
            </a>
            <a
              href="#evaluate"
              className="touch-target inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              WCAG Audit Scanner
            </a>
            <button
              type="button"
              onClick={onReplayPortal}
              className="touch-target rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-light)] hover:text-[var(--accent-light)]"
            >
              Spectacles Portal
            </button>
          </nav>
        </div>
      </header>

      <main id="a11y-hub-main" tabIndex={-1}>
        {/* Accessible Hub Intro Banner */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-light)]/50 bg-[var(--bg-elevated)] px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                  Campus &amp; Public Web Accessibility Experience
                </p>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="mt-4 font-display text-3xl font-bold tracking-tight focus:outline-none sm:text-5xl"
                >
                  Digital &amp; Campus Accessibility at Cambridge Institute of Technology North Campus
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  Interact directly with assistive web controls, voice guidance, keyboard landmarks, physical campus accessibility information, and our public-website WCAG 2.2 AA Evaluation Lab.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <button
                  type="button"
                  onClick={onOpenThreeUiStory}
                  className="touch-target rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-light)] hover:text-[var(--accent-light)]"
                >
                  Open 3D Scroll Story Scene
                </button>
              </div>
            </div>

            {/* ARIA Live Announcement Status Bar */}
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-secondary)]"
            >
              <span className="font-bold text-[var(--accent-light)]">Live Status: </span>
              {liveStatus}
            </div>
          </div>
        </section>

        {/* 6 Interactive Core Accessibility Features Grid */}
        <section
          id="a11y-features"
          aria-labelledby="a11y-features-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <h2
              id="a11y-features-heading"
              className="font-display text-2xl font-bold tracking-tight sm:text-4xl"
            >
              Interactive Accessibility Controls &amp; Support
            </h2>
            <p className="mt-2 max-w-2xl text-base text-[var(--text-secondary)]">
              Every card below updates live preferences across the entire site or provides direct assistive navigation tools.
            </p>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. Screen Reader Support */}
              <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                    01 · Assistive Tech
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">Screen Reader Support</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Built with semantic landmarks (`header`, `nav`, `main`, `footer`), single `h1` hierarchy, descriptive image alt text, and live-region alerts tested for NVDA and VoiceOver.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLiveStatus(
                        `Screen reader announcement verified at ${new Date().toLocaleTimeString()}. Semantic landmarks and ARIA live regions are active.`
                      )
                    }
                    className="touch-target rounded-lg bg-[var(--accent-light)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] hover:bg-[var(--accent-light-hover)]"
                  >
                    Test Live Announcement
                  </button>
                </div>
              </article>

              {/* 2. Text Size Adjustment */}
              <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                    02 · Typography Scale
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">Text Size Adjustment</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Fluidly scales body and heading typography while preserving zero horizontal scroll up to 400% browser zoom and Atkinson Hyperlegible reading clarity.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Adjust global text size">
                  {(
                    [
                      { key: 'sm', label: 'A- Compact' },
                      { key: 'md', label: 'A Default' },
                      { key: 'lg', label: 'A+ Large' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={prefs.textScale === opt.key}
                      onClick={() => {
                        setTextScale(opt.key);
                        setLiveStatus(`Text scale updated to ${opt.label}.`);
                      }}
                      className={`touch-target rounded-lg border px-3.5 py-2 text-xs font-bold uppercase ${
                        prefs.textScale === opt.key
                          ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </article>

              {/* 3. High Contrast Mode */}
              <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                    03 · Visual Clarity
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">High Contrast &amp; Theme Mode</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Switches to heightened edge borders, pure foreground/background luminance separation (WCAG AAA contrast), or crisp daylight light theme.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={prefs.highContrast}
                    onClick={() => {
                      toggleHighContrast();
                      setLiveStatus(
                        `High contrast mode ${prefs.highContrast ? 'disabled' : 'enabled'}.`
                      );
                    }}
                    className={`touch-target rounded-lg border px-4 py-2 text-xs font-bold uppercase ${
                      prefs.highContrast
                        ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)]'
                    }`}
                  >
                    {prefs.highContrast ? 'High Contrast: ON' : 'Enable High Contrast'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = prefs.theme === 'dark' ? 'light' : 'dark';
                      setTheme(next);
                      setLiveStatus(`Switched display theme to ${next} mode.`);
                    }}
                    className="touch-target rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-bold uppercase text-[var(--text-primary)]"
                  >
                    Theme: {prefs.theme === 'dark' ? 'Dark' : 'Light'}
                  </button>
                </div>
              </article>

              {/* 4. Keyboard Navigation */}
              <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                    04 · Motor &amp; Focus
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">Keyboard Navigation</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Full `Tab` / `Shift+Tab` / `Enter` / `Escape` navigation without focus traps, reinforced by 44×44px target minimums, skip links, and 3px solid focus outlines.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={prefs.underlineLinks}
                    onClick={() => {
                      toggleUnderlineLinks();
                      setLiveStatus(
                        `Link underlines ${prefs.underlineLinks ? 'default' : 'always visible'}.`
                      );
                    }}
                    className={`touch-target rounded-lg border px-3.5 py-2 text-xs font-bold uppercase ${
                      prefs.underlineLinks
                        ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)]'
                    }`}
                  >
                    {prefs.underlineLinks ? 'Underline Links: ON' : 'Underline All Links'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={prefs.dyslexicFont}
                    onClick={() => {
                      toggleDyslexicFont();
                      setLiveStatus('Toggled dyslexia-friendly font & spacing.');
                    }}
                    className={`touch-target rounded-lg border px-3.5 py-2 text-xs font-bold uppercase ${
                      prefs.dyslexicFont
                        ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)]'
                    }`}
                  >
                    Dyslexia Font
                  </button>
                </div>
              </article>

              {/* 5. Voice-Assisted Navigation */}
              <article className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:col-span-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                    05 · Audio &amp; Speech
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">Voice-Assisted Navigation</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Play a spoken audio tour of campus accessibility features using browser speech synthesis, trigger hands-free speech commands where supported, or use instant voice-command shortcuts.
                  </p>
                  {voiceTranscript && (
                    <p className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-medium text-[var(--accent-light)]">
                      {voiceTranscript}
                    </p>
                  )}
                </div>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleSpeakSummary}
                    className="touch-target rounded-lg bg-[var(--accent-light)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] hover:bg-[var(--accent-light-hover)]"
                  >
                    {voiceSpeaking ? 'Stop Audio Guide' : 'Speak Accessibility Guide'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStartSpeechRecognition}
                    className="touch-target rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-light)]"
                  >
                    {voiceListening ? 'Listening for Command...' : 'Voice Command Mic'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVoiceCommandJump('campus-facilities', 'Campus Facilities Access')}
                    className="touch-target rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Jump: Facilities
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVoiceCommandJump('evaluate', 'WCAG Audit Scanner')}
                    className="touch-target rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Jump: Audit Scanner
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Campus Facilities Physical & Digital Accessibility Directory */}
        <section
          id="campus-facilities"
          aria-labelledby="campus-facilities-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
              06 · Physical &amp; Learning Environment
            </p>
            <h2
              id="campus-facilities-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl"
            >
              Accessibility Information for Campus Facilities
            </h2>
            <p className="mt-3 max-w-3xl text-base text-[var(--text-secondary)]">
              Cambridge Institute of Technology North Campus pairs accessible digital portals with step-free routes, assistive technology stations, and inclusive classroom design.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FACILITY_ITEMS.map((item) => (
                <article
                  key={item.area}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6"
                >
                  <span className="inline-block rounded-full border border-[var(--accent-light)]/40 bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-light)]">
                    {item.badge}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.area}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.details}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Preserved CITNC Public Website WCAG Audit Chapters & Tools */}
        <ChapterEvaluate />
        <section
          id="audit-dashboard"
          aria-label="Public website audit dashboard"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <AuditDashboard />
          </div>
        </section>
        <ChapterFindings />
        <ChapterImprove />
        <FixesGallery />
        <ChapterImpact />
        <AboutAndFooter />
      </main>
    </div>
  );
}
