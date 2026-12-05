export type StyleId =
  | "indie"
  | "eletronica"
  | "mpb"
  | "jazz"
  | "hiphop"
  | "rock"
  | "classica";

export type EraFilter = "todos" | "70s-80s" | "90s" | "2000s" | "2010s" | "2020s";

export type CoverTheme =
  | "sunset-palms"
  | "gold-prism"
  | "midnight-blue"
  | "crimson-nebula"
  | "botanical-dusk"
  | "ocean-wave"
  | "vinyl-violet"
  | "amber-dunes"
  | "slate-jazz"
  | "terracotta-beat"
  | "crimson-amp"
  | "ivory-strings";

export interface StyleMeta {
  id: StyleId;
  label: string;
  count: number;
  colorHex: string;
  pillBg: string;
  pillText: string;
  angleDeg: number;
  radiusOffset: number;
  clusterRadius: number;
  description: string;
}

export interface SongNode {
  id: string;
  title: string;
  artist: string;
  year: number;
  era: Exclude<EraFilter, "todos">;
  country: string;
  style: StyleId;
  tags: string[];
  coverTheme: CoverTheme;
  durationLabel: string;
  spotifyUrl: string;
  x: number;
  y: number;
  size: number;
  neighbors: string[];
  isGhost?: boolean;
  similarUserIds?: string[];
}

export const PLAYLISTS = [
  { id: "minha-playlist", name: "Minha playlist", total: 842, artists: 544 },
  { id: "favoritas-2026", name: "Favoritas 2026", total: 318, artists: 204 },
  { id: "noite-chuvosa", name: "Noite chuvosa", total: 146, artists: 98 },
] as const;

export const STYLES: StyleMeta[] = [
  {
    id: "indie",
    label: "Indie",
    count: 132,
    colorHex: "#8fb89d",
    pillBg: "rgba(143, 184, 157, 0.28)",
    pillText: "#d5ecdd",
    angleDeg: -148,
    radiusOffset: 205,
    clusterRadius: 148,
    description: "Guitarras atmosféricas, synthpop e cena independente.",
  },
  {
    id: "eletronica",
    label: "Eletrônica",
    count: 124,
    colorHex: "#8e7ae6",
    pillBg: "rgba(122, 102, 240, 0.85)",
    pillText: "#f6f5ff",
    angleDeg: -90,
    radiusOffset: 215,
    clusterRadius: 145,
    description: "Sintetizadores pulsantes, house melódico e eletrônica francesa.",
  },
  {
    id: "mpb",
    label: "MPB",
    count: 96,
    colorHex: "#d7a554",
    pillBg: "rgba(218, 134, 146, 0.32)",
    pillText: "#f5d6db",
    angleDeg: 150,
    radiusOffset: 208,
    clusterRadius: 144,
    description: "Brasilidades contemporâneas, tropicália e grooves orgânicos.",
  },
  {
    id: "jazz",
    label: "Jazz",
    count: 57,
    colorHex: "#6b93c4",
    pillBg: "rgba(215, 179, 105, 0.30)",
    pillText: "#f4e1b8",
    angleDeg: -28,
    radiusOffset: 208,
    clusterRadius: 140,
    description: "Improvisação modal, nu-jazz e sopros intimistas.",
  },
  {
    id: "hiphop",
    label: "Hip Hop",
    count: 101,
    colorHex: "#d67d50",
    pillBg: "rgba(162, 148, 212, 0.28)",
    pillText: "#e5dff8",
    angleDeg: 90,
    radiusOffset: 215,
    clusterRadius: 144,
    description: "Batidas marcantes, boom bap, neo-soul e rap alternativo.",
  },
  {
    id: "rock",
    label: "Rock",
    count: 98,
    colorHex: "#c95f5b",
    pillBg: "rgba(219, 187, 106, 0.30)",
    pillText: "#f7e6bb",
    angleDeg: 32,
    radiusOffset: 206,
    clusterRadius: 142,
    description: "Riffs clássicos, pós-punk e rock alternativo.",
  },
  {
    id: "classica",
    label: "Clássica",
    count: 72,
    colorHex: "#9aa4b8",
    pillBg: "rgba(154, 164, 184, 0.25)",
    pillText: "#dfe5f0",
    angleDeg: 0,
    radiusOffset: 0,
    clusterRadius: 88,
    description: "Piano minimalista, cordas cinematográficas e trilhas.",
  },
];

