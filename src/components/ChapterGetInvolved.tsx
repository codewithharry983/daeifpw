import { FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAccessibility } from '../context/AccessibilityContext';
import { COMMON_BARRIERS, STUDY_SCOPE } from '../data/findingsData';

gsap.registerPlugin(ScrollTrigger);

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const TEAM_CREDITS = [
  {
    role: 'Audit & Standards Lead',
    name: 'Dr. Maya Lin-Reyes',
    focus: 'WCAG 2.2 AA evaluation framework & municipal portal reviews',
  },
  {
    role: 'Assistive Technology Specialist',
    name: 'Devon Brooks',
    focus: 'Screen-reader testing (NVDA, VoiceOver) & keyboard navigation',
  },
  {
    role: 'Civic Design Systems Engineer',
    name: 'Arjun Patel',
    focus: 'High-contrast tokens, accessible forms, and responsive reflow',
  },
  {
    role: 'Citizen Testing Coordinator',
    name: 'Sofia Lindqvist',
    focus: 'Plain-language editing & participatory usability sessions',
  },
];

function buildDownloadableReportText(): string {
  const lines = [
    `${SITE_CONFIG.brandName} — ${SITE_CONFIG.projectTitle}`,
    `Prepared by: ${SITE_CONFIG.teamName}`,
    `Last Updated: ${SITE_CONFIG.lastUpdated}`,
    `Contact: ${SITE_CONFIG.contactEmail}`,
    '',
    '1. EXECUTIVE SUMMARY',
    `We evaluated ${STUDY_SCOPE.portalsAudited} municipal and public-service portals (${STUDY_SCOPE.pagesEvaluated} pages) using automated scans, manual keyboard testing, screen-reader walkthroughs, and citizen task testing.`,
    '',
    '2. TOP BARRIERS FOUND',
    ...COMMON_BARRIERS.map(
      (b) =>
        `- ${b.title} (${b.wcagNumber}): ${b.affectedPercent}% of audited sites (${b.affectedCount}/${STUDY_SCOPE.portalsAudited}). Fix: ${b.aaStandard}`
    ),
    '',
    '3. RECOMMENDED TEAM ROADMAP',
    '- Quick Wins (Weeks 1-2): Fix 4.5:1 color contrast, visible 3px focus rings, form labels, and image alt text.',
    '- Medium-Term (Months 1-3): Remove keyboard traps, convert untagged PDFs to HTML, add video captions, support 200% zoom.',
    '- Long-Term (Ongoing): Shared accessible components, CI automated checks, and annual testing with disabled residents.',
  ];
  return lines.join('\n');
}

