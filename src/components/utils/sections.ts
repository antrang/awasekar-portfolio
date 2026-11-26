export interface PortfolioSectionDef {
  id: "work" | "career" | "telemetry" | "stack" | "contact";
  href: `#${"work" | "career" | "telemetry" | "stack" | "contact"}`;
  label: string;
  mobileLabel: string;
  consoleTitle: string;
  keywords: string;
}

export const PORTFOLIO_NAV_SECTIONS: readonly PortfolioSectionDef[] = [
  {
    id: "work",
    href: "#work",
    label: "SYSTEMS",
    mobileLabel: "Systems",
    consoleTitle: "Jump to Shipped Systems (Ocean, Prism, Radar, Plectrum)",
    keywords: "work systems ocean prism radar plectrum projects",
  },
  {
    id: "career",
    href: "#career",
    label: "CAREER",
    mobileLabel: "Career",
    consoleTitle: "Jump to Career Progression",
    keywords: "career progression amber turing 5x crimson junglee bits",
  },
  {
    id: "telemetry",
    href: "#telemetry",
    label: "TELEMETRY",
    mobileLabel: "Commits",
    consoleTitle: "Jump to LED Commit Matrix",
    keywords: "commits telemetry github matrix led",
  },
  {
    id: "stack",
    href: "#stack",
    label: "STACK",
    mobileLabel: "Stack",
    consoleTitle: "Jump to Technical Stack & Credentials",
    keywords: "stack skills certs credentials",
  },
  {
    id: "contact",
    href: "#contact",
    label: "CONTACT",
    mobileLabel: "Contact",
    consoleTitle: "Jump to Advisory & Contact",
    keywords: "contact email advisory linkedin github",
  },
] as const;
