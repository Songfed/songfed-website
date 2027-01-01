import { name, version } from "./project";

/** The day the other projects' documentation and code were last read. Change it after a new check. */
export const checked = "30 December 2026";

/** In the order of the cells in each row. */
export const projects = [
  { name, url: "/features/" },
  { name: "Funkwhale", url: "https://www.funkwhale.audio/features/" },
  { name: "Songhive", url: "https://pypi.org/project/songhive/" },
  { name: "Bandwagon", url: "https://github.com/EmissarySocial/bandwagon" },
  { name: "Mirlo", url: "https://github.com/funmusicplace/mirlo" },
  { name: "plyr.fm", url: "https://docs.plyr.fm" },
  { name: "Jerboa", url: "https://codeberg.org/kupych/jerboa" },
];

/** `true` yes, `false` not found, "~" partly, "?" not clear. A note may follow after a space. */
type Cell = boolean | string;
export interface Row {
  feature: string;
  cells: Cell[];
}
export interface Group {
  title: string;
  rows: Row[];
}
const y = true;
const n = false;
const row = (feature: string, ...cells: Cell[]): Row => ({ feature, cells });

// Columns: Songfed, Funkwhale, Songhive, Bandwagon, Mirlo, plyr.fm, Jerboa
export const groups: Group[] = [
  {
    title: "Listening and talking",
    rows: [
      row("Waveform of the track", y, n, n, n, n, "~ Small level bars", y),
      row(
        "Comments on tracks",
        y,
        n,
        "+ As fediverse replies",
        "~ Replies, not on the song page",
        n,
        "+ If the artist allows",
        y,
      ),
      row("Comments pinned to a second", y, n, n, n, n, y, y),
      row("Likes or favorites", y, y, y, y, y, y, n),
      row("Reposts", y, n, y, y, n, n, n),
      row("Follow artists", y, y, y, y, y, "+ Uses your Bluesky follows", n),
      row("Feed of artists you follow", y, "?", y, y, y, y, n),
      row("Notifications", y, y, "+ Also by email", y, "+ Also by email", "?", n),
      row("Playlists", y, y, y, n, n, y, "~ Setlists"),
      row("Radio stations", n, y, y, n, n, y, n),
      row("Podcast subscriptions", n, y, y, n, n, n, n),
      row("Lyrics", n, "?", n, y, y, n, y),
      row(
        "Sends plays to a listening log",
        n,
        "+ ListenBrainz",
        "+ Last.fm, Libre.fm",
        n,
        n,
        "+ teal.fm",
        n,
      ),
      row("Works with Subsonic apps", n, y, y, n, "+ For bought music", y, n),
      row("Own phone app", n, "+ Android", n, n, n, "+ iPhone, test version", n),
    ],
  },
  {
    title: "Publishing",
    rows: [
      row("Upload your own music", y, y, y, y, y, y, y),
      row("Albums", y, y, y, y, y, y, "~ Songs with versions"),
      row(
        "Tracks not everyone can hear",
        "+ Private, unlisted",
        y,
        y,
        "~ Drafts, paid albums",
        "~ Drafts, for subscribers",
        y,
        "+ Only your band",
      ),
      row("Downloads", y, "~", y, y, y, y, "?"),
      row("Player for other websites", y, y, y, y, y, y, n),
      row("RSS feeds", y, y, y, y, y, n, n),
      row("Sell music", n, n, y, y, y, "~ Links to your store", n),
      row("Paid support from fans", n, n, "~ Server membership", y, y, "~ Support link", n),
      row("Sell merch", n, n, n, n, y, n, n),
      row("Posts and news", n, n, y, y, y, n, n),
      row("Live broadcasts", n, n, y, n, n, n, n),
      row("Work on song versions with a band", n, n, n, n, n, n, y),
    ],
  },
  {
    title: "Between servers",
    rows: [
      row(
        "Protocol",
        "ActivityPub",
        "ActivityPub",
        "ActivityPub",
        "ActivityPub",
        "ActivityPub",
        "AT Protocol",
        "None",
      ),
      row("Follow artists from Mastodon", y, y, y, y, "+ If the artist allows", n, n),
      row("Music shows up on Mastodon", y, y, y, y, y, n, n),
      row("Follow artists on other servers", y, y, y, y, n, "~ One shared network", n),
      row("Mastodon replies become comments", y, n, y, "~ Replies, not on the song page", n, n, n),
      row(
        "Comments keep their second on other servers",
        y,
        n,
        n,
        n,
        n,
        "~ Other apps can read them",
        n,
      ),
      row("Playlists travel between servers", n, y, y, n, n, "~ Other apps can read them", n),
    ],
  },
  {
    title: "Running a server",
    rows: [
      row("Guide for your own server", y, y, y, "+ As part of Emissary", y, n, y),
      row("Docker setup", y, y, y, "+ Emissary", y, n, y),
      row("S3-compatible storage", y, y, y, "+ Emissary", y, n, y),
      row("Reports from users", y, y, y, n, y, y, n),
      row("Block whole servers", y, y, y, y, n, n, n),
      row("Your own name and logo", y, y, "~ Name", y, y, n, n),
      row("Documented API", y, y, y, n, y, y, n),
      row("Several languages", "~ English, ready for more", y, y, n, y, n, n),
      row("Two-factor sign-in", n, n, y, n, y, "~ Depends on your account", n),
    ],
  },
  {
    title: "The project",
    rows: [
      row("License", "AGPL-3.0", "AGPL-3.0", "AGPL-3.0", "AGPL-3.0", "AGPL-3.0", "MIT", "AGPL-3.0"),
      row(
        "Written in",
        "TypeScript",
        "Python",
        "Python",
        "Go, templates",
        "TypeScript",
        "TypeScript, Zig",
        "Go",
      ),
      row(
        "What was checked",
        version,
        "2.0.18, website and docs",
        "0.4.29, code",
        "December 2026, code",
        "1.8.0, code",
        "December 2026, code",
        "December 2026, README",
      ),
    ],
  },
];

