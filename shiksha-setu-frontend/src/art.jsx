// Line icons and the colour set used by the site.
const paths = {
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6",
  book: "M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  database: "M4 6c0-4 16-4 16 0s-16 4-16 0zM4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  cloud: "M7 18a4 4 0 010-8 6 6 0 0111.6 1.5A3.5 3.5 0 0118 18z",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5",
  play: "M8 5l11 7-11 7z",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 018 0v3",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6",
  list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  user: "M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0",
  users: "M9 5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM2 20c1-7 13-7 14 0M16 5a3.5 3.5 0 010 7M18 15c2 0 4 2 4 5",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  tag: "M3 12V4h8l10 10-8 8zM8 8h.01",
  rupee: "M7 5h11M7 9h11M7 5c8 0 8 9 0 9l8 6",
  check: "M4 12l5 5L20 6",
};

export const Icon = ({ name, size = 20 }) => (
  <svg className="ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name] || paths.book} />
  </svg>
);

const subjects = [
  [/java|spring|program|code/i, "code"],
  [/web|react|html|front/i, "globe"],
  [/database|sql/i, "database"],
  [/data|analy|power/i, "chart"],
  [/cloud|deploy|devops/i, "cloud"],
];
export const iconFor = (name = "") => subjects.find(([pattern]) => pattern.test(name))?.[1] || "book";