export function ChapterGetInvolved() {
  const { isMotionDisabled } = useAccessibility();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState('Request a website audit');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedNote, setSubmittedNote] = useState('');
  const [downloadNote, setDownloadNote] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgLayerRef.current;
    if (!section || !bg) return;

    if (isMotionDisabled) {
      gsap.set(bg, { clearProps: 'all', scale: 1, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { scale: 1.06, opacity: 0.5 },
        {
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 25%',
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [isMotionDisabled]);

  const handleDownloadReport = () => {
    const content = buildDownloadableReportText();
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${SITE_CONFIG.brandName}-Accessibility-Report-2026.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadNote(`Report downloaded: ${SITE_CONFIG.brandName}-Accessibility-Report-2026.md`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please share a short message (at least 10 characters).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmittedNote('');
      return;
    }

    setSubmittedNote(
      `Thank you, ${name.trim()}. Your "${topic}" message has been recorded for this demo. For direct inquiries, write to ${SITE_CONFIG.contactEmail}.`
    );
    setName('');
    setEmail('');
    setOrganization('');
    setMessage('');
  };

  return (
    <section
      id="get-involved"
      ref={sectionRef}
      aria-labelledby="get-involved-heading"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Calm warm closing glow */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 10%, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      {/* Large Rotated Vertical Title on Right Edge (Frame 9 & 10 style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-24 hidden select-none xl:block"
      >
        <p
          className="font-display text-6xl font-bold uppercase tracking-[0.18em] text-[var(--wordmark-color)] opacity-25"
          style={{
            writingMode: 'vertical-rl',
            WebkitTextStroke: '1px var(--wordmark-stroke)',
          }}
        >
          {SITE_CONFIG.brandName} · AFTERLIGHT
        </p>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl xl:pr-20">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-bold tracking-widest text-[var(--accent-light)]">
              CHAPTER 05 — GET INVOLVED
            </span>
            <span
              className="h-px flex-1 max-w-[80px] bg-[var(--border-strong)]"
              aria-hidden="true"
            />
          </div>

          <h2
            id="get-involved-heading"
            className="mt-4 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
          >
            Every barrier lit. Every public service open to all.
          </h2>

          <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
            Accessible websites start with teams and residents working together. Download our full
            2026 findings summary, request an evaluation for a public website, or join our citizen
            testing group.
          </p>
        </div>

        {/* Calm Closing Scene: All Barriers Lit & Resolved */}
        <figure className="mt-10 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
          {/* TODO: Replace with /public/assets/finale-resolved-scene.svg */}
          <svg
            role="img"
            aria-label="Closing illustration of the town hall and bus stop bathed in warm light. The previously un-ramped step is now a wide illuminated ramp, the transit kiosk displays high-contrast readable text, and citizens move freely together."
            viewBox="0 0 1200 280"
            preserveAspectRatio="xMidYMid slice"
            className="h-48 w-full sm:h-64"
          >
            <defs>
              <linearGradient id="finale-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--sky-top)" />
                <stop offset="100%" stopColor="var(--sky-horizon)" />
              </linearGradient>
              <radialGradient id="finale-warmth" cx="50%" cy="60%" r="55%">
                <stop offset="0%" stopColor="var(--accent-light)" stopOpacity="0.34" />
                <stop offset="100%" stopColor="var(--accent-light)" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1200" height="280" fill="url(#finale-sky)" />
            <rect width="1200" height="280" fill="url(#finale-warmth)" />

            {/* Warm Atmospheric Crescent Moon (Frame 9-10 inspiration) */}
            <circle cx="1060" cy="68" r="34" fill="#E05A47" opacity="0.48" />
            <circle cx="1044" cy="62" r="28" fill="var(--sky-top)" />

            {/* Town Hall with fully lit windows & readable high-contrast notice board */}
            <rect
              x="680"
              y="88"
              width="360"
              height="140"
              fill="var(--townhall-fill)"
              stroke="var(--accent-light)"
              strokeWidth="1.5"
            />
            <polygon
              points="665,88 860,34 1055,88"
              fill="var(--townhall-fill)"
              stroke="var(--accent-light)"
              strokeWidth="1.5"
            />
            {/* Warm lit vertical civic windows */}
            <rect x="706" y="138" width="28" height="58" rx="2" fill="var(--accent-light)" opacity="0.82" />
            <rect x="748" y="138" width="28" height="58" rx="2" fill="var(--accent-light)" opacity="0.72" />
            <rect x="790" y="138" width="28" height="58" rx="2" fill="var(--accent-light)" opacity="0.86" />
            <rect x="832" y="148" width="56" height="80" rx="28" fill="var(--accent-light)" opacity="0.95" />
            <rect x="900" y="138" width="28" height="58" rx="2" fill="var(--accent-light)" opacity="0.86" />
            {/* Resolved high-contrast civic board */}
            <rect x="945" y="142" width="60" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--accent-light)" strokeWidth="2" />
            <line x1="954" y1="154" x2="995" y2="154" stroke="var(--accent-light)" strokeWidth="3" />
            <line x1="954" y1="164" x2="988" y2="164" stroke="var(--text-primary)" strokeWidth="2" />

            {/* Ground & Continuous Illuminated Ramp */}
            <rect x="0" y="228" width="1200" height="52" fill="var(--street-fill)" />
            <line x1="0" y1="228" x2="1200" y2="228" stroke="var(--accent-light)" strokeWidth="2.5" />
            <polygon points="180,228 320,228 320,252 225,252" fill="var(--accent-light)" opacity="0.45" />

            {/* Illuminated Accessible Kiosk */}
            <rect x="470" y="142" width="38" height="86" rx="5" fill="var(--bg-elevated)" stroke="var(--accent-light)" strokeWidth="2" />
            <rect x="477" y="152" width="24" height="32" rx="3" fill="var(--accent-light)" />

            {/* Citizens Moving Freely */}
            <g transform="translate(260, 152)" fill="var(--foreground-fill)" stroke="var(--accent-light)" strokeWidth="2">
              <circle cx="20" cy="12" r="9" />
              <path d="M15 24l12 22h18v18" fill="none" strokeWidth="4" />
              <circle cx="20" cy="56" r="16" fill="none" strokeWidth="3" />
            </g>
            <g transform="translate(380, 134)" fill="var(--foreground-fill)" stroke="var(--text-primary)" strokeWidth="1.5">
              <circle cx="16" cy="12" r="9" />
              <path d="M9 24h14l4 34-6 34h-7l2-28-6 28H5l4-36V24Z" />
              <line x1="23" y1="48" x2="58" y2="92" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <g transform="translate(550, 136)" fill="var(--foreground-fill)" stroke="var(--text-primary)" strokeWidth="1.5">
              <circle cx="16" cy="12" r="9" />
              <path d="M9 24h14l4 34-6 32h-7l2-28-6 28H5l4-34V24Z" />
              <rect x="27" y="38" width="9" height="14" rx="2" fill="var(--accent-light)" stroke="none" />
            </g>
          </svg>

          <figcaption className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] px-5 py-4">
            <span className="text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-light)]">Resolved Scene:</strong> Ramp access,
              labeled transit controls, and high-contrast public notices all working together.
            </span>

            <button
              type="button"
              onClick={handleDownloadReport}
              className="touch-target inline-flex items-center gap-2 rounded-full bg-[var(--accent-light)] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-light-hover)]"
            >
              <span>Download 2026 Report (.md) ↗</span>
            </button>
          </figcaption>
        </figure>

        {/* Live download confirmation */}
        <div className="sr-only" role="status" aria-live="polite">
          {downloadNote}
        </div>

        {/* Contact Form + Team Credits */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Accessible Contact Form */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Connect with the {SITE_CONFIG.brandName} team
            </h3>
            <p className="mt-2 text-base text-[var(--text-secondary)]">
              Ask for an accessibility review, report a public website barrier, or volunteer for
              citizen usability testing.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Full name <span className="text-[var(--accent-light)]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="touch-target w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-sm font-semibold text-[var(--status-fail)]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Email address <span className="text-[var(--accent-light)]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="touch-target w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-sm font-semibold text-[var(--status-fail)]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-org"
                    className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Agency or community group (optional)
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="touch-target w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="touch-target w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
                  >
                    <option value="Request a website audit">Request a website audit</option>
                    <option value="Join citizen testing panel">Join citizen testing panel</option>
                    <option value="Report a barrier on a public site">Report a barrier on a public site</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
                >
                  Message <span className="text-[var(--accent-light)]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-sm font-semibold text-[var(--status-fail)]">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="touch-target inline-flex items-center justify-center rounded-lg bg-[var(--accent-light)] px-6 py-3 text-base font-bold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-light-hover)]"
              >
                Send Message
              </button>

              <div role="status" aria-live="polite" aria-atomic="true">
                {submittedNote && (
                  <p className="rounded-lg border border-[var(--status-pass)] bg-[var(--bg-primary)] p-4 text-sm font-semibold text-[var(--text-primary)]">
                    {submittedNote}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Team Credits */}
          <aside className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                Team Credits
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                {SITE_CONFIG.teamName}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Built with disabled residents, civic designers, and public-sector engineers working
                together toward barrier-free digital services.
              </p>

              <ul className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-5">
                {TEAM_CREDITS.map((member) => (
                  <li
                    key={member.name}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                      {member.role}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                      {member.name}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{member.focus}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
