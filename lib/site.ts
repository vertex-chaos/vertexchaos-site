// Brand values, links and verifiable facts. Pages import from here; never hardcode.
export const site = {
  name: "Vertex Chaos",
  brand: "vertex_chaos",
  url: "https://vertexchaos.com",
  owner: "Jose Valdes",
  location: "Portland, OR",
  email: "automation@vertexchaos.com",
  rate: "$117.77/hr",
  formspreeId: "mqevnego",
  description:
    "Fixed-price Active Directory, Microsoft 365 and ops automation work for small and mid-sized companies, by a U.S.-based engineer with 22 years in enterprise Windows infrastructure.",
  links: {
    github: "https://github.com/vertex-chaos",
    linkedin: "https://www.linkedin.com/in/javalace/",
  },
  nav: [
    { label: "Services", href: "/#services" },
    { label: "Results", href: "/#results" },
    { label: "Process", href: "/#process" },
    { label: "Pricing", href: "/#pricing" },
  ],
  cta: { label: "Start a project", href: "/#contact" },
} as const;

export const mailto = `mailto:${site.email}`;
