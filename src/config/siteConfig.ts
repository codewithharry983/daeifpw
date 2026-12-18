export interface NavItem {
  id: string;
  number: string;
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  // TODO: Replace bracketed defaults with your project details
  brandName: 'A11Y PUBLIC',
  projectTitle: 'Digital Accessibility Evaluation and Improvement for Public Websites',
  teamName: 'Public Web Accessibility Research Team',
  ctaLabel: 'Explore the Audit',
  contactEmail: 'accessibility@public-audit.org',
  lastUpdated: 'December 2026',
  navItems: [
    { id: 'evaluate', number: '01', label: 'Evaluate', href: '#evaluate' },
    { id: 'findings', number: '02', label: 'Findings', href: '#findings' },
    { id: 'improve', number: '03', label: 'Improve', href: '#improve' },
    { id: 'impact', number: '04', label: 'Impact', href: '#impact' },
    { id: 'get-involved', number: '05', label: 'Get Involved', href: '#get-involved' },
  ] as NavItem[],
};
