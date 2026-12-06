import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Compass,
  LayoutGrid,
  Library,
  Maximize2,
  Minimize2,
  Music,
  RefreshCw,
  RotateCw,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  ALL_SONGS,
  PLAYLISTS,
  SONG_BY_ID,
  STYLES,
  type EraFilter,
  type SongNode,
  type StyleId,
} from "@/data/mockSongs";
import { MusicMapCanvas } from "@/components/MusicMapCanvas";
import { SongInspector } from "@/components/SongInspector";
import { StyleSidebar } from "@/components/StyleSidebar";
import { AlbumCover } from "@/components/AlbumCover";
import {
  CandidatesModal,
  EmptyPlaylistView,
  ProfileView,
  SyncStatusModal,
  type SyncModalState,
} from "@/components/NavigationViews";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tabula Sonorum — Mapa Interativo de Músicas" },
      {
        name: "description",
        content:
          "Explore sua playlist como um mapa interativo de estilos musicais, vizinhas sonoras e descobertas fantasma.",
      },
      { property: "og:title", content: "Tabula Sonorum — Mapa Interativo de Músicas" },
      {
        property: "og:description",
        content:
          "Explore sua playlist como um mapa interativo de estilos musicais, vizinhas sonoras e descobertas fantasma.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TabulaSonorumPage,
});

type MobileTab = "mapa" | "descobrir" | "biblioteca" | "perfil";

const STORAGE_LIKED = "tabula-sonorum-liked-ghosts";
const STORAGE_DISMISSED = "tabula-sonorum-dismissed-ghosts";

