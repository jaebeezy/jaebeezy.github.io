export const aboutFooter = [
  { label: "made with", value: "react, typescript, gsap" },
];

/** The "tech" lists on /work. Labels and items show exactly as written here (case included). */
export const workSkills = [
  {
    label: "LANGUAGES",
    items: ["Swift", "Objective C", "JavaScript", "TypeScript", "HTML", "CSS", "Python", "SQL"],
  },
  { label: "FRAMEWORKS", items: ["SwiftUI", "UIKit", "Next.js", "React", "Tailwind"] },
  { label: "TOOLS", items: ["Xcode", "VScode", "Claude Code", "Git", "Figma", "Supabase"] },
];

export interface ContactLink {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export const RESUME_URL =
  "https://docs.google.com/document/d/1v2IGFh02mToen-nGwlNMKEI0G7C10LtrTYYfHjQHBpY/edit?usp=sharing";

export const contactLinks: ContactLink[] = [
  { label: "email", value: "jaeyoung9choi@gmail.com", href: "mailto:jaeyoung9choi@gmail.com" },
  { label: "github", value: "@jaebeezy", href: "https://github.com/jaebeezy", external: true },
  { label: "resume", value: "read the cv", href: RESUME_URL, external: true },
  {
    label: "spotify",
    value: "what i'm listening to",
    href: "https://open.spotify.com/user/126332512?si=ec00b95e136b45bb",
    external: true,
  },
];