export const STYLE_MAP: Record<StyleId, StyleMeta> = Object.fromEntries(
  STYLES.map((s) => [s.id, s]),
) as Record<StyleId, StyleMeta>;

export const COUNTRIES = [
  "Todos",
  "Brasil",
  "EUA",
  "França",
  "Reino Unido",
  "Japão",
  "Austrália",
] as const;

export const ERAS: { id: EraFilter; label: string }[] = [
  { id: "todos", label: "Todas as épocas" },
  { id: "70s-80s", label: "Anos 70–80" },
  { id: "90s", label: "Anos 90" },
  { id: "2000s", label: "Anos 2000" },
  { id: "2010s", label: "Anos 2010" },
  { id: "2020s", label: "Anos 2020" },
];

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function yearToEra(year: number): Exclude<EraFilter, "todos"> {
  if (year < 1990) return "70s-80s";
  if (year < 2000) return "90s";
  if (year < 2010) return "2000s";
  if (year < 2020) return "2010s";
  return "2020s";
}

export function cleanSongTitle(raw: string): string {
  return raw
    .replace(/\s*[-–(]\s*(remastered|deluxe|radio edit|bonus track|live|mono|stereo)[^)]*\)?/gi, "")
    .trim();
}

const FEATURED_SONGS: Array<{
  id: string;
  title: string;
  artist: string;
  year: number;
  country: string;
  style: StyleId;
  tags: string[];
  coverTheme: CoverTheme;
  durationLabel: string;
  dx: number;
  dy: number;
}> = [
  {
    id: "midnight-city",
    title: "Midnight City",
    artist: "M83",
    year: 2011,
    country: "França",
    style: "indie",
    tags: ["Indie", "Synthpop"],
    coverTheme: "sunset-palms",
    durationLabel: "00:30",
    dx: -36,
    dy: -16,
  },
  {
    id: "1901",
    title: "1901",
    artist: "Phoenix",
    year: 2009,
    country: "França",
    style: "indie",
    tags: ["Indie", "Synthpop"],
    coverTheme: "gold-prism",
    durationLabel: "00:30",
    dx: -8,
    dy: -48,
  },
  {
    id: "lisztomania",
    title: "Lisztomania",
    artist: "Phoenix",
    year: 2009,
    country: "França",
    style: "indie",
    tags: ["Indie", "Pop Rock"],
    coverTheme: "midnight-blue",
    durationLabel: "00:30",
    dx: 24,
    dy: -24,
  },
  {
    id: "space-song",
    title: "Space Song",
    artist: "Beach House",
    year: 2015,
    country: "EUA",
    style: "indie",
    tags: ["Indie", "Dream Pop"],
    coverTheme: "crimson-nebula",
    durationLabel: "00:30",
    dx: -54,
    dy: 28,
  },
  {
    id: "cherry",
    title: "Cherry",
    artist: "Jungle",
    year: 2018,
    country: "Reino Unido",
    style: "eletronica",
    tags: ["Eletrônica", "Neo-Soul"],
    coverTheme: "botanical-dusk",
    durationLabel: "00:30",
    dx: -62,
    dy: 32,
  },
  {
    id: "ondulante",
    title: "Ondulante",
    artist: "Céu",
    year: 2016,
    country: "Brasil",
    style: "mpb",
    tags: ["MPB", "Eletrônica"],
    coverTheme: "ocean-wave",
    durationLabel: "00:30",
    dx: 12,
    dy: -62,
  },
];

