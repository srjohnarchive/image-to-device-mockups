import { useEffect, useRef, useState } from "react";
import {
  ArrowUpDown,
  Heart,
  Music2,
  Pause,
  Play,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { SONG_BY_ID, type SongNode } from "@/data/mockSongs";
import { AlbumCover } from "./AlbumCover";

interface SongInspectorProps {
  song: SongNode;
  activeGhost: SongNode | null;
  likedGhostIds: Set<string>;
  onSelectSong: (song: SongNode) => void;
  onLikeGhost: (ghost: SongNode) => void;
  onDismissGhost: (ghost: SongNode) => void;
}

function formatSec(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `00:${String(s).padStart(2, "0")}`;
}

export function SongInspector({
  song,
  activeGhost,
  likedGhostIds,
  onSelectSong,
  onLikeGhost,
  onDismissGhost,
}: SongInspectorProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(6);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reverseSimilar, setReverseSimilar] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const stopSynth = () => {
    for (const osc of oscNodesRef.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore stopped oscillator
      }
    }
    oscNodesRef.current = [];
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const startSynth = (seed: string) => {
    stopSynth();
    try {
      const AudioContextCtor = window.AudioContext;
      if (!AudioContextCtor) return;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.35);
      gain.connect(ctx.destination);

      const hash = seed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const roots = [220, 246.94, 261.63, 293.66, 329.63];
      const base = roots[hash % roots.length] ?? 261.63;
      const chord = [base, base * 1.25, base * 1.5];

      oscNodesRef.current = chord.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(gain);
        osc.start();
        return osc;
      });
    } catch {
      // Web Audio blocked or unavailable
    }
  };

  // Reset preview progress when song changes
  useEffect(() => {
    setProgress(song.id === "midnight-city" ? 6 : 0);
    setIsPlaying(false);
    stopSynth();
    return () => stopSynth();
  }, [song.id]);

  // Progress timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 30) {
          setIsPlaying(false);
          stopSynth();
          return 0;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSynth();
    } else {
      if (progress >= 30) setProgress(0);
      setIsPlaying(true);
      startSynth(song.id);
    }
  };

  const similarSongs = song.neighbors
    .map((id) => SONG_BY_ID[id])
    .filter((n): n is SongNode => Boolean(n && !n.isGhost))
    .slice(0, 5);
  const displayedSimilar = reverseSimilar ? [...similarSongs].reverse() : similarSongs;

  const ghostToShow = song.isGhost ? song : activeGhost;
  const ghostSimilarNames = (ghostToShow?.similarUserIds ?? [])
    .map((id) => SONG_BY_ID[id]?.title)
    .filter(Boolean)
    .slice(0, 2)
    .join(", ");

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto scrollbar-subtle p-4">
      {/* Cover & Song Metadata */}
      <div className="flex flex-col items-center text-center">
        <AlbumCover
          theme={song.coverTheme}
          title={song.title}
          className="h-28 w-28 rounded-xl shadow-lg ring-1 ring-border"
        />
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-lg font-semibold leading-tight text-foreground">
          {song.title}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Music2 className="h-3.5 w-3.5" />
          <span>{song.artist}</span>
          <span aria-hidden="true">·</span>
          <span>{song.year}</span>
        </p>

        <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
          {song.isGhost && (
            <span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary-foreground">
              Fantasma
            </span>
          )}
          {song.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* 30s Preview Audio Player */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
          aria-label={isPlaying ? "Pausar prévia" : "Tocar prévia de 30 segundos"}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={30}
            step={0.5}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Progresso da prévia"
            className="h-1.5 w-full cursor-pointer accent-primary"
          />
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted-foreground">
            <span>{formatSec(progress)}</span>
            <span>00:30</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsFavorite((f) => !f);
            toast.success(
              !isFavorite
                ? `"${song.title}" salva nos favoritos do mapa`
                : `"${song.title}" removida dos favoritos`,
            );
          }}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Favoritar música"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>

      {/* Open in Spotify button */}
      <a
        href={song.spotifyUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/80 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
      >
        <span className="grid h-4 w-4 place-items-center rounded-full bg-spotify text-[9px] font-bold text-spotify-foreground">
          ●
        </span>
        Abrir no Spotify
      </a>

      {/* Similar Songs List */}
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">Parecidas com esta</h3>
          <button
            type="button"
            onClick={() => setReverseSimilar((r) => !r)}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Alternar ordem das parecidas"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="space-y-1.5">
          {displayedSimilar.map((sim) => (
            <li key={sim.id}>
              <button
                type="button"
                onClick={() => onSelectSong(sim)}
                className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-accent/70"
              >
                <AlbumCover theme={sim.coverTheme} title={sim.title} className="h-9 w-9 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">{sim.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{sim.artist}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Ghost Discovery Card */}
      {ghostToShow && (
        <div className="rounded-xl border border-border bg-surface-elevated p-3">
          <button
            type="button"
            onClick={() => onSelectSong(ghostToShow)}
            className="flex w-full items-center gap-2.5 text-left"
          >
            <AlbumCover
              theme={ghostToShow.coverTheme}
              title={ghostToShow.title}
              className="h-10 w-10 rounded-md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                Parecida com: {ghostToShow.title}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {ghostSimilarNames
                  ? `${ghostSimilarNames} · da sua playlist`
                  : "músicas da sua playlist"}
              </p>
            </div>
            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">0:30</span>
          </button>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onLikeGhost(ghostToShow)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                likedGhostIds.has(ghostToShow.id)
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/70 text-foreground hover:bg-secondary"
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              Gostei
            </button>
            <button
              type="button"
              onClick={() => onDismissGhost(ghostToShow)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              Não curto
            </button>
          </div>
        </div>
      )}
    </div>
  );
}