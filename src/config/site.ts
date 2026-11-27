export const site = {
  brand: "vertex_chaos",
  domain: "vertexchaos.com",
  domainLabel: "vertexchaos.com — consulting",
  email: "automation@vertexchaos.com",
  rate: "$117.77/hr",

  githubOrg: "vertex-chaos",
  githubOrgBase: "https://github.com/vertex-chaos",
  githubSiteRepo: "vertexchaos-site",
  githubSiteRepoUrl: "https://github.com/vertex-chaos/vertexchaos-site",

  headline: "Infrastructure automation,\nAI workflows, and practical ops.",
  subhead:
    "Active Directory, M365, PowerShell, and AI-powered automation for small and mid-sized businesses. U.S.-based, remote. Bilingual EN/ES.",

  trustItems: [
    "22+ years enterprise infrastructure",
    "Upwork 100% Job Success Score",
    "U.S.-based · Remote-friendly · Bilingual EN/ES",
    "PowerShell · Python · n8n · Claude · Azure · AD",
  ],

  links: {
    email: "mailto:automation@vertexchaos.com",
    github: "https://github.com/vertex-chaos",
    linkedin: "https://www.linkedin.com/in/javalace/",
    portfolio: "/work",
    contact: "/contact",
    services: "/services",
  },

  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
  ],

  // Primary CTA shown as a button in the header (desktop + mobile menu).
  cta: { label: "Start a project", href: "/contact" },
} as const;

export const testimonials: { quote: string; author: string; title: string }[] = [
  { quote: "", author: "", title: "" },
  { quote: "", author: "", title: "" },
  { quote: "", author: "", title: "" },
];
