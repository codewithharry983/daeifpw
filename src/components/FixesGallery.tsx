import { useState } from 'react';

interface FixExample {
  id: 'contrast' | 'form-labels' | 'skip-link' | 'alt-text';
  number: string;
  title: string;
  wcag: string;
  explanation: string;
  beforeCode: string[];
  afterCode: string[];
}

const FIX_GALLERY_ITEMS: FixExample[] = [
  {
    id: 'contrast',
    number: '01',
    title: 'Color Contrast',
    wcag: 'WCAG 1.4.3 Contrast (Minimum)',
    explanation:
      'Pale gray text on a light card falls below 4.5:1 contrast and washes out on phones outdoors or for readers with low vision. Darkening the text color makes notices crisp without changing the layout.',
    beforeCode: [
      '- <p class="text-[#94a3b8] bg-[#ffffff]">',
      '-   Water service shutoff notice: Tuesday 9 AM',
      '- </p>',
    ],
    afterCode: [
      '+ <p class="text-[#1e293b] bg-[#ffffff]">',
      '+   Water service shutoff notice: Tuesday 9 AM',
      '+ </p>',
    ],
  },
  {
    id: 'form-labels',
    number: '02',
    title: 'Form Labels',
    wcag: 'WCAG 3.3.2 & 4.1.2',
    explanation:
      'Placeholder hints vanish as soon as someone types and are often skipped by screen readers. Connecting a real <label> element keeps instructions visible and clickable.',
    beforeCode: [
      '- <input type="text" placeholder="Enter license ID" />',
    ],
    afterCode: [
      '+ <label for="license-id">Business license ID</label>',
      '+ <input id="license-id" type="text" autocomplete="off" />',
    ],
  },
  {
    id: 'skip-link',
    number: '03',
    title: 'Skip Link',
    wcag: 'WCAG 2.4.1 Bypass Blocks',
    explanation:
      'Without a skip link, keyboard and switch users must press Tab through every header menu item on every page before reaching the main form or article.',
    beforeCode: [
      '- <header><nav>...24 links...</nav></header>',
      '- <main>...</main>',
    ],
    afterCode: [
      '+ <a href="#main-content" class="skip-link">',
      '+   Skip to main content',
      '+ </a>',
      '+ <header><nav>...24 links...</nav></header>',
      '+ <main id="main-content" tabindex="-1">...</main>',
    ],
  },
  {
    id: 'alt-text',
    number: '04',
    title: 'Alt Text',
    wcag: 'WCAG 1.1.1 Non-text Content',
    explanation:
      'Raw filenames or missing alt attributes leave blind visitors without key information from maps or flyers. Meaningful images need concise text; purely decorative graphics need alt="".',
    beforeCode: [
      '- <img src="/assets/detour-map.png" />',
    ],
    afterCode: [
      '+ <img',
      '+   src="/assets/detour-map.png"',
      '+   alt="Main St closed between 2nd and 4th Ave; buses detour via Oak St."',
      '+ />',
    ],
  },
];