function TabulaSonorumPage() {
  const [playlistId, setPlaylistId] = useState<string | null>(PLAYLISTS[0].id);
  const [search, setSearch] = useState("");
  const [activeStyles, setActiveStyles] = useState<Set<StyleId>>(
    () => new Set(STYLES.map((s) => s.id)),
  );
  const [focusedStyle, setFocusedStyle] = useState<StyleId | null>("eletronica");
  const [era, setEra] = useState<EraFilter>("todos");
  const [country, setCountry] = useState<string>("Todos");
  const [selectedSongId, setSelectedSongId] = useState<string>("midnight-city");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("mapa");
  const [syncModal, setSyncModal] = useState<SyncModalState | null>(null);
  const [candidatesOpen, setCandidatesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSubView, setProfileSubView] = useState<"overview" | "privacy">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [focusSignal, setFocusSignal] = useState(0);
  const [likedGhostIds, setLikedGhostIds] = useState<Set<string>>(() => new Set());
  const [dismissedGhostIds, setDismissedGhostIds] = useState<Set<string>>(() => new Set());

  // Hydrate persisted ghost decisions after mount
  useEffect(() => {
    try {
      const savedLiked = localStorage.getItem(STORAGE_LIKED);
      const savedDismissed = localStorage.getItem(STORAGE_DISMISSED);
      if (savedLiked) setLikedGhostIds(new Set(JSON.parse(savedLiked) as string[]));
      if (savedDismissed) setDismissedGhostIds(new Set(JSON.parse(savedDismissed) as string[]));
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentPlaylist =
    (playlistId ? PLAYLISTS.find((p) => p.id === playlistId) : undefined) ?? PLAYLISTS[0];
  const isSyncing = syncModal?.status === "loading";

  // Progress ticker for Importação / Loading & Sincronização / Progresso
  useEffect(() => {
    if (!syncModal || syncModal.status !== "loading") return;
    const id = window.setInterval(() => {
      setSyncModal((prev) => {
        if (!prev || prev.status !== "loading") return prev;
        const next = Math.min(100, prev.progress + 25);
        if (next >= 100) {
          toast.success(`Mapa pronto — ${prev.playlistName} atualizada.`);
          return null;
        }
        return { ...prev, progress: next };
      });
    }, 280);
    return () => window.clearInterval(id);
  }, [syncModal?.status, syncModal?.mode, syncModal?.playlistName]);

  const matchingIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    const set = new Set<string>();
    for (const s of ALL_SONGS) {
      if (era !== "todos" && s.era !== era) continue;
      if (country !== "Todos" && s.country !== country) continue;
      if (
        q &&
        !s.title.toLowerCase().includes(q) &&
        !s.artist.toLowerCase().includes(q) &&
        !s.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        continue;
      }
      set.add(s.id);
    }
    return set;
  }, [search, era, country]);

  const selectedSong: SongNode =
    SONG_BY_ID[selectedSongId] ?? SONG_BY_ID["midnight-city"] ?? ALL_SONGS[0]!;

  const availableGhosts = useMemo(
    () => ALL_SONGS.filter((s) => s.isGhost && !dismissedGhostIds.has(s.id)),
    [dismissedGhostIds],
  );

  const likedCandidates = useMemo(
    () => ALL_SONGS.filter((s) => s.isGhost && likedGhostIds.has(s.id)),
    [likedGhostIds],
  );

  const filteredLibrarySongs = useMemo(
    () =>
      ALL_SONGS.filter(
        (s) => !s.isGhost && activeStyles.has(s.style) && matchingIds.has(s.id),
      ).slice(0, 12),
    [activeStyles, matchingIds],
  );

  const activeGhost = availableGhosts[0] ?? null;

  const handleSelectSong = (song: SongNode, flyTo = false) => {
    setSelectedSongId(song.id);
    setFocusedStyle(song.style);
    if (flyTo) setFocusSignal((n) => n + 1);
    setMobileSheetOpen(true);
  };

  const handleToggleStyle = (id: StyleId) => {
    setFocusedStyle(id);
    setActiveStyles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSoloStyle = (id: StyleId) => {
    setFocusedStyle(id);
    setActiveStyles((prev) => {
      if (prev.size === 1 && prev.has(id)) {
        return new Set(STYLES.map((s) => s.id));
      }
      return new Set([id]);
    });
  };

  const handleSurpriseMe = () => {
    const pool = ALL_SONGS.filter(
      (s) =>
        !s.isGhost &&
        activeStyles.has(s.style) &&
        matchingIds.has(s.id) &&
        s.id !== selectedSongId,
    );
    if (pool.length === 0) {
      toast.info("Nenhuma música corresponde aos filtros atuais.");
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    setSelectedSongId(pick.id);
    setFocusedStyle(pick.style);
    setFocusSignal((n) => n + 1);
    setMobileTab("mapa");
    toast.success(`Me surpreenda: ${pick.title} — ${pick.artist}`);
  };

  const startSyncFlow = (mode: "import" | "refresh", targetPlaylistId?: string) => {
    if (isSyncing) return;
    const pl = PLAYLISTS.find((p) => p.id === (targetPlaylistId ?? playlistId)) ?? PLAYLISTS[0];
    setPlaylistId(pl.id);
    setProfileOpen(false);
    setMobileTab("mapa");
    setSyncModal({ mode, status: "loading", playlistName: pl.name, progress: 20 });
  };

  const handleLikeGhost = (ghost: SongNode) => {
    setLikedGhostIds((prev) => {
      const next = new Set(prev);
      if (next.has(ghost.id)) {
        next.delete(ghost.id);
        toast.info(`"${ghost.title}" removida das candidatas.`);
      } else {
        next.add(ghost.id);
        toast.success(`"${ghost.title}" adicionada à lista de candidatas!`, {
          action: { label: "Ver lista", onClick: () => setCandidatesOpen(true) },
        });
      }
      localStorage.setItem(STORAGE_LIKED, JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const handleDismissGhost = (ghost: SongNode) => {
    setDismissedGhostIds((prev) => {
      const next = new Set(prev);
      next.add(ghost.id);
      localStorage.setItem(STORAGE_DISMISSED, JSON.stringify(Array.from(next)));
      return next;
    });
    if (selectedSongId === ghost.id) {
      setSelectedSongId("midnight-city");
    }
    toast.info(`"${ghost.title}" ocultada do mapa.`);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Lowest-count styles ("buracos do mapa") for Discover tab
  const mapGaps = useMemo(
    () => [...STYLES].sort((a, b) => a.count - b.count).slice(0, 3),
    [],
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      {/* DESKTOP HEADER */}
      <header className="hidden h-14 shrink-0 items-center justify-between gap-4 border-b border-border px-4 lg:flex">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/20 text-primary">
              <Music className="h-4 w-4" />
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-foreground">
              Tabula Sonorum
            </h1>
          </div>

          <label className="relative flex items-center">
            <Music className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={playlistId ?? "none"}
              onChange={(e) => {
                if (e.target.value === "none") {
                  setPlaylistId(null);
                } else {
                  startSyncFlow("import", e.target.value);
                }
              }}
              aria-label="Selecionar playlist"
              className="appearance-none rounded-lg border border-border bg-secondary/70 py-1.5 pr-7 pl-8 text-xs font-medium text-foreground outline-none transition-colors hover:bg-secondary focus:border-primary"
            >
              {PLAYLISTS.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name}
                </option>
              ))}
              <option value="none">Sem playlist (início)</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" />
          </label>
        </div>

        {/* Center Search */}
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar música ou artista"
            aria-label="Buscar música ou artista"
            className="h-9 w-full rounded-full border border-border bg-surface-elevated pr-8 pl-9 text-xs text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-primary"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => startSyncFlow("refresh")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            Atualizar
          </button>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Me surpreenda
          </button>
          <button
            type="button"
            onClick={() => {
              setProfileSubView("overview");
              setProfileOpen(true);
            }}
            aria-label="Abrir perfil"
            className="grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary/70 text-foreground transition-colors hover:bg-secondary"
          >
            <User className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* MOBILE HEADER */}
      <header className="flex shrink-0 flex-col gap-2.5 border-b border-border px-4 pt-3 pb-3 lg:hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/20 text-primary">
              <Music className="h-4 w-4" />
            </span>
            <h1 className="truncate font-[family-name:var(--font-display)] text-base font-semibold text-foreground">
              Tabula Sonorum
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Surpreenda
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar música ou artista"
            aria-label="Buscar música ou artista"
            className="h-9 w-full rounded-xl border border-border bg-surface-elevated pr-8 pl-9 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* EMPTY PLAYLIST STATE (Inicial / Sem playlist) */}
      {!playlistId ? (
        <EmptyPlaylistView onSelectPlaylist={(id) => startSyncFlow("import", id)} />
      ) : (
        <>
          {/* DESKTOP 3-COLUMN WORKSPACE */}
          <main className="hidden min-h-0 flex-1 grid-cols-[216px_minmax(0,1fr)_288px] gap-3 p-3 lg:grid">
        <div className="min-h-0 overflow-hidden rounded-xl border border-border bg-card">
          <StyleSidebar
            activeStyles={activeStyles}
            focusedStyle={focusedStyle}
            onToggleStyle={handleToggleStyle}
            onSoloStyle={handleSoloStyle}
            era={era}
            onChangeEra={setEra}
            country={country}
            onChangeCountry={setCountry}
            likedCount={likedGhostIds.size}
            onOpenCandidates={() => setCandidatesOpen(true)}
          />
        </div>

        <div className="min-h-0">
          <MusicMapCanvas
            songs={ALL_SONGS}
            matchingIds={matchingIds}
            activeStyles={activeStyles}
            dismissedGhostIds={dismissedGhostIds}
            selectedSongId={selectedSongId}
            onSelectSong={(song) => handleSelectSong(song, false)}
            resetSignal={resetSignal}
            focusSignal={focusSignal}
          />
        </div>

        <div className="min-h-0 overflow-hidden rounded-xl border border-border bg-card">
          <SongInspector
            song={selectedSong}
            activeGhost={activeGhost}
            likedGhostIds={likedGhostIds}
            onSelectSong={(song) => handleSelectSong(song, true)}
            onLikeGhost={handleLikeGhost}
            onDismissGhost={handleDismissGhost}
          />
        </div>
      </main>

      {/* MOBILE WORKSPACE */}
      <main className="relative min-h-0 flex-1 overflow-hidden lg:hidden">
        {mobileTab === "mapa" && (
          <div className="h-full w-full p-2">
            <MusicMapCanvas
              songs={ALL_SONGS}
              matchingIds={matchingIds}
              activeStyles={activeStyles}
              dismissedGhostIds={dismissedGhostIds}
              selectedSongId={selectedSongId}
              onSelectSong={(song) => handleSelectSong(song, false)}
              resetSignal={resetSignal}
              focusSignal={focusSignal}
              compact
            />
          </div>
        )}

        {mobileTab === "descobrir" && (
          <div className="h-full space-y-5 overflow-y-auto p-4">
            <section>
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                  Bolinhas fantasma
                </h2>
                <button
                  type="button"
                  onClick={() => setCandidatesOpen(true)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Candidatas ({likedGhostIds.size})
                </button>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Músicas parecidas com a sua playlist que você ainda não salvou.
              </p>
              <div className="mt-3 space-y-2.5">
                {availableGhosts.slice(0, 6).map((ghost) => (
                  <div
                    key={ghost.id}
                    className="rounded-xl border border-border bg-card p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMobileTab("mapa");
                        handleSelectSong(ghost, true);
                      }}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <AlbumCover
                        theme={ghost.coverTheme}
                        title={ghost.title}
                        className="h-11 w-11 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {ghost.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {ghost.artist} · {ghost.tags.join(", ")}
                        </p>
                      </div>
                    </button>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleLikeGhost(ghost)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-xs font-medium ${
                          likedGhostIds.has(ghost.id)
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-foreground"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Gostei
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDismissGhost(ghost)}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary py-1.5 text-xs font-medium text-muted-foreground"
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Não curto
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                Buracos do mapa
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Estilos com menos músicas na sua coleção para explorar.
              </p>
              <div className="mt-3 space-y-2">
                {mapGaps.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => {
                      handleSoloStyle(style.id);
                      setMobileTab("mapa");
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-left"
                  >
                    <div>
                      <p className="text-xs font-semibold text-foreground">{style.label}</p>
                      <p className="text-[11px] text-muted-foreground">{style.description}</p>
                    </div>
                    <span className="ml-3 shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium tabular-nums text-foreground">
                      {style.count}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {mobileTab === "biblioteca" && (
          <div className="flex h-full flex-col overflow-y-auto bg-card">
            <StyleSidebar
              activeStyles={activeStyles}
              focusedStyle={focusedStyle}
              onToggleStyle={handleToggleStyle}
              onSoloStyle={handleSoloStyle}
              era={era}
              onChangeEra={setEra}
              country={country}
              onChangeCountry={setCountry}
              likedCount={likedGhostIds.size}
              onOpenCandidates={() => setCandidatesOpen(true)}
            />
            <div className="border-t border-border p-4">
              <h3 className="text-xs font-semibold text-foreground">
                Músicas da biblioteca ({filteredLibrarySongs.length})
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {filteredLibrarySongs.map((song) => (
                  <li key={song.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileTab("mapa");
                        handleSelectSong(song, true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-accent/70"
                    >
                      <AlbumCover
                        theme={song.coverTheme}
                        title={song.title}
                        className="h-9 w-9 rounded-md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-foreground">{song.title}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{song.artist}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {mobileTab === "perfil" && (
          <div className="h-full overflow-y-auto bg-card">
            <ProfileView
              playlistName={currentPlaylist.name}
              totalSongs={currentPlaylist.total}
              likedCount={likedGhostIds.size}
              subView={profileSubView}
              onChangeSubView={setProfileSubView}
              onTriggerSync={() => startSyncFlow("refresh")}
              onOpenEmptyPlaylist={() => setPlaylistId(null)}
            />
          </div>
        )}

        {/* MOBILE SONG DETAIL BOTTOM SHEET */}
        {mobileSheetOpen && (
          <div className="fixed inset-0 z-40 flex flex-col justify-end bg-background/60 backdrop-blur-xs lg:hidden">
            <button
              type="button"
              className="flex-1"
              aria-label="Fechar detalhes da música"
              onClick={() => setMobileSheetOpen(false)}
            />
            <div className="relative max-h-[82dvh] overflow-hidden rounded-t-2xl border-t border-border bg-card shadow-2xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Detalhes da música
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-foreground"
                  aria-label="Fechar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[calc(82dvh-44px)] overflow-y-auto">
                <SongInspector
                  song={selectedSong}
                  activeGhost={activeGhost}
                  likedGhostIds={likedGhostIds}
                  onSelectSong={(song) => handleSelectSong(song, true)}
                  onLikeGhost={handleLikeGhost}
                  onDismissGhost={handleDismissGhost}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* DESKTOP STATUS FOOTER */}
      <footer className="hidden h-10 shrink-0 items-center justify-between border-t border-border px-4 text-xs text-muted-foreground lg:flex">
        <div className="flex items-center gap-2">
          <Music className="h-3.5 w-3.5 text-muted-foreground" />
          <span>
            {currentPlaylist.total} músicas · {currentPlaylist.artists} artistas · mapa atualizado
            hoje
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Alternar tela cheia"
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            aria-label="Centralizar mapa"
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>

        </>
      )}

      {/* DESKTOP PROFILE MODAL */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 hidden items-center justify-center bg-surface-overlay p-4 backdrop-blur-xs lg:flex">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card shadow-2xl">
            <ProfileView
              playlistName={currentPlaylist.name}
              totalSongs={currentPlaylist.total}
              likedCount={likedGhostIds.size}
              subView={profileSubView}
              onChangeSubView={setProfileSubView}
              onTriggerSync={() => startSyncFlow("refresh")}
              onOpenEmptyPlaylist={() => {
                setProfileOpen(false);
                setPlaylistId(null);
              }}
              onClose={() => setProfileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* SYNC / IMPORT LOADING & ERROR MODAL */}
      {syncModal && (
        <SyncStatusModal
          state={syncModal}
          onSimulateError={() =>
            setSyncModal((prev) => (prev ? { ...prev, status: "error" } : prev))
          }
          onRetry={() =>
            setSyncModal((prev) => (prev ? { ...prev, status: "loading", progress: 20 } : prev))
          }
          onClose={() => setSyncModal(null)}
        />
      )}

      {/* CANDIDATES MODAL */}
      {candidatesOpen && (
        <CandidatesModal
          candidates={likedCandidates}
          onSelectSong={(song) => {
            setMobileTab("mapa");
            handleSelectSong(song, true);
          }}
          onRemove={handleLikeGhost}
          onClose={() => setCandidatesOpen(false)}
        />
      )}

      {/* MOBILE BOTTOM NAV (Mapa / Descobrir / Biblioteca / Perfil) */}
      <nav
        aria-label="Navegação principal"
        className="grid shrink-0 grid-cols-4 border-t border-border bg-card px-2 py-1.5 lg:hidden"
      >
        {(
          [
            { id: "mapa", label: "Mapa", icon: LayoutGrid },
            { id: "descobrir", label: "Descobrir", icon: Compass },
            { id: "biblioteca", label: "Biblioteca", icon: Library },
            { id: "perfil", label: "Perfil", icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === "perfil") setProfileSubView("overview");
                setMobileTab(tab.id);
              }}
              className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                active ? "bg-primary/18 text-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