const STYLE_CATALOG: Record<
  StyleId,
  { artists: string[]; titles: string[]; tags: string[]; countries: string[]; cover: CoverTheme }
> = {
  indie: {
    artists: [
      "Tame Impala",
      "MGMT",
      "Metronomy",
      "Two Door Cinema Club",
      "Men I Trust",
      "Alvvays",
      "Vampire Weekend",
      "Foals",
      "Boogarins",
      "O Terno",
    ],
    titles: [
      "The Less I Know The Better",
      "Kids",
      "The Look",
      "What You Know",
      "Show Me How",
      "Dreams Tonite",
      "Harmony Hall",
      "Mountain at My Gates",
      "Lucifernandis",
      "Volta",
    ],
    tags: ["Indie", "Synthpop", "Dream Pop", "Lo-Fi"],
    countries: ["França", "EUA", "Austrália", "Reino Unido", "Brasil"],
    cover: "sunset-palms",
  },
  eletronica: {
    artists: [
      "Daft Punk",
      "RÜFÜS DU SOL",
      "Disclosure",
      "Four Tet",
      "Bonobo",
      "Kaytranada",
      "Jamie xx",
      "Caribou",
      "Bicep",
      "Justice",
    ],
    titles: [
      "Instant Crush",
      "Innerbloom",
      "Latch",
      "Two Thousand and Seventeen",
      "Kerala",
      "10%",
      "Loud Places",
      "Can't Do Without You",
      "Glue",
      "D.A.N.C.E.",
    ],
    tags: ["Eletrônica", "House", "Nu-Disco", "Downtempo"],
    countries: ["França", "Reino Unido", "Austrália", "EUA"],
    cover: "vinyl-violet",
  },
  mpb: {
    artists: [
      "Céu",
      "Tim Bernardes",
      "Caetano Veloso",
      "Gal Costa",
      "Gilberto Gil",
      "Liniker",
      "Luedji Luna",
      "Novos Baianos",
      "Djavan",
      "Bala Desejo",
    ],
    titles: [
      "Malemolência",
      "Recomeçar",
      "Você É Linda",
      "Baby",
      "Aquele Abraço",
      "Zero",
      "Banho de Folhas",
      "Preta Pretinha",
      "Oceano",
      "Baile de Máscaras",
    ],
    tags: ["MPB", "Tropicália", "Bossa", "Soul BR"],
    countries: ["Brasil"],
    cover: "amber-dunes",
  },
  jazz: {
    artists: [
      "Miles Davis",
      "Bill Evans",
      "Kamasi Washington",
      "Yussef Dayes",
      "Alfa Mist",
      "Chet Baker",
      "Nujabes",
      "BadBadNotGood",
      "Azymuth",
      "Robert Glasper",
    ],
    titles: [
      "Blue in Green",
      "Peace Piece",
      "Truth",
      "Black Classical Music",
      "Antiphon",
      "Almost Blue",
      "Aruarian Dance",
      "Time Moves Slow",
      "Linha do Horizonte",
      "Afro Blue",
    ],
    tags: ["Jazz", "Nu-Jazz", "Modal", "Instrumental"],
    countries: ["EUA", "Reino Unido", "Japão", "Brasil"],
    cover: "slate-jazz",
  },
  hiphop: {
    artists: [
      "Kendrick Lamar",
      "Frank Ocean",
      "Tyler, The Creator",
      "Anderson .Paak",
      "Emicida",
      "Bk'",
      "MF DOOM",
      "Little Simz",
      "Mac Miller",
      "Criolo",
    ],
    titles: [
      "Bitch, Don't Kill My Vibe",
      "Pink + White",
      "See You Again",
      "Come Down",
      "AmarElo",
      "Planos",
      "Rapp Snitch Knishes",
      "Introvert",
      "What's the Use?",
      "Não Existe Amor em SP",
    ],
    tags: ["Hip Hop", "Neo-Soul", "Boom Bap", "Alt Rap"],
    countries: ["EUA", "Brasil", "Reino Unido"],
    cover: "terracotta-beat",
  },
  rock: {
    artists: [
      "Radiohead",
      "Arctic Monkeys",
      "The Strokes",
      "Pink Floyd",
      "Fleetwood Mac",
      "Talking Heads",
      "Khruangbin",
      "Os Mutantes",
      "David Bowie",
      "The Cure",
    ],
    titles: [
      "Weird Fishes",
      "505",
      "Ode to the Mets",
      "Breathe",
      "Dreams",
      "This Must Be the Place",
      "Time (You and I)",
      "Panis et Circensis",
      "Heroes",
      "Just Like Heaven",
    ],
    tags: ["Rock", "Alt Rock", "Pós-Punk", "Psicodélico"],
    countries: ["Reino Unido", "EUA", "Brasil"],
    cover: "crimson-amp",
  },
  classica: {
    artists: [
      "Max Richter",
      "Nils Frahm",
      "Ryuichi Sakamoto",
      "Ólafur Arnalds",
      "Claude Debussy",
      "Erik Satie",
      "Joe Hisaishi",
      "Ludovico Einaudi",
    ],
    titles: [
      "On the Nature of Daylight",
      "Says",
      "Merry Christmas Mr. Lawrence",
      "Saman",
      "Clair de Lune",
      "Gymnopédie No. 1",
      "One Summer's Day",
      "Nuvole Bianche",
    ],
    tags: ["Clássica", "Neoclássica", "Piano", "Trilha"],
    countries: ["Japão", "França", "Reino Unido"],
    cover: "ivory-strings",
  },
};

