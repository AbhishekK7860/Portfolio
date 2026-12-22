/**
 * Central site configuration.
 * Verified public contact links from AbhishekK7860/Portfolio & LinkedIn.
 */

export interface NavSection {
  href: string;
  label: string;
}

export interface SocialLink {
  key: string;
  label: string;
  href: string;
}

export const site = {
  shortName: "Abhishek",
  fullName: "Abhishek Kesarwani",
  monogram: "AK",
  role: "Full-stack, AI & 3D web developer",
  location: "Prayagraj, India",
  education: "BCA, exp. 2027",
  availability: "Open to freelance projects",

  currentWork: {
    company: "Kinetic Drive Tech Solutions",
    role: "Software & 3D Web Developer",
    period: "2024 — Present",
    siteLabel: "kineticdrive.in",
    siteUrl: "https://kineticdrive.in",
    summary:
      "Currently working at Kinetic Drive Tech Solutions — built the flagship company website (kineticdrive.in) along with full-stack web platforms, interactive 3D interfaces and AI workflows.",
  },

  hero: {
    headline: "Abhishek Kesarwani",
    summary:
      "Full-stack, AI and 3D web developer building interactive websites, business software and AI systems that hold up in production.",
    primaryCta: { label: "Explore work", href: "/work" },
    secondaryCta: { label: "Enter 3D Lab", href: "/lab" },
  },

  nav: [
    { href: "/", label: "Home" },
    { href: "/work", label: "Work" },
    { href: "/lab", label: "3D Lab" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ] satisfies NavSection[],

  socials: {
    github: {
      key: "github",
      label: "GitHub",
      href: "https://github.com/AbhishekK7860",
    },
    linkedin: {
      key: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/",
    },
    medium: {
      key: "medium",
      label: "Medium",
      href: "https://medium.com/@mrzubane786",
    },
    instagram: {
      key: "instagram",
      label: "Instagram",
      href: "https://instagram.com/abhi_786020",
    },
    email: {
      key: "email",
      label: "Email",
      href: "mailto:mrzubane786@gmail.com",
    },
  },

  emailAddress: "mrzubane786@gmail.com",
} as const;

export type Site = typeof site;
