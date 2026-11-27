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
  title: "Systems Architect & Automation Consultant",
  description:
    "Vertex Chaos is the infrastructure consulting practice of Jose Valdes, a systems architect with 22+ years in enterprise Windows, Linux and cloud environments. Active Directory, Microsoft 365, PowerShell and Python automation, CI/CD and AI workflows, delivered as fixed-scope engagements.",
  links: {
    github: "https://github.com/vertex-chaos",
    linkedin: "https://www.linkedin.com/in/javalace/",
    upwork: "https://www.upwork.com/freelancers/~01cae463b2a11d1fcb",
  },
  nav: [
    { label: "Services", href: "/#services" },
    { label: "Work", href: "/#work" },
    { label: "Experience", href: "/#experience" },
    { label: "Pricing", href: "/#pricing" },
    { label: "FAQ", href: "/#faq" },
  ],
  cta: { label: "Start a project", href: "/#contact" },
} as const;

export const mailto = `mailto:${site.email}`;
