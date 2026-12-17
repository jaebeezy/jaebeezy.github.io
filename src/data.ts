/** Short facts under the /about text. */
export const facts = [
  { label: "based in", value: "brooklyn, nyc" },
  { label: "studied", value: "b.a. computer science, njit" },
  { label: "background", value: "applied mathematics" },
];

export interface WorkItem {
  name: string;
  /** Shown small, before the name. */
  role: string;
  href: string;
}

/** Rows in /work. Add new projects here, most recent first. */
export const work: WorkItem[] = [
  { name: "jae-young.com", role: "design & build", href: "https://github.com/jaebeezy/jaebeezy.github.io" },
  {
    name: "fieldwire",
    role: "ios",
    href: "https://apps.apple.com/us/app/fieldwire-construction-app/id780165517",
  },
];

/** The toolbox under /work. */
export const stack = [
  { label: "ios", items: ["swift", "swiftui", "uikit", "observation", "core data", "xctest"] },
  { label: "web", items: ["react", "typescript", "gsap", "three.js"] },
  { label: "tools", items: ["git", "spm", "circleci", "figma", "notion"] },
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