const GHOST_CANDIDATES: Array<{
  id: string;
  title: string;
  artist: string;
  year: number;
  country: string;
  style: StyleId;
  tags: string[];
  coverTheme: CoverTheme;
  angleDeg: number;
  dist: number;
  similarUserIds: string[];
}> = [
  {
    id: "ghost-1",
    title: "Sunset Lover",
    artist: "Petit Biscuit",
    year: 2015,
    country: "França",
    style: "eletronica",
    tags: ["Eletrônica", "Chillwave"],
    coverTheme: "sunset-palms",
    angleDeg: -60,
    dist: 365,
    similarUserIds: ["midnight-city", "cherry"],
  },
  {
    id: "ghost-2",
    title: "Nightcall",
    artist: "Kavinsky",
    year: 2010,
    country: "França",
    style: "eletronica",
    tags: ["Synthwave", "Eletrônica"],
    coverTheme: "midnight-blue",
    angleDeg: -118,
    dist: 372,
    similarUserIds: ["midnight-city", "1901"],
  },
  {
    id: "ghost-3",
    title: "Chamber of Reflection",
    artist: "Mac DeMarco",
    year: 2014,
    country: "EUA",
    style: "indie",
    tags: ["Indie", "Lo-Fi"],
    coverTheme: "botanical-dusk",
    angleDeg: -175,
    dist: 370,
    similarUserIds: ["space-song", "lisztomania"],
  },
  {
    id: "ghost-4",
    title: "Água de Beber",
    artist: "Astrud Gilberto",
    year: 1965,
    country: "Brasil",
    style: "mpb",
    tags: ["MPB", "Bossa Nova"],
    coverTheme: "ocean-wave",
    angleDeg: 174,
    dist: 368,
    similarUserIds: ["ondulante"],
  },
  {
    id: "ghost-5",
    title: "Nardis",
    artist: "Bill Evans Trio",
    year: 1961,
    country: "EUA",
    style: "jazz",
    tags: ["Jazz", "Piano Trio"],
    coverTheme: "slate-jazz",
    angleDeg: -4,
    dist: 374,
    similarUserIds: ["ondulante", "cherry"],
  },
  {
    id: "ghost-6",
    title: "Redbone",
    artist: "Childish Gambino",
    year: 2016,
    country: "EUA",
    style: "hiphop",
    tags: ["Hip Hop", "Funk"],
    coverTheme: "terracotta-beat",
    angleDeg: 118,
    dist: 372,
    similarUserIds: ["cherry", "ondulante"],
  },
  {
    id: "ghost-7",
    title: "Lovers Rock",
    artist: "TV Girl",
    year: 2014,
    country: "EUA",
    style: "indie",
    tags: ["Indie", "Dream Pop"],
    coverTheme: "crimson-nebula",
    angleDeg: -135,
    dist: 382,
    similarUserIds: ["space-song", "midnight-city"],
  },
  {
    id: "ghost-8",
    title: "Apocalypse",
    artist: "Cigarettes After Sex",
    year: 2017,
    country: "EUA",
    style: "rock",
    tags: ["Rock", "Dream Pop"],
    coverTheme: "crimson-amp",
    angleDeg: 14,
    dist: 378,
    similarUserIds: ["space-song", "lisztomania"],
  },
  {
    id: "ghost-9",
    title: "Experience",
    artist: "Ludovico Einaudi",
    year: 2013,
    country: "Reino Unido",
    style: "classica",
    tags: ["Clássica", "Minimalismo"],
    coverTheme: "ivory-strings",
    angleDeg: 58,
    dist: 372,
    similarUserIds: ["space-song", "ondulante"],
  },
  {
    id: "ghost-10",
    title: "Electric Feel",
    artist: "MGMT",
    year: 2007,
    country: "EUA",
    style: "indie",
    tags: ["Indie", "Synthpop"],
    coverTheme: "gold-prism",
    angleDeg: -160,
    dist: 360,
    similarUserIds: ["midnight-city", "1901", "lisztomania"],
  },
];

