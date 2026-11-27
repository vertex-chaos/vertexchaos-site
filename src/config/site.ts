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

  owner: "Jose Valdes",
  location: "Portland, OR",

  // Meta description default + JSON-LD description.
  subhead:
    "Fixed-price Active Directory, Microsoft 365 and ops automation work for small and mid-sized companies, by a U.S.-based engineer with 22 years in enterprise Windows infrastructure.",

  // Facts shown once, on the home page spec sheet. Keep them verifiable.
  facts: [
    { k: "Experience", v: "22 years, enterprise Windows infrastructure" },
    { k: "Track record", v: "100% Job Success Score on Upwork" },
    { k: "Based in", v: "Portland, OR · works remote, async" },
    { k: "Languages", v: "English, Spanish" },
    { k: "Hourly", v: "$117.77/hr for work outside a package" },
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
