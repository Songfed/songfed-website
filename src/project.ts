import brand from "./brand.json" with { type: "json" };

/**
 * Everything on the site that can change without rewriting a page.
 * The name comes from src/brand.json. The app has its own copy in packages/brand/brand.json.
 */
export const name = brand.name;
export const tagline = brand.tagline;
export const description = brand.description;
/** The plain sentence people search for. Say it once per page. */
export const summary = `${name} is an open source SoundCloud alternative that you can host yourself.`;
export const repositoryUrl = brand.repositoryUrl;
/** Where people ask questions and share ideas. Problems go to the issues. */
export const discussionsUrl = `${repositoryUrl}/discussions`;
/** The newest release, as in the app's CHANGELOG.md. */
export const version = brand.version;
export const release = `Version ${version.replace(/\.0$/, "")}, early release`;
export const releaseUrl = `${repositoryUrl}/releases/tag/v${version}`;
/** A test server with public tracks. Sign-ups are closed there. */
export const demoUrl = brand.demoUrl;

const configuredUrl = process.env.SITE_URL || brand.websiteUrl;
/** Without a real address the build is a preview: search engines are told to stay out. */
export const isPreview = !configuredUrl;
export const siteUrl = (configuredUrl || "http://localhost:4321").replace(/\/+$/, "");

export const license = "AGPL-3.0-or-later";
export const licenseUrl = "https://www.gnu.org/licenses/agpl-3.0.html";
export const updated = "2026-12-30";

/** Only what works and is covered by tests. Plans go in src/content/pages/roadmap.md. */
export interface Feature {
  title: string;
  summary: string;
}
export interface FeatureGroup {
  title: string;
  features: Feature[];
}

export const featureGroups: FeatureGroup[] = [
  {
    title: "Listening and talking",
    features: [
      {
        title: "Timed comments, across servers",
        summary:
          "Pin a comment to a second of a track. It keeps its place on the waveform when it comes from another server, and people can reply to it. A reply from Mastodon that starts with a time is pinned too.",
      },
      {
        title: "Likes, reposts and follows",
        summary:
          "The familiar ways to keep a track and pass it on. You can choose to approve new followers.",
      },
      {
        title: "Feed, search and trending",
        summary: "New tracks from people you follow, and ways to find others.",
      },
      {
        title: "Notifications",
        summary: "See who followed you, liked a track or replied.",
      },
    ],
  },
  {
    title: "Federation",
    features: [
      {
        title: "Between servers",
        summary:
          "Follows, tracks, edits, deletions, likes, reposts and comments travel between servers that run this software.",
      },
      {
        title: "Mastodon and other apps",
        summary:
          "Tracks are sent as ActivityStreams Audio objects with an audio attachment. People on Mastodon can follow, play, favourite, boost and reply. Tested with Mastodon 5.0 on a private network. GoToSocial and Funkwhale work in part.",
      },
    ],
  },
  {
    title: "Publishing",
    features: [
      {
        title: "Audio uploads",
        summary: "MP3, WAV, FLAC, OGG, Opus, M4A and AIFF files, converted to MP3 for playback.",
      },
      {
        title: "Waveforms",
        summary: "Drawn from the audio itself, and used to seek through the track.",
      },
      {
        title: "Public, unlisted and private tracks",
        summary:
          "Choose who can find each track, and whether listeners can download the original file.",
      },
      {
        title: "Playlists",
        summary: "Group tracks into sets. Playlists stay on their own server for now.",
      },
      {
        title: "RSS feeds",
        summary: "Every artist and every public playlist has a feed with the audio included.",
      },
      {
        title: "Player for other websites",
        summary:
          "Copy a line of code to put a track or playlist on your own page, with its waveform and comments. Private tracks have no player.",
      },
    ],
  },
  {
    title: "Running a server",
    features: [
      {
        title: "Moderation",
        summary: "Reports, account suspension, personal blocks and blocks for whole servers.",
      },
      {
        title: "Storage",
        summary: "Keep audio on the local disk or in S3-compatible object storage.",
      },
      {
        title: "Documented REST API",
        summary:
          "Every server describes its API in an OpenAPI 3.1 file, for building other clients.",
      },
      {
        title: "Server settings",
        summary: "Give your server its own name, logo and description, and open or close sign-ups.",
      },
      {
        title: "Docker Compose setup",
        summary: "Four containers start together, and HTTPS certificates are set up for you.",
      },
    ],
  },
];

/**
 * Built and tested, but newer than the release above. After the next release, move these into
 * featureGroups, empty the list, and search the site for "next version".
 */
export const nextFeatures: Feature[] = [
  {
    title: "Statistics for artists",
    summary:
      "Plays for each day and your most played tracks, over 7, 30 or 90 days or 52 weeks. Only you see them. The server keeps a number for each track and day, and nothing about who listened.",
  },
  {
    title: "Use an account from another server",
    summary:
      "Type your handle on the sign-in page to follow, like or comment from your own server, if that server supports it.",
  },
  {
    title: "Bring the people you follow",
    summary:
      "Import the list of people you follow as a CSV file in the format Mastodon uses, and take it with you the same way.",
  },
  {
    title: "Verified profile links",
    summary: "A link on your profile gets a check mark when that page links back to you.",
  },
  {
    title: "Muting",
    summary:
      "Hide someone from your feed, charts, comments and notifications. Follows stay as they are, and the person is not told.",
  },
  {
    title: "Lists of blocked servers",
    summary:
      "Admins can import and export blocked servers as a CSV file in the format Mastodon uses.",
  },
];

/** What the home page and llms.txt lead with. Keep it true: it is covered by tests/federation.test.ts. */
export const difference =
  "Timed comments travel between servers. A comment pinned to a second of a track keeps that second when it comes from another server.";

export const nav = [
  { slug: "how-it-works", label: "How it works" },
  { slug: "features", label: "Features" },
  { slug: "roadmap", label: "Roadmap" },
  { slug: "self-hosting", label: "Self-hosting" },
  { slug: "compare", label: "Compare" },
  { slug: "faq", label: "FAQ" },
];

export const absolute = (path: string) => new URL(path, `${siteUrl}/`).href;

const listed = (features: Feature[]) =>
  features.map((f) => `- **${f.title}**. ${f.summary}`).join("\n");
const featureList = featureGroups.map((g) => `## ${g.title}\n\n${listed(g.features)}`).join("\n\n");

/** Replaces the %TOKENS% used in src/content. */
export const fill = (text: string) =>
  text
    .replaceAll("%NAME%", name)
    .replaceAll("%LICENSE%", license)
    .replaceAll("%REPOSITORY%", repositoryUrl)
    .replaceAll("%DEMO%", demoUrl)
    .replaceAll("%VERSION%", version)
    .replaceAll("%RELEASE%", release)
    .replaceAll("%RELEASEURL%", releaseUrl)
    .replaceAll("%FEATURES%", featureList)
    .replaceAll("%NEXT%", listed(nextFeatures));
