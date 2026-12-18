# CITNC — Digital Accessibility Evaluation and Improvement for Public Websites

An interactive, WCAG 2.2 AA-compliant single-page experience exploring how public-sector websites are audited and improved for every citizen.

## Run Locally

```bash
npm install && npm run dev
```

Build for production:

```bash
npm run build
```

## Customizing Placeholders

Centralized project placeholders (`brandName`, `teamName`, `ctaLabel`, `contactEmail`, `lastUpdated`) are located in [`src/config/siteConfig.ts`](src/config/siteConfig.ts).  
Color tokens and theme variables are located in [`src/styles/tokens.css`](src/styles/tokens.css).  
Each Hero and Finale visual layer in [`src/components/Hero.tsx`](src/components/Hero.tsx) and [`src/components/ChapterGetInvolved.tsx`](src/components/ChapterGetInvolved.tsx) is tagged with a `TODO` comment so you can drop custom assets into `/public/assets/`.

## WCAG 2.2 AA Verification Checklist

- [ ] **Automated Scan (axe DevTools / Deque axe)**: Run on Desktop (1440px) and Mobile (375px) across Dark, Light, and High-Contrast modes with 0 critical or serious violations.
- [ ] **Lighthouse Accessibility Audit**: Score 100 on Desktop & Mobile; verify contrast ratios (`>= 4.5:1` normal text, `>= 3:1` large text & UI components), landmark regions, and `lang="en"`.
- [ ] **Keyboard-Only Navigation**:
  - Tab from top of page -> verify "Skip to main content" and "Skip animation" appear clearly.
  - Navigate every header link, Hero barrier marker, and Accessibility Toolbar control using `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`.
  - Confirm `3px` visible focus rings (`>= 3:1` contrast) and zero keyboard traps.
- [ ] **Screen Reader Check (NVDA / VoiceOver)**:
  - Verify single `<h1>` and sequential headings (`h1` -> `h2`).
  - Confirm live-region announcements when changing settings in the Accessibility Toolbar.
  - Confirm decorative SVG layers are hidden (`aria-hidden="true"`) while meaningful scene summaries and buttons have descriptive labels.
- [ ] **Reflow & Zoom (WCAG 1.4.4 / 1.4.10)**: Test at `320px` width and `200%` browser zoom with no horizontal scrolling or clipped text.
- [ ] **Motion & Preferences (WCAG 2.3.3)**: Verify `prefers-reduced-motion: reduce`, `prefers-color-scheme: light/dark`, "Pause all animation", and "Reduce motion" disable Lenis, GSAP timelines, and mouse parallax.
