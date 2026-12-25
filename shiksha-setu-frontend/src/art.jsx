// Icons and illustrations, drawn here so the site needs no image files.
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

const palettes = [
  ["#e8ecff", "#3447d4"],
  ["#fff1d6", "#b86e00"],
  ["#dcf5ea", "#127a57"],
  ["#ffe4df", "#c4432f"],
  ["#efe6ff", "#6b3fc4"],
  ["#dff1fb", "#0b6f99"],
];
export const paletteFor = (id) => palettes[id % palettes.length];

/** A book-cover style picture for a course that has no thumbnail. */
export function Cover({ course }) {
  const [paper, ink] = paletteFor(course.id);
  return (
    <svg className="art" viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="170" fill={paper} />
      <circle cx="272" cy="30" r="62" fill={ink} opacity=".09" />
      <circle cx="30" cy="160" r="48" fill={ink} opacity=".09" />
      <g transform="translate(92 28)">
        <rect x="6" y="8" width="136" height="100" rx="12" fill={ink} opacity=".16" />
        <rect width="136" height="100" rx="12" fill="#fff" />
        <path d="M0 24V12Q0 0 12 0h112q12 0 12 12v12z" fill={ink} />
        {[14, 26, 38].map((x) => <circle key={x} cx={x} cy="12" r="3.5" fill="#fff" opacity=".8" />)}
        <g transform="translate(44 37) scale(2)" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={paths[iconFor(`${course.category?.name} ${course.name}`)]} />
        </g>
      </g>
      <rect x="52" y="142" width="216" height="10" rx="5" fill={ink} opacity=".25" />
    </svg>
  );
}

/** A desk with a video lesson, a stack of books and a cap. */
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 480 400" role="img" aria-label="A laptop playing a lesson, next to books and a graduation cap">
      <ellipse cx="240" cy="210" rx="220" ry="180" fill="#e8ecff" />
      <circle cx="400" cy="70" r="34" fill="#ffc845" opacity=".9" />
      <ellipse cx="240" cy="352" rx="210" ry="14" fill="#1c2340" opacity=".08" />

      {/* laptop */}
      <rect x="92" y="112" width="270" height="176" rx="14" fill="#1c2340" />
      <rect x="104" y="124" width="246" height="152" rx="6" fill="#fff" />
      <rect x="104" y="124" width="246" height="104" fill="#3447d4" />
      <circle cx="227" cy="176" r="26" fill="#fff" />
      <path d="M219 163l22 13-22 13z" fill="#3447d4" />
      <rect x="118" y="212" width="218" height="6" rx="3" fill="#fff" opacity=".35" />
      <rect x="118" y="212" width="90" height="6" rx="3" fill="#ffc845">
        <animate attributeName="width" values="20;218;20" dur="12s" repeatCount="indefinite" />
      </rect>
      <rect x="118" y="240" width="130" height="10" rx="5" fill="#1c2340" opacity=".75" />
      <rect x="118" y="258" width="190" height="7" rx="3.5" fill="#1c2340" opacity=".2" />
      <path d="M60 288h334l-18 22a10 10 0 01-8 4H86a10 10 0 01-8-4z" fill="#2e3763" />

      {/* books */}
      <g>
        <rect x="362" y="316" width="96" height="22" rx="4" fill="#e8604c" />
        <rect x="370" y="294" width="84" height="22" rx="4" fill="#12805c" />
        <rect x="358" y="272" width="90" height="22" rx="4" fill="#ffc845" />
        {[322, 300, 278].map((y) => <rect key={y} x="376" y={y} width="50" height="5" rx="2.5" fill="#fff" opacity=".6" />)}
      </g>

      {/* cap */}
      <g className="bob">
        <path d="M36 112l66-30 66 30-66 30z" fill="#1c2340" />
        <path d="M68 130v30c18 18 50 18 68 0v-30l-34 16z" fill="#2e3763" />
        <path d="M160 116v40" stroke="#ffc845" strokeWidth="5" strokeLinecap="round" />
        <circle cx="160" cy="162" r="8" fill="#ffc845" />
      </g>

      {/* floating notes */}
      <g className="bob late">
        <rect x="316" y="132" width="150" height="54" rx="12" fill="#fff" stroke="#1c2340" strokeOpacity=".08" />
        <circle cx="343" cy="159" r="14" fill="#dcf5ea" />
        <path d="M336 159l5 5 9-10" fill="none" stroke="#12805c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="366" y="148" width="80" height="8" rx="4" fill="#1c2340" opacity=".7" />
        <rect x="366" y="164" width="56" height="7" rx="3.5" fill="#1c2340" opacity=".2" />
      </g>
    </svg>
  );
}