export function getClusterCenter(style: StyleMeta): { cx: number; cy: number } {
  if (style.radiusOffset === 0) return { cx: 0, cy: 0 };
  const rad = (style.angleDeg * Math.PI) / 180;
  return {
    cx: Math.cos(rad) * style.radiusOffset,
    cy: Math.sin(rad) * style.radiusOffset,
  };
}

function buildMockDataset(): SongNode[] {
  const rand = createRng(20260512);
  const songs: SongNode[] = [];

  // 1. Add featured songs first so their IDs and positions are exact
  for (const feat of FEATURED_SONGS) {
    const meta = STYLE_MAP[feat.style];
    const { cx, cy } = getClusterCenter(meta);
    songs.push({
      id: feat.id,
      title: cleanSongTitle(feat.title),
      artist: feat.artist,
      year: feat.year,
      era: yearToEra(feat.year),
      country: feat.country,
      style: feat.style,
      tags: feat.tags,
      coverTheme: feat.coverTheme,
      durationLabel: feat.durationLabel,
      spotifyUrl: `https://open.spotify.com/search/${encodeURIComponent(`${feat.title} ${feat.artist}`)}`,
      x: cx + feat.dx,
      y: cy + feat.dy,
      size: feat.id === "midnight-city" ? 6.5 : 5.4,
      neighbors: [],
    });
  }

  // 2. Populate each style cluster with organic petal distribution
  // Extra counts to total 842 user songs across the 7 styles
  const extraPerStyle: Record<StyleId, number> = {
    indie: 156,
    eletronica: 148,
    mpb: 118,
    jazz: 82,
    hiphop: 124,
    rock: 120,
    classica: 94,
  };

  for (const style of STYLES) {
    const existingCount = songs.filter((s) => s.style === style.id).length;
    const targetCount = extraPerStyle[style.id] - existingCount;
    const catalog = STYLE_CATALOG[style.id];
    const { cx, cy } = getClusterCenter(style);
    const baseAngle = (style.angleDeg * Math.PI) / 180;

    for (let i = 0; i < targetCount; i++) {
      // Organic petal shape: slightly wider on the outer edge, tapered toward center
      const u = rand();
      const v = rand();
      const r = Math.sqrt(u) * style.clusterRadius;
      const theta = v * Math.PI * 2;

      // Slight radial stretch along the petal axis
      const localX = Math.cos(theta) * r;
      const localY = Math.sin(theta) * r;
      const rotX = localX * Math.cos(baseAngle) - localY * Math.sin(baseAngle);
      const rotY = localX * Math.sin(baseAngle) + localY * Math.cos(baseAngle);

      const x = cx + rotX * 1.08;
      const y = cy + rotY * 0.96;

      const artist = catalog.artists[i % catalog.artists.length] ?? "Artista";
      const baseTitle = catalog.titles[(i + Math.floor(i / catalog.artists.length)) % catalog.titles.length] ?? "Faixa";
      const suffix = i >= catalog.titles.length ? ` (Pt. ${Math.floor(i / catalog.titles.length) + 1})` : "";
      const year = 1974 + Math.floor(rand() * 52);
      const country = catalog.countries[i % catalog.countries.length] ?? "EUA";
      const tag2 = catalog.tags[(i % (catalog.tags.length - 1)) + 1] ?? style.label;

      songs.push({
        id: `${style.id}-${i}`,
        title: cleanSongTitle(`${baseTitle}${suffix}`),
        artist,
        year,
        era: yearToEra(year),
        country,
        style: style.id,
        tags: [style.label, tag2],
        coverTheme: catalog.cover,
        durationLabel: "00:30",
        spotifyUrl: `https://open.spotify.com/search/${encodeURIComponent(`${baseTitle} ${artist}`)}`,
        x,
        y,
        size: 2.3 + rand() * 3.8,
        neighbors: [],
      });
    }
  }

  // 3. Compute 3 nearest neighbors for every song (featured Midnight City links to the 5 iconic similar songs!)
  const featuredSimilar = ["1901", "lisztomania", "space-song", "cherry", "ondulante"];
  for (let i = 0; i < songs.length; i++) {
    const a = songs[i];
    if (!a) continue;
    if (a.id === "midnight-city") {
      a.neighbors = featuredSimilar;
      continue;
    }
    // Fast nearest-neighbor search within same or adjacent cluster
    const candidates: Array<{ id: string; dist: number }> = [];
    for (let j = 0; j < songs.length; j++) {
      if (i === j) continue;
      const b = songs[j];
      if (!b) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 9500) {
        candidates.push({ id: b.id, dist: d2 });
      }
    }
    candidates.sort((p, q) => p.dist - q.dist);
    a.neighbors = candidates.slice(0, 5).map((c) => c.id);
  }

  // 4. Add ghost nodes ("fantasmas") floating around the outer ring
  for (const g of GHOST_CANDIDATES) {
    const rad = (g.angleDeg * Math.PI) / 180;
    songs.push({
      id: g.id,
      title: g.title,
      artist: g.artist,
      year: g.year,
      era: yearToEra(g.year),
      country: g.country,
      style: g.style,
      tags: g.tags,
      coverTheme: g.coverTheme,
      durationLabel: "00:30",
      spotifyUrl: `https://open.spotify.com/search/${encodeURIComponent(`${g.title} ${g.artist}`)}`,
      x: Math.cos(rad) * g.dist,
      y: Math.sin(rad) * g.dist,
      size: 6,
      neighbors: g.similarUserIds,
      isGhost: true,
      similarUserIds: g.similarUserIds,
    });
  }

  return songs;
}

export const ALL_SONGS: SongNode[] = buildMockDataset();
export const SONG_BY_ID: Record<string, SongNode> = Object.fromEntries(
  ALL_SONGS.map((s) => [s.id, s]),
);