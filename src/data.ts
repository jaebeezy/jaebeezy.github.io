/** Short facts under the /about text. */
export const facts = [
  { label: "studied", value: "b.a. computer science, njit" },
];

/** The list on /work. Labels and items show exactly as written here (case included). */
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
