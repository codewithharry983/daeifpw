import { SITE_CONFIG } from '../config/siteConfig';

const PROJECT_BLOCKS = [
  {
    title: 'Objectives',
    body: 'Measure how well public websites serve all citizens, spotlight barriers in plain language, and give municipal web teams practical fixes that hold up in real use.',
  },
  {
    title: 'Methodology',
    body: 'Every portal review pairs automated code scans with manual keyboard navigation, NVDA and VoiceOver screen-reader checks, and task testing with people who have diverse access needs.',
  },
  {
    title: 'Tools Used',
    body: 'Deque axe-core, Google Lighthouse, Chrome DevTools contrast & focus inspectors, NVDA on Windows, VoiceOver on macOS/iOS, and browser zoom testing at 200% and 320px width.',
  },
  {
    title: 'Standards Followed',
    body: 'Evaluations target W3C WCAG 2.2 Level AA, alongside public-sector digital accessibility benchmarks including EN 301 549 and Section 508.',
  },
];

export function AboutAndFooter() {
  return (
    <>
      {/* About the Project Block */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-light)]">
              About the Project
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl"
            >
              {SITE_CONFIG.projectTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECT_BLOCKS.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5"
              >
                <h3 className="font-display text-lg font-bold text-[var(--accent-light)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Semantic Footer with Accessibility Statement, Contact Email & Last Updated Date */}
      <footer className="bg-[var(--bg-primary)] px-4 py-12 text-sm text-[var(--text-secondary)] sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-7">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Accessibility Statement
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed">
              {SITE_CONFIG.brandName} is built to meet WCAG 2.2 Level AA. It supports full keyboard
              navigation, screen-reader landmarks and live announcements, 200% zoom reflow, dark
              and light high-contrast modes, dyslexia-friendly typography, and reduced-motion
              preferences. If you encounter any barrier on this site, please let us know so we can
              fix it promptly.
            </p>
          </div>

          <div className="space-y-2 md:col-span-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Contact</h2>
            <p>
              Email:{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-[var(--accent-light)] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
            <p>Team: {SITE_CONFIG.teamName}</p>
            <p>Last updated: {SITE_CONFIG.lastUpdated}</p>
          </div>

          <div className="flex md:col-span-2 md:justify-end">
            <a
              href="#hero"
              className="touch-target inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-light)]"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