export function FixesGallery() {
  const [modes, setModes] = useState<Record<string, 'before' | 'after'>>({
    contrast: 'after',
    'form-labels': 'after',
    'skip-link': 'after',
    'alt-text': 'after',
  });
  const [skipDemoMsg, setSkipDemoMsg] = useState('');

  const setCardMode = (id: string, mode: 'before' | 'after') => {
    setModes((prev) => ({ ...prev, [id]: mode }));
  };

  return (
    <section
      id="fixes-gallery"
      aria-labelledby="fixes-gallery-heading"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <span className="font-mono text-sm font-bold tracking-widest text-[var(--accent-light)]">
            BEFORE / AFTER FIX GALLERY
          </span>
          <h2
            id="fixes-gallery-heading"
            className="mt-3 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Four practical code fixes every public website can ship today
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-[var(--text-secondary)]">
            Toggle each card between Before and After to inspect the live change, read why it
            matters, and copy the exact code diff.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {FIX_GALLERY_ITEMS.map((item) => {
            const mode = modes[item.id] ?? 'after';
            const isAfter = mode === 'after';

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6"
              >
                <div>
                  {/* Header & Before/After Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-[var(--accent-light)]">
                        {item.number} · {item.wcag}
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                    </div>

                    <div
                      role="group"
                      aria-label={`${item.title} comparison toggle`}
                      className="inline-flex rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] p-1"
                    >
                      <button
                        type="button"
                        aria-pressed={!isAfter}
                        onClick={() => setCardMode(item.id, 'before')}
                        className={`touch-target rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                          !isAfter
                            ? 'bg-[var(--status-fail)] text-[#070D1A]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        Before
                      </button>
                      <button
                        type="button"
                        aria-pressed={isAfter}
                        onClick={() => setCardMode(item.id, 'after')}
                        className={`touch-target rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                          isAfter
                            ? 'bg-[var(--accent-light)] text-[var(--accent-ink)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        After
                      </button>
                    </div>
                  </div>

                  {/* Interactive Live Preview */}
                  <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                    <p className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Live Preview ({isAfter ? 'Accessible Fix' : 'Broken Barrier'})
                    </p>

                    {item.id === 'contrast' && (
                      <div className="rounded-lg bg-white p-4">
                        <p
                          className={
                            isAfter
                              ? 'text-base font-semibold text-[#1E293B]'
                              : 'text-base text-[#94A3B8]'
                          }
                        >
                          Water service shutoff notice: Tuesday 9 AM – 1 PM on Oak Ave.
                        </p>
                        <p className="mt-2 font-mono text-xs font-bold text-[#334155]">
                          {isAfter ? 'Measured contrast: 12.6:1 (Passes AA)' : 'Measured contrast: 2.5:1 (Fails AA)'}
                        </p>
                      </div>
                    )}

                    {item.id === 'form-labels' && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                        {isAfter ? (
                          <div>
                            <label
                              htmlFor="gallery-license-input"
                              className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
                            >
                              Business license ID
                            </label>
                            <input
                              id="gallery-license-input"
                              type="text"
                              defaultValue="BL-2026-410"
                              className="touch-target w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-base text-[var(--text-primary)]"
                            />
                          </div>
                        ) : (
                          <div>
                            <input
                              type="text"
                              aria-label="Unlabeled demo field"
                              placeholder="Enter license ID"
                              className="touch-target w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                            />
                            <p className="mt-2 text-xs text-[var(--status-fail)]">
                              No visible &lt;label&gt; element — disappears once typing starts.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {item.id === 'skip-link' && (
                      <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
                        {isAfter ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setSkipDemoMsg('Jumped straight past 24 navigation links to main content.')
                              }
                              className="touch-target rounded-lg bg-[var(--accent-light)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                            >
                              Skip to main content (1 Tab stop)
                            </button>
                            {skipDemoMsg && (
                              <p className="text-xs font-semibold text-[var(--status-pass)]" role="status">
                                {skipDemoMsg}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-xs text-[var(--text-secondary)]">
                            [Home] → [About] → [Departments] → [Forms] → ... (24 Tab stops before
                            main content!)
                          </p>
                        )}
                      </div>
                    )}

                    {item.id === 'alt-text' && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
                        <div className="flex flex-wrap items-center gap-3">
                          <div
                            aria-hidden="true"
                            className="flex h-14 w-20 shrink-0 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--accent-light)]"
                          >
                            MAP PNG
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                              Screen reader announces:
                            </p>
                            <p className="mt-1 text-xs text-[var(--text-secondary)]">
                              {isAfter
                                ? '"Main St closed between 2nd and 4th Ave; buses detour via Oak St., image"'
                                : '"detour-map-final-v3.png, graphic" (no helpful route details)'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Plain-Language Explanation */}
                  <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                    {item.explanation}
                  </p>
                </div>

                {/* Code Diff Block */}
                <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#050914] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#9CB0CE]">
                    Code Diff ({isAfter ? 'Showing + Fix Applied' : 'Showing - Barrier Code'})
                  </p>
                  <pre className="m-0 whitespace-pre-wrap break-words">
                    <code>
                      {(isAfter ? item.afterCode : item.beforeCode).map((line, i) => (
                        <span
                          key={i}
                          className={`block ${
                            line.startsWith('+')
                              ? 'text-[#6EE7B7]'
                              : 'text-[#FDA4AF]'
                          }`}
                        >
                          {line}
                        </span>
                      ))}
                    </code>
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
