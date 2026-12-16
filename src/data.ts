export interface Panel {
  title: string;
  items: string[];
  /** 0–1, how full the proficiency bar draws */
  level: number;
  note?: string;
}

export const panels: Panel[] = [
  {
    title: "frameworks i use a lot",
    items: ["UIKit", "SwiftUI", "Observation", "CoreData", "XCTest"],
    level: 0.85,
  },
  {
    title: "tools & tech",
    items: ["git", "cocoapods / spm", "circleci", "jira", "figma", "notion"],
    level: 0.7,
    note: "notion: best thing since sliced bread.",
  },
  {
    title: "now learning",
    items: ["React", "TypeScript", "GSAP", "Vite"],
    level: 0.4,
    note: "this site is my sandbox. every animation here is hand-built.",
  },
  {
    title: "education",
    items: ["B.A. computer science", "new jersey institute of technology"],
    level: 1,
  },
];

export const marqueeWords = [
  "swift",
  "swiftui",
  "uikit",
  "react",
  "typescript",
  "gsap",
  "figma",
  "motion",
  "craft",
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
