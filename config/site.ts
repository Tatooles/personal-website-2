export const siteConfig = {
  name: "Kevin Tatooles",
  title: "Designer, builder, and writer",
  description: "Personal website for projects, essays, and contact details.",
  intro:
    "I build thoughtful digital products, write about process and systems, and keep a running record of what I'm learning.",
  email: "hello@example.com",
  navigation: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/projects", label: "Projects" },
    { href: "/writing", label: "Writing" },
    { href: "/contact", label: "Contact" },
  ],
  socialLinks: [
    { href: "https://github.com/example", label: "GitHub" },
    { href: "https://www.linkedin.com/in/example", label: "LinkedIn" },
  ],
} as const;
