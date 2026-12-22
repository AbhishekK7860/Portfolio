/**
 * Central site configuration.
 * Verified public contact links from AbhishekK7860/Portfolio.
 */

export interface NavSection {
  id: string;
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

  hero: {
    headline: "Abhishek Kesarwani",
    summary:
      "Full-stack, AI and 3D web developer building websites, business software and AI systems that hold up in production.",
    primaryCta: { label: "See what I build", href: "#work" },
    secondaryCta: { label: "Start a freelance project", href: "#contact" },
  },

  nav: [
    { id: "work", label: "Work" },
    { id: "about", label: "About" },
    { id: "notes", label: "Notes" },
    { id: "contact", label: "Contact" },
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
