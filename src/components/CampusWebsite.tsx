import { FormEvent, useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { ChapterEvaluate } from './ChapterEvaluate';
import { AuditDashboard } from './AuditDashboard';
import { ChapterFindings } from './ChapterFindings';
import { ChapterImprove } from './ChapterImprove';
import { FixesGallery } from './FixesGallery';
import { ChapterImpact } from './ChapterImpact';
import { AboutAndFooter } from './AboutAndFooter';
import { AccessibilityToolbar } from './AccessibilityToolbar';
import { AccessibilityPlatform } from './AccessibilityPlatform';
import { Scene } from './Scene';

interface CampusWebsiteProps {
  onReplayPortal: () => void;
  justEntered: boolean;
  portalComplete: boolean;
}

interface DepartmentInfo {
  id: string;
  code: string;
  name: string;
  degree: string;
  overview: string;
  labs: string[];
  focus: string;
}

const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'cse',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    degree: 'B.E. · 4 Years',
    overview:
      'Focuses on algorithms, distributed systems, cloud engineering, cybersecurity, and accessible human-computer interaction.',
    labs: ['Full-Stack & Cloud Studio', 'Digital Accessibility Evaluation Lab', 'High-Performance Systems Lab'],
    focus: 'Software architecture, inclusive UI engineering, and civic-tech systems.',
  },
  {
    id: 'aiml',
    code: 'AI & ML',
    name: 'Artificial Intelligence & Machine Learning',
    degree: 'B.E. · 4 Years',
    overview:
      'Covers statistical learning, neural architectures, computer vision, natural language processing, and ethical AI.',
    labs: ['Applied Vision & NLP Lab', 'Edge AI Compute Node', 'Responsible AI Sandbox'],
    focus: 'Assistive intelligence, automated screen-reader captioning, and predictive modeling.',
  },
  {
    id: 'ise',
    code: 'ISE',
    name: 'Information Science & Engineering',
    degree: 'B.E. · 4 Years',
    overview:
      'Blends data engineering, web standards compliance, enterprise databases, and human-centered software design.',
    labs: ['Data Engineering & BI Lab', 'Web Standards & WCAG Testing Bench', 'Cyber Resilience Lab'],
    focus: 'Enterprise platforms, resilient APIs, and public-sector digital services.',
  },
  {
    id: 'ece',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    degree: 'B.E. · 4 Years',
    overview:
      'Combines VLSI design, embedded controllers, IoT sensor networks, and assistive hardware prototyping.',
    labs: ['Embedded & IoT Integration Lab', 'VLSI CAD Studio', 'Signal & Comm Systems Lab'],
    focus: 'Smart campus infrastructure, tactile hardware interfaces, and 5G systems.',
  },
  {
    id: 'mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    degree: 'B.E. · 4 Years',
    overview:
      'Delivers hands-on training in CAD/CAM, robotics, thermal engineering, sustainable manufacturing, and ergonomic design.',
    labs: ['Additive Manufacturing & 3D Print Bay', 'Robotics & Mechatronics Cell', 'CAD Simulation Lab'],
    focus: 'Clean mobility, inclusive industrial design, and precision automation.',
  },
  {
    id: 'civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    degree: 'B.E. · 4 Years',
    overview:
      'Shapes sustainable green buildings, universal-design urban infrastructure, transportation engineering, and GIS.',
    labs: ['Structural & Material Testing Lab', 'Universal Physical Access Studio', 'Environmental & GIS Lab'],
    focus: 'Barrier-free public architecture, tactile walkways, and smart urban drainage.',
  },
];

