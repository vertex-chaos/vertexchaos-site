// Brand values, links and verifiable facts. Pages import from here; never hardcode.
// Everything in this object ships in the public JS bundle. Do not add email addresses (owner approval
// required; the approved address is hello@vertexchaos.com), rates or prices. Tests scan dist/ for both.
export const site = {
  // Brand is always lowercase in copy: "vertex chaos". Never "Vertex Chaos".
  name: "vertex chaos",
  legalName: "vertex chaos llc",
  brand: "vertex_chaos",
  url: "https://vertexchaos.com",
  owner: "Jose Valdes",
  location: "Portland, OR",
  formspreeId: "mqevnego",
  title: "Systems Architect & Automation Consultant",
  description:
    "vertex chaos is the infrastructure consulting practice of Jose Valdes, a systems architect with 22+ years in enterprise Windows, Linux and cloud environments. Active Directory, Microsoft 365, PowerShell and Python automation, CI/CD and AI workflows, delivered as fixed-scope engagements.",
  links: {
    github: "https://github.com/vertex-chaos",
    linkedin: "https://www.linkedin.com/in/javalace/",
    upwork: "https://www.upwork.com/freelancers/~01cae463b2a11d1fcb",
  },
  nav: [
    { label: "Services", href: "/#services" },
    { label: "Work", href: "/#work" },
    { label: "Experience", href: "/#experience" },
    { label: "Packages", href: "/#packages" },
    { label: "FAQ", href: "/#faq" },
  ],
  // Header and footer call to action: links to site.links.upwork.
  cta: { label: "Hire me on Upwork" },
} as const;

