import type { CoverTheme } from "@/data/mockSongs";

interface AlbumCoverProps {
  theme: CoverTheme;
  title: string;
  className?: string;
}

export function AlbumCover({ theme, title, className = "h-12 w-12" }: AlbumCoverProps) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-surface-elevated ${className}`}
      role="img"
      aria-label={`Capa de ${title}`}
    >
      <svg viewBox="0 0 160 160" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        {theme === "sunset-palms" && (
          <>
            <defs>
              <linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#262040" />
                <stop offset="48%" stopColor="#6b446c" />
                <stop offset="76%" stopColor="#e1835a" />
                <stop offset="100%" stopColor="#f5c278" />
              </linearGradient>
              <linearGradient id="sp-sea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#352546" />
                <stop offset="100%" stopColor="#161423" />
              </linearGradient>
            </defs>
            <rect width="160" height="114" fill="url(#sp-sky)" />
            <circle cx="88" cy="100" r="24" fill="#ffe19c" opacity="0.92" />
            <rect y="112" width="160" height="48" fill="url(#sp-sea)" />
            <ellipse cx="88" cy="122" rx="34" ry="4" fill="#f7b26b" opacity="0.55" />
            <ellipse cx="88" cy="132" rx="22" ry="3" fill="#f7b26b" opacity="0.35" />
            {/* Palm silhouettes */}
            <path d="M24 160 Q32 105 44 64" stroke="#14111d" strokeWidth="5.5" fill="none" />
            <path d="M44 64 Q18 52 6 68 M44 64 Q26 40 16 30 M44 64 Q56 36 74 44 M44 64 Q64 56 76 74" stroke="#14111d" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M138 160 Q130 112 122 76" stroke="#14111d" strokeWidth="4.5" fill="none" />
            <path d="M122 76 Q102 64 94 78 M122 76 Q116 52 104 46 M122 76 Q142 54 156 64 M122 76 Q144 74 154 88" stroke="#14111d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        )}

        {theme === "gold-prism" && (
          <>
            <defs>
              <linearGradient id="gp-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d9a13b" />
                <stop offset="100%" stopColor="#4c3119" />
              </linearGradient>
            </defs>
            <rect width="160" height="160" fill="url(#gp-bg)" />
            <polygon points="80,22 136,128 24,128" fill="#f4cf74" opacity="0.88" />
            <polygon points="80,52 114,128 46,128" fill="#2c1d12" opacity="0.85" />
          </>
        )}

        {theme === "midnight-blue" && (
          <>
            <defs>
              <radialGradient id="mb-bg" cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#4b7bc7" />
                <stop offset="100%" stopColor="#121a2f" />
              </radialGradient>
            </defs>
            <rect width="160" height="160" fill="url(#mb-bg)" />
            <circle cx="80" cy="68" r="34" fill="#9bc3f5" opacity="0.3" />
            <circle cx="80" cy="68" r="18" fill="#dbe9ff" opacity="0.75" />
            <path d="M0 124 Q45 106 88 122 T160 116 L160 160 L0 160 Z" fill="#0d1324" />
          </>
        )}

        {theme === "crimson-nebula" && (
          <>
            <defs>
              <radialGradient id="cn-bg" cx="55%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#d94f5c" />
                <stop offset="60%" stopColor="#5e1b2d" />
                <stop offset="100%" stopColor="#190d16" />
              </radialGradient>
            </defs>
            <rect width="160" height="160" fill="url(#cn-bg)" />
            <circle cx="44" cy="46" r="2.2" fill="#ffd9df" />
            <circle cx="118" cy="36" r="1.8" fill="#ffd9df" />
            <circle cx="102" cy="112" r="2" fill="#ffd9df" />
            <circle cx="80" cy="80" r="38" stroke="#f5a3ad" strokeWidth="1.5" fill="none" opacity="0.4" />
          </>
        )}

        {theme === "botanical-dusk" && (
          <>
            <defs>
              <linearGradient id="bd-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#264b3c" />
                <stop offset="100%" stopColor="#13221c" />
              </linearGradient>
            </defs>
            <rect width="160" height="160" fill="url(#bd-bg)" />
            <circle cx="80" cy="80" r="42" fill="#77b38b" opacity="0.35" />
            <path d="M32 136 Q80 48 134 26 Q110 92 32 136 Z" fill="#a8d5b5" opacity="0.7" />
          </>
        )}

        {theme === "ocean-wave" && (
          <>
            <defs>
              <linearGradient id="ow-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#75a3c7" />
                <stop offset="55%" stopColor="#2e597c" />
                <stop offset="100%" stopColor="#122334" />
              </linearGradient>
            </defs>
            <rect width="160" height="160" fill="url(#ow-bg)" />
            <path d="M0 98 Q40 78 80 96 T160 92 L160 160 L0 160 Z" fill="#18334b" opacity="0.85" />
            <path d="M0 116 Q45 102 90 118 T160 112 L160 160 L0 160 Z" fill="#0e1e2e" />
          </>
        )}

        {theme === "vinyl-violet" && (
          <>
            <rect width="160" height="160" fill="#231c3d" />
            <circle cx="80" cy="80" r="56" fill="#6f5be0" opacity="0.32" />
            <circle cx="80" cy="80" r="34" fill="#9a88f5" opacity="0.55" />
            <circle cx="80" cy="80" r="10" fill="#181429" />
          </>
        )}

        {theme === "amber-dunes" && (
          <>
            <rect width="160" height="160" fill="#3a2817" />
            <circle cx="110" cy="48" r="24" fill="#e5b45f" opacity="0.85" />
            <path d="M0 108 Q50 82 104 106 T160 96 L160 160 L0 160 Z" fill="#c78a3d" opacity="0.78" />
          </>
        )}

        {theme === "slate-jazz" && (
          <>
            <rect width="160" height="160" fill="#1b2638" />
            <rect x="28" y="28" width="104" height="104" rx="18" stroke="#7aa4d6" strokeWidth="3" fill="none" opacity="0.6" />
            <circle cx="80" cy="80" r="26" fill="#6d94c4" opacity="0.7" />
          </>
        )}

        {theme === "terracotta-beat" && (
          <>
            <rect width="160" height="160" fill="#361e17" />
            <circle cx="62" cy="70" r="38" fill="#d97f52" opacity="0.75" />
            <circle cx="106" cy="96" r="28" fill="#f0aa7a" opacity="0.55" />
          </>
        )}

        {theme === "crimson-amp" && (
          <>
            <rect width="160" height="160" fill="#2c1618" />
            <path d="M24 128 L80 28 L136 128 Z" fill="#c95d59" opacity="0.75" />
          </>
        )}

        {theme === "ivory-strings" && (
          <>
            <rect width="160" height="160" fill="#222530" />
            <line x1="36" y1="20" x2="36" y2="140" stroke="#aeb8cc" strokeWidth="2" opacity="0.45" />
            <line x1="66" y1="20" x2="66" y2="140" stroke="#aeb8cc" strokeWidth="2" opacity="0.65" />
            <line x1="96" y1="20" x2="96" y2="140" stroke="#aeb8cc" strokeWidth="2" opacity="0.45" />
            <line x1="126" y1="20" x2="126" y2="140" stroke="#aeb8cc" strokeWidth="2" opacity="0.3" />
          </>
        )}
      </svg>
    </div>
  );
}