const NAV_LINKS = [
  { href: '#welcome', label: 'Welcome' },
  { href: '#about-us', label: 'About Us' },
  { href: '#academics', label: 'Academics' },
  { href: '#departments', label: 'Departments' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#campus-life', label: 'Campus Life' },
  { href: '#placements', label: 'Placements' },
  { href: '#accessibility-project', label: 'Audit Lab' },
  { href: '#contact-us', label: 'Contact Us' },
];

export function CampusWebsite({
  onReplayPortal,
  justEntered,
  portalComplete,
}: CampusWebsiteProps) {
  const { isMotionDisabled } = useAccessibility();
  const [selectedDeptId, setSelectedDeptId] = useState(DEPARTMENTS[0].id);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });
  const [showThreeUiModal, setShowThreeUiModal] = useState(false);

  // Seamless view switching between Campus Homepage and Dedicated Accessibility Experience
  const [activeView, setActiveView] = useState<'campus' | 'accessibility'>('campus');
  const [viewFadeOut, setViewFadeOut] = useState(false);
  const [ctaRevealed, setCtaRevealed] = useState(false);
  const hasAnimatedCtaRef = useRef(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('Admissions Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState('');

  const heroHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (justEntered) {
      heroHeadingRef.current?.focus();
    }
  }, [justEntered]);

  // Animate "EXPLORE ACCESSIBILITY ->" ONCE strictly after the spectacles portal completes
  useEffect(() => {
    if (!portalComplete || hasAnimatedCtaRef.current) return;
    hasAnimatedCtaRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      setCtaRevealed(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [portalComplete]);

  const switchView = (nextView: 'campus' | 'accessibility') => {
    if (viewFadeOut || activeView === nextView) return;
    if (isMotionDisabled) {
      window.scrollTo(0, 0);
      setActiveView(nextView);
      return;
    }
    setViewFadeOut(true);
    window.setTimeout(() => {
      window.scrollTo(0, 0);
      setActiveView(nextView);
      setViewFadeOut(false);
    }, 320);
  };

  const activeDept =
    DEPARTMENTS.find((d) => d.id === selectedDeptId) ?? DEPARTMENTS[0];

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isMotionDisabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroParallax({ x: nx * -16, y: ny * -12 });
  };

  const handleHeroPointerLeave = () => {
    setHeroParallax({ x: 0, y: 0 });
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please complete your name, email address, and message before submitting.');
      return;
    }
    setContactError('');
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div
      className={`min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-opacity duration-300 ease-out ${
        viewFadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {activeView === 'accessibility' ? (
        <AccessibilityPlatform
          onBackToHero={() => switchView('campus')}
          onReturnToCampus={() => switchView('campus')}
          onReplayPortal={onReplayPortal}
        />
      ) : (
        <>
          {/* WCAG 2.2 AA Skip Links */}
      <nav aria-label="Skip links" className="skip-links">
        <a
          href="#main-campus-content"
          className="skip-link"
        >
          Skip to main content
        </a>
        <a
          href="#accessibility-project"
          className="skip-link"
        >
          Skip to Accessibility Audit Lab
        </a>
      </nav>

      {/* Sticky Modern College Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <a
            href="#welcome"
            className="touch-target flex shrink-0 items-center gap-2.5 rounded-lg px-2 py-1 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--focus-ring)]"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-display text-sm font-bold tracking-wider text-[var(--accent-light)]"
              aria-hidden="true"
            >
              CI
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-bold tracking-wide text-[var(--text-primary)] sm:text-base">
                A11Y CAMPUS
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                North Campus
              </span>
            </span>
          </a>

          <nav aria-label="Primary campus navigation" className="hidden items-center gap-0.5 xl:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="touch-target inline-flex items-center whitespace-nowrap rounded-md px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onReplayPortal}
              aria-label="Replay 3D eyeglasses portal intro"
              className="touch-target shrink-0 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--accent-light)] hover:text-[var(--accent-light)] sm:px-3.5 sm:py-2"
            >
              <span className="sm:hidden">Lens Portal</span>
              <span className="hidden sm:inline">Look Through Lens Again</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet horizontal-safe wrapped nav */}
        <nav
          aria-label="Campus section quick links"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-2 xl:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[38px] items-center rounded-md px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main-campus-content" tabIndex={-1}>
        {/* 1. WELCOME TO OUR CAMPUS — HERO USING EXACT SUPPLIED CAMPUS PHOTO */}
        <section
          id="welcome"
          aria-labelledby="campus-hero-title"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="relative flex min-h-[calc(100dvh-64px)] items-stretch overflow-hidden border-b border-[var(--border-subtle)]"
        >
          {/* Full-bleed authentic reference campus photo with smooth depth parallax */}
          <div
            className="pointer-events-none absolute inset-[-2%] transition-transform duration-300 ease-out"
            style={{
              transform: isMotionDisabled
                ? 'none'
                : `translate3d(${heroParallax.x}px, ${heroParallax.y}px, 0) scale(1.04)`,
            }}
            aria-hidden="true"
          >
            <img
              src="/assets/citnc-campus.jpg"
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Balanced multi-stop contrast scrim preserving bright campus building architecture */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(5, 9, 19, 0.88) 0%, rgba(5, 9, 19, 0.56) 48%, rgba(5, 9, 19, 0.24) 100%), linear-gradient(180deg, rgba(5, 9, 19, 0.52) 0%, rgba(5, 9, 19, 0.14) 50%, rgba(5, 9, 19, 0.94) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            {/* Upper Band: Cambridge Institute Reveal & Project Title */}
            <div className="max-w-4xl">
              <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#f5b942]/50 bg-[#0b1220]/85 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#f5b942]">
                Cambridge Institute of Technology North Campus · Welcome to Our Campus
              </p>

              <h1
                id="campus-hero-title"
                ref={heroHeadingRef}
                tabIndex={-1}
                className="mt-4 font-display text-2xl font-bold uppercase leading-[1.08] tracking-tight text-white focus:outline-none sm:text-4xl lg:text-5xl"
              >
                DIGITAL ACCESSIBILITY EVALUATION AND IMPROVEMENT FOR PUBLIC WEBSITES
              </h1>

              <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-[#e6eef8] sm:text-lg">
                Making the digital world accessible to everyone.
              </p>
            </div>

            {/* Prominent Dead-Center Post-Portal Glassmorphism Action */}
            <div className="my-6 flex flex-col items-center justify-center py-4 sm:my-8">
              {portalComplete && (
                <button
                  type="button"
                  id="explore-accessibility-cta"
                  onClick={() => switchView('accessibility')}
                  disabled={viewFadeOut}
                  className={`group touch-target relative inline-flex min-h-[54px] items-center justify-center gap-3 overflow-hidden rounded-full border border-[#f5b942]/75 bg-[#091122]/65 px-7 py-3.5 text-sm font-bold uppercase tracking-[0.2em] text-white backdrop-blur-xl transition-all duration-700 ease-out hover:scale-[1.04] hover:border-[#ffd166] hover:bg-[#0b152a]/80 hover:shadow-[0_0_42px_rgba(245,185,66,0.52)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#f5b942] focus-visible:outline-offset-4 sm:px-9 sm:py-4 sm:text-base ${
                    ctaRevealed
                      ? 'translate-y-0 opacity-100'
                      : 'pointer-events-none translate-y-4 opacity-0'
                  }`}
                  style={{
                    boxShadow:
                      '0 0 28px rgba(245, 185, 66, 0.34), inset 0 1px 1px rgba(255, 255, 255, 0.28)',
                  }}
                >
                  <span
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">EXPLORE ACCESSIBILITY</span>
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-block text-lg font-bold text-[#f5b942] transition-transform duration-300 ease-out group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                </button>
              )}
            </div>

            {/* Bottom Band: Primary Links & Campus Metrics */}
            <div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#admissions"
                  className="touch-target inline-flex items-center justify-center rounded-lg bg-[#f5b942] px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#060913] transition hover:bg-[#ffd166]"
                >
                  Admissions &amp; Programs
                </a>
                <button
                  type="button"
                  onClick={() => switchView('accessibility')}
                  className="touch-target inline-flex items-center justify-center rounded-lg border border-white/35 bg-[#0b1220]/85 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:border-[#f5b942] hover:text-[#f5b942]"
                >
                  WCAG 2.2 Accessibility Project
                </button>
              </div>

              {/* Key Campus At-a-Glance Metrics */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/20 pt-5 sm:grid-cols-4 sm:gap-6">
                {[
                  { val: 'AICTE & VTU', sub: 'Approved & Affiliated' },
                  { val: '6 Core', sub: 'Engineering Streams' },
                  { val: '94%+', sub: 'Placement Assistance' },
                  { val: 'WCAG 2.2', sub: 'Inclusive Campus Tech' },
                ].map((stat) => (
                  <div key={stat.val} className="rounded-lg bg-[#060913]/75 p-3 backdrop-blur-sm">
                    <div className="font-display text-lg font-bold text-[#f5b942] sm:text-2xl">
                      {stat.val}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#d8e3f2]">{stat.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT US */}
        <section
          id="about-us"
          aria-labelledby="about-us-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
                01 · About Us
              </p>
              <h2
                id="about-us-heading"
                className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Engineering Excellence in North Bengaluru
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                Cambridge Institute of Technology North Campus, located near Devanahalli and Kempegowda International Airport Road in Kundana, provides a calm, expansive academic environment purpose-built for focused research, multidisciplinary projects, and industry collaboration.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                Guided by our institutional commitment to barrier-free learning, the campus integrates modern engineering laboratories alongside real-world civic impact initiatives—including our Digital Accessibility Evaluation &amp; Improvement Lab for public websites.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5">
                  <h3 className="font-display text-lg font-bold text-[var(--accent-light)]">
                    Our Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Nurture ethical engineers and problem-solvers who build technology and infrastructure that remain accessible to every citizen.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5">
                  <h3 className="font-display text-lg font-bold text-[var(--accent-light)]">
                    Accreditation &amp; Standards
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Approved by AICTE New Delhi, affiliated to Visvesvaraya Technological University (VTU), Belagavi, and driven by outcome-based quality frameworks.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] shadow-2xl">
                <img
                  src="/assets/citnc-campus.jpg"
                  alt="Cambridge Institute of Technology North Campus main academic building and green lawns"
                  className="h-64 w-full object-cover sm:h-80"
                />
                <figcaption className="border-t border-[var(--border-subtle)] px-5 py-4 text-sm text-[var(--text-secondary)]">
                  Main Academic Block &amp; Lush Central Green Lawn — Cambridge Institute of Technology North Campus.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 3. ACADEMICS */}
        <section
          id="academics"
          aria-labelledby="academics-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
                02 · Academics
              </p>
              <h2
                id="academics-heading"
                className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Industry-Aligned Curriculum &amp; Applied Research
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                Our academic structure blends foundational engineering theory with studio-based prototyping, mentored capstone research, and specialized skill tracks tailored to modern industry standards.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  num: '01',
                  title: 'Outcome-Based Learning',
                  desc: 'Continuous laboratory evaluation, peer code reviews, and structured design thinking modules across all eight semesters.',
                },
                {
                  num: '02',
                  title: 'Centers of Excellence',
                  desc: 'Dedicated research incubators for Cloud Native Systems, Applied AI, Embedded IoT, and Public Web Accessibility.',
                },
                {
                  num: '03',
                  title: 'Faculty Mentorship',
                  desc: '1:15 student-faculty mentoring model guiding scholarly publications, hackathons, and patent filings.',
                },
                {
                  num: '04',
                  title: 'Global Certifications',
                  desc: 'Integrated training tracks in AWS Cloud, CISCO Networking, Full-Stack Web Engineering, and W3C WCAG Standards.',
                },
              ].map((card) => (
                <article
                  key={card.num}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <div>
                    <span className="font-display text-xs font-bold tracking-[0.2em] text-[var(--accent-light)]">
                      PILLAR {card.num}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-[var(--text-primary)]">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {card.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. DEPARTMENTS */}
        <section
          id="departments"
          aria-labelledby="departments-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
              03 · Departments
            </p>
            <h2
              id="departments-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Undergraduate Engineering Programs
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)]">
              Select a department to inspect core laboratories, curriculum highlights, and applied research directions.
            </p>

            {/* Accessible interactive department switcher */}
            <div
              role="tablist"
              aria-label="Engineering departments"
              className="mt-8 flex flex-wrap gap-2"
            >
              {DEPARTMENTS.map((dept) => {
                const selected = dept.id === activeDept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    role="tab"
                    id={`dept-tab-${dept.id}`}
                    aria-selected={selected}
                    aria-controls={`dept-panel-${dept.id}`}
                    onClick={() => setSelectedDeptId(dept.id)}
                    className={`touch-target rounded-lg border px-4 py-2.5 text-sm font-bold transition ${
                      selected
                        ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {dept.code} · {dept.name}
                  </button>
                );
              })}
            </div>

            <div
              id={`dept-panel-${activeDept.id}`}
              role="tabpanel"
              aria-labelledby={`dept-tab-${activeDept.id}`}
              className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  {activeDept.name}
                </h3>
                <span className="rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                  {activeDept.degree}
                </span>
              </div>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
                {activeDept.overview}
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Key Specialized Laboratories
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--text-primary)]">
                    {activeDept.labs.map((lab) => (
                      <li key={lab} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[var(--accent-light)]" aria-hidden="true" />
                        <span>{lab}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Career &amp; Research Focus
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeDept.focus}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. ADMISSIONS */}
        <section
          id="admissions"
          aria-labelledby="admissions-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
                  04 · Admissions
                </p>
                <h2
                  id="admissions-heading"
                  className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  Transparent Entry Pathways &amp; Scholarships
                </h2>
              </div>
              <a
                href="#contact-us"
                className="touch-target inline-flex items-center justify-center rounded-lg bg-[var(--accent-light)] px-5 py-3 text-sm font-bold uppercase tracking-wider text-[var(--accent-ink)] hover:bg-[var(--accent-light-hover)]"
              >
                Request Admissions Counseling
              </a>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                {
                  step: 'Pathway A · KCET',
                  title: 'Karnataka CET Counseling',
                  body: 'Admission via Karnataka Examinations Authority (KEA) merit rank with 10+2 Physics, Mathematics, and Chemistry/CS eligibility.',
                },
                {
                  step: 'Pathway B · COMEDK',
                  title: 'National Merit Selection',
                  body: 'All-India engineering entrance counseling for candidates seeking Bachelor of Engineering seats across all six academic specializations.',
                },
                {
                  step: 'Pathway C · Scholarships',
                  title: 'Merit & Need Financial Aid',
                  body: 'Fee concessions for top rank holders, sports achievers, and state/central scholarship portals—guided step by step by our admissions desk.',
                },
              ].map((item) => (
                <article
                  key={item.step}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                    {item.step}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CAMPUS LIFE */}
        <section
          id="campus-life"
          aria-labelledby="campus-life-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
              05 · Campus Life
            </p>
            <h2
              id="campus-life-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              A Vibrant, Barrier-Free Student Community
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)]">
              Beyond classrooms, students build open-source software, robotics prototypes, and accessible civic tools across sprawling green lawns and collaborative studios.
            </p>

            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Innovation & Coding Guilds',
                  detail: 'Weekly peer workshops on open-source engineering, algorithmic problem solving, and WCAG accessibility audits.',
                },
                {
                  title: 'Expansive Green Grounds',
                  detail: 'Lush sunlit campus lawns ideal for outdoor student gatherings, cricket, athletics, and calm study breaks.',
                },
                {
                  title: 'Digital Library & Makerspace',
                  detail: 'High-speed academic journals, IEEE access, quiet reading zones, and rapid prototyping benches.',
                },
                {
                  title: 'Hostels & Transit Network',
                  detail: 'Comfortable residential accommodation and dedicated college buses connecting major Bengaluru North corridors.',
                },
              ].map((life) => (
                <div
                  key={life.title}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6"
                >
                  <h3 className="font-display text-lg font-bold text-[var(--accent-light)]">
                    {life.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {life.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PLACEMENTS */}
        <section
          id="placements"
          aria-labelledby="placements-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
              06 · Placements
            </p>
            <h2
              id="placements-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Training &amp; Career Development Cell
            </h2>
            <p className="mt-3 max-w-3xl text-base text-[var(--text-secondary)]">
              Structured aptitude readiness, mock technical interviews, full-stack bootcamps, and portfolio mentorship connect graduates with global product firms and core engineering companies.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { metric: '180+', label: 'Recruiting Partners', note: 'Software, Cloud, Core Engineering & Consulting' },
                { metric: '₹24 LPA', label: 'Top Career Offer Track', note: 'High-growth engineering & AI product roles' },
                { metric: '94%', label: 'Eligible Placement Support', note: 'Dedicated mock interviews from 6th semester' },
                { metric: '1,200+', label: 'Internship Hours', note: 'Industry-mentored live production projects' },
              ].map((p) => (
                <div
                  key={p.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="font-display text-3xl font-bold text-[var(--accent-light)]">
                    {p.metric}
                  </div>
                  <div className="mt-2 font-display text-base font-bold text-[var(--text-primary)]">
                    {p.label}
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{p.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. PRESERVED CITNC DIGITAL ACCESSIBILITY EVALUATION & IMPROVEMENT LAB */}
        <section
          id="accessibility-project"
          aria-labelledby="accessibility-lab-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-20">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-8">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
                  07 · Accessibility Research Showcase
                </p>
                <h2
                  id="accessibility-lab-heading"
                  className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  Digital Accessibility Evaluation &amp; Improvement for Public Websites
                </h2>
                <p className="mt-3 text-base text-[var(--text-secondary)]">
                  All interactive audit modules from the project—Sample WCAG 2.2 AA Scanner, Public Audit Dashboard, Barrier Findings, Vision Simulator, and Before/After Code Fixes—remain active below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowThreeUiModal(true)}
                className="touch-target rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--accent-light)] hover:text-[var(--accent-light)]"
              >
                Open 3D Scroll Story Scene
              </button>
            </div>
          </div>

          <ChapterEvaluate />
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <AuditDashboard />
          </div>
          <ChapterFindings />
          <ChapterImprove />
          <FixesGallery />
          <ChapterImpact />
        </section>

        {/* 9. CONTACT US */}
        <section
          id="contact-us"
          aria-labelledby="contact-us-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent-light)]">
                08 · Contact Us
              </p>
              <h2
                id="contact-us-heading"
                className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Visit or Connect With Our Team
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                Have questions about engineering admissions, campus tours, or our Digital Accessibility Evaluation research? Send a message directly to the campus office.
              </p>

              <dl className="mt-8 space-y-5 text-sm">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                    Campus Address
                  </dt>
                  <dd className="mt-1.5 text-[var(--text-primary)]">
                    Cambridge Institute of Technology North Campus, Lingadheera Gollahalli, Kundana Post, Devanahalli Taluk, Bengaluru Rural – 562110
                  </dd>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                    Admissions &amp; Research Desk
                  </dt>
                  <dd className="mt-1.5 text-[var(--text-primary)]">
                    admissions@cambridgenorthcampus.edu · Monday – Saturday, 9:00 AM to 4:30 PM
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
              >
                <h3 className="font-display text-2xl font-bold">Campus Inquiry Form</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  All fields marked required are validated clearly for keyboard and screen-reader users.
                </p>

                {contactError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-rose-400 bg-rose-950/60 px-4 py-3 text-sm font-medium text-rose-100"
                  >
                    {contactError}
                  </div>
                )}

                {contactSubmitted && (
                  <div
                    role="status"
                    className="mt-4 rounded-lg border border-emerald-400 bg-emerald-950/60 px-4 py-3 text-sm font-medium text-emerald-100"
                  >
                    Thank you! Your inquiry for Cambridge Institute of Technology North Campus has been recorded cleanly.
                  </div>
                )}

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="citnc-contact-name"
                      className="block text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Full Name <span className="text-[var(--accent-light)]">*</span>
                    </label>
                    <input
                      id="citnc-contact-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="touch-target mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-base text-[var(--text-primary)]"
                      placeholder="Aarav Sharma"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="citnc-contact-email"
                      className="block text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Email Address <span className="text-[var(--accent-light)]">*</span>
                    </label>
                    <input
                      id="citnc-contact-email"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="touch-target mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-base text-[var(--text-primary)]"
                      placeholder="name@example.edu"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="citnc-contact-topic"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Department or Topic
                  </label>
                  <select
                    id="citnc-contact-topic"
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="touch-target mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-base text-[var(--text-primary)]"
                  >
                    <option value="Admissions Inquiry">Admissions &amp; Counseling</option>
                    <option value="Academic Departments">Academic Departments</option>
                    <option value="Accessibility Research Lab">Digital Accessibility Evaluation Lab</option>
                    <option value="Placements Cell">Training &amp; Placements Cell</option>
                  </select>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="citnc-contact-message"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Message <span className="text-[var(--accent-light)]">*</span>
                  </label>
                  <textarea
                    id="citnc-contact-message"
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-base text-[var(--text-primary)]"
                    placeholder="Share your questions regarding admissions, campus visit, or accessibility research..."
                  />
                </div>

                <button
                  type="submit"
                  className="touch-target mt-6 inline-flex items-center justify-center rounded-lg bg-[var(--accent-light)] px-7 py-3 text-sm font-bold uppercase tracking-wider text-[var(--accent-ink)] transition hover:bg-[var(--accent-light-hover)]"
                >
                  Send Campus Message
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Preserved CITNC Project Overview & WCAG Statement Footer */}
        <AboutAndFooter />
      </main>
        </>
      )}

      {/* Optional Modal Viewer for the preserved ThreeUI Kage Scroll Scene */}
      {showThreeUiModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ThreeUI 3D Scroll Story Scene"
          className="fixed inset-0 z-50 bg-[#05070a]"
        >
          <button
            type="button"
            onClick={() => setShowThreeUiModal(false)}
            className="touch-target fixed left-4 top-4 z-[60] rounded-full border border-white/30 bg-[#060913]/90 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md hover:border-[#f5b942] hover:text-[#f5b942]"
          >
            Back to Campus Website
          </button>
          <div className="h-full w-full">
            <Scene />
          </div>
        </div>
      )}

      {/* Persistent CITNC Accessibility Toolbar (Text size, High Contrast, Dyslexia font, Motion, Theme) */}
      <AccessibilityToolbar />
    </div>
  );
}