interface Answer {
  kind: "yes" | "no" | "part" | "unknown" | "text";
  /** What screen readers and the Markdown version say. */
  word: string;
  note: string;
}
const kinds = {
  "+": ["yes", "Yes"],
  "~": ["part", "Partly"],
  "?": ["unknown", "Not clear"],
} as const;

export function answer(cell: Cell): Answer {
  if (cell === true) {
    return { kind: "yes", word: "Yes", note: "" };
  }

  if (cell === false) {
    return { kind: "no", word: "No", note: "" };
  }

  const mark = kinds[cell[0] as keyof typeof kinds];

  if (!mark) {
    return { kind: "text", word: "", note: cell };
  }

  return { kind: mark[0], word: mark[1], note: cell.slice(2) };
}

const plain = (cell: Cell) => {
  const { word, note } = answer(cell);

  return [word, note].filter(Boolean).join(": ");
};

export const comparisonMarkdown = groups
  .map(
    (group) =>
      `**${group.title}**\n\n| Feature | ${projects.map((p) => p.name).join(" | ")} |\n|${" --- |".repeat(projects.length + 1)}\n${group.rows
        .map((r) => `| ${r.feature} | ${r.cells.map(plain).join(" | ")} |`)
        .join("\n")}`,
  )
  .join("\n\n");

const symbols = { yes: "✓", no: "–", part: "~", unknown: "?", text: "" };

const cellHtml = (cell: Cell) => {
  const { kind, word, note } = answer(cell);
  const mark = word
    ? `<span class="mark" aria-hidden="true">${symbols[kind]}</span><span class="sr">${word}${note ? ": " : ""}</span>`
    : "";

  return `<td class="${kind}">${mark}${note ? `<span class="note">${note}</span>` : ""}</td>`;
};

/** One line, without blank lines, so that Markdown leaves it alone. */
export const comparisonHtml = `<section class="compare" aria-label="Comparison table" tabindex="0"><table><thead><tr><th scope="col">Feature</th>${projects
  .map((p) => `<th scope="col"><a href="${p.url}">${p.name}</a></th>`)
  .join("")}</tr></thead>${groups
  .map(
    (g) =>
      `<tbody><tr class="group"><th colspan="${projects.length + 1}" scope="rowgroup"><span>${g.title}</span></th></tr>${g.rows
        .map((r) => `<tr><th scope="row">${r.feature}</th>${r.cells.map(cellHtml).join("")}</tr>`)
        .join("")}</tbody>`,
  )
  .join("")}</table></section>`;
