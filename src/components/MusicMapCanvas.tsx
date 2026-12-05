import { useEffect, useRef, useState, useCallback } from "react";
import {
  STYLES,
  STYLE_MAP,
  getClusterCenter,
  type SongNode,
  type StyleId,
} from "@/data/mockSongs";
import { AlbumCover } from "./AlbumCover";

interface MusicMapCanvasProps {
  songs: SongNode[];
  matchingIds: Set<string>;
  activeStyles: Set<StyleId>;
  dismissedGhostIds: Set<string>;
  selectedSongId: string | null;
  onSelectSong: (song: SongNode) => void;
  resetSignal: number;
  focusSignal: number;
  compact?: boolean;
}

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 4.2;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function MusicMapCanvas({
  songs,
  matchingIds,
  activeStyles,
  dismissedGhostIds,
  selectedSongId,
  onSelectSong,
  resetSignal,
  focusSignal,
  compact = false,
}: MusicMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<Camera>({ x: 0, y: 0, zoom: compact ? 0.56 : 0.92 });
  const targetCameraRef = useRef<Camera | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const [hoveredSong, setHoveredSong] = useState<{ song: SongNode; sx: number; sy: number } | null>(
    null,
  );
  const [selectedScreenPos, setSelectedScreenPos] = useState<{ sx: number; sy: number } | null>(
    null,
  );
  const draggingRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    camX: number;
    camY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, camX: 0, camY: 0 });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);

  const worldToScreen = useCallback((wx: number, wy: number, width: number, height: number) => {
    const cam = cameraRef.current;
    return {
      sx: width / 2 + (wx - cam.x) * cam.zoom,
      sy: height / 2 + (wy - cam.y) * cam.zoom,
    };
  }, []);

  const screenToWorld = useCallback((sx: number, sy: number, width: number, height: number) => {
    const cam = cameraRef.current;
    return {
      wx: (sx - width / 2) / cam.zoom + cam.x,
      wy: (sy - height / 2) / cam.zoom + cam.y,
    };
  }, []);

  // Fit initial zoom to container size
  const computeFitZoom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return compact ? 0.52 : 0.88;
    const minDim = Math.min(el.clientWidth, el.clientHeight);
    return clamp(minDim / 820, 0.45, 1.08);
  }, [compact]);

  // Reset camera when resetSignal increments
  useEffect(() => {
    targetCameraRef.current = { x: 0, y: 0, zoom: computeFitZoom() };
  }, [resetSignal, computeFitZoom]);

  // Fly camera to selected song when focusSignal increments
  useEffect(() => {
    if (focusSignal === 0 || !selectedSongId) return;
    const song = songs.find((s) => s.id === selectedSongId);
    if (!song) return;
    targetCameraRef.current = {
      x: song.x,
      y: song.y,
      zoom: Math.max(cameraRef.current.zoom, compact ? 1.05 : 1.45),
    };
  }, [focusSignal, selectedSongId, songs, compact]);

  // Initialize fit zoom on mount
  useEffect(() => {
    cameraRef.current = { x: 0, y: 0, zoom: computeFitZoom() };
  }, [computeFitZoom]);

  // Hit test
  const hitTest = useCallback(
    (clientX: number, clientY: number): SongNode | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const { wx, wy } = screenToWorld(sx, sy, rect.width, rect.height);
      const hitRadius = 12 / cameraRef.current.zoom;
      let best: SongNode | null = null;
      let bestDist = hitRadius * hitRadius;

      for (let i = songs.length - 1; i >= 0; i--) {
        const s = songs[i];
        if (!s) continue;
        if (s.isGhost && dismissedGhostIds.has(s.id)) continue;
        const dx = s.x - wx;
        const dy = s.y - wy;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
          bestDist = d2;
          best = s;
        }
      }
      return best;
    },
    [songs, dismissedGhostIds, screenToWorld],
  );

  // Native non-passive wheel zoom anchored at cursor
  const wheelHandlerRef = useRef<(e: WheelEvent) => void>(() => {});
  wheelHandlerRef.current = (e: WheelEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    targetCameraRef.current = null;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
    const cam = cameraRef.current;
    const nextZoom = clamp(cam.zoom * Math.exp(-dy * 0.0016), MIN_ZOOM, MAX_ZOOM);
    const wxBefore = (px - rect.width / 2) / cam.zoom + cam.x;
    const wyBefore = (py - rect.height / 2) / cam.zoom + cam.y;
    cameraRef.current = {
      zoom: nextZoom,
      x: wxBefore - (px - rect.width / 2) / nextZoom,
      y: wyBefore - (py - rect.height / 2) / nextZoom,
    };
  };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelHandlerRef.current(e);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Main animation & draw loop
  useEffect(() => {
    let raf = 0;
    const songMap = new Map(songs.map((s) => [s.id, s]));

    const draw = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Smooth camera interpolation
      if (targetCameraRef.current) {
        const t = targetCameraRef.current;
        const c = cameraRef.current;
        c.x += (t.x - c.x) * 0.14;
        c.y += (t.y - c.y) * 0.14;
        c.zoom += (t.zoom - c.zoom) * 0.14;
        if (
          Math.abs(t.x - c.x) < 0.4 &&
          Math.abs(t.y - c.y) < 0.4 &&
          Math.abs(t.zoom - c.zoom) < 0.004
        ) {
          cameraRef.current = { ...t };
          targetCameraRef.current = null;
        }
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep canvas background with subtle vignette
      ctx.fillStyle = "#14151b";
      ctx.fillRect(0, 0, width, height);

      const cam = cameraRef.current;
      ctx.translate(width / 2, height / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      // 1. Subtle outer orbital ring
      ctx.beginPath();
      ctx.arc(0, 0, 368, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
      ctx.lineWidth = 1 / cam.zoom;
      ctx.stroke();

      // 2. Luminous organic territory auras (petals)
      for (const style of STYLES) {
        const isActive = activeStyles.has(style.id);
        const { cx, cy } = getClusterCenter(style);
        const r = style.clusterRadius * 1.12;
        const grad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
        const alphaStrong = isActive ? (style.id === "classica" ? "1f" : "40") : "0d";
        const alphaMid = isActive ? (style.id === "classica" ? "0f" : "22") : "05";
        grad.addColorStop(0, `${style.colorHex}${alphaStrong}`);
        grad.addColorStop(0.68, `${style.colorHex}${alphaMid}`);
        grad.addColorStop(1, `${style.colorHex}00`);

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // 3. Delicate radial & neighbor filaments
      ctx.lineWidth = 0.7 / cam.zoom;
      for (const s of songs) {
        if (s.isGhost) continue;
        const visible = activeStyles.has(s.style) && matchingIds.has(s.id);
        const styleMeta = STYLE_MAP[s.style];
        const { cx, cy } = getClusterCenter(styleMeta);
        // Fine filament to cluster core
        ctx.strokeStyle = visible ? `${styleMeta.colorHex}26` : "rgba(255,255,255,0.025)";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(cx * 0.45, cy * 0.45);
        ctx.stroke();

        // Connect to first neighbor for organic web feel
        const firstNeighborId = s.neighbors[0];
        if (firstNeighborId) {
          const nb = songMap.get(firstNeighborId);
          if (nb) {
            ctx.strokeStyle = visible ? `${styleMeta.colorHex}33` : "rgba(255,255,255,0.02)";
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(nb.x, nb.y);
            ctx.stroke();
          }
        }
      }

      // 4. Ghost node connections & hollow circles ("fantasmas")
      let ghostLabelDrawn = false;
      for (const s of songs) {
        if (!s.isGhost || dismissedGhostIds.has(s.id)) continue;
        const isSelected = s.id === selectedSongId;
        const isHovered = s.id === hoveredIdRef.current;
        const visible = activeStyles.has(s.style) && matchingIds.has(s.id);

        // Dashed lines to similar user songs
        ctx.save();
        ctx.setLineDash([4 / cam.zoom, 4 / cam.zoom]);
        ctx.lineWidth = (isSelected ? 1.5 : 0.8) / cam.zoom;
        ctx.strokeStyle = isSelected
          ? "rgba(180, 170, 255, 0.75)"
          : visible
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(255, 255, 255, 0.04)";
        for (const nbId of s.neighbors.slice(0, 2)) {
          const nb = songMap.get(nbId);
          if (!nb) continue;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
        }
        ctx.restore();

        // Hollow ghost ring
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected || isHovered
          ? "#c8c2ff"
          : visible
            ? "rgba(235, 238, 250, 0.65)"
            : "rgba(235, 238, 250, 0.15)";
        ctx.lineWidth = (isSelected ? 2.2 : 1.3) / cam.zoom;
        ctx.stroke();

        if (!ghostLabelDrawn && s.x > 250 && Math.abs(s.y) < 120) {
          ghostLabelDrawn = true;
          ctx.font = `500 ${12 / Math.max(cam.zoom, 0.85)}px "DM Sans", sans-serif`;
          ctx.fillStyle = "rgba(220, 224, 240, 0.62)";
          ctx.textAlign = "center";
          ctx.fillText("fantasma", s.x, s.y + 24);
        }
      }

      // 5. Regular song dots
      const selectedSong = selectedSongId ? songMap.get(selectedSongId) : undefined;
      const selectedNeighbors = new Set(selectedSong?.neighbors ?? []);

      for (const s of songs) {
        if (s.isGhost) continue;
        const visible = activeStyles.has(s.style) && matchingIds.has(s.id);
        const styleMeta = STYLE_MAP[s.style];
        const isSelected = s.id === selectedSongId;
        const isNeighbor = selectedNeighbors.has(s.id);

        ctx.beginPath();
        ctx.arc(s.x, s.y, isSelected ? s.size + 1.5 : s.size, 0, Math.PI * 2);
        if (visible || isSelected || isNeighbor) {
          ctx.fillStyle = styleMeta.colorHex;
          ctx.globalAlpha = isSelected || isNeighbor ? 1 : 0.84;
        } else {
          ctx.fillStyle = "#484b59";
          ctx.globalAlpha = 0.22;
        }
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 6. Highlighted edges & neighbor labels for selected song
      if (selectedSong && !(selectedSong.isGhost && dismissedGhostIds.has(selectedSong.id))) {
        ctx.lineWidth = 1.6 / cam.zoom;
        ctx.strokeStyle = "rgba(186, 178, 255, 0.82)";
        for (const nbId of selectedSong.neighbors.slice(0, 5)) {
          const nb = songMap.get(nbId);
          if (!nb) continue;
          ctx.beginPath();
          ctx.moveTo(selectedSong.x, selectedSong.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();

          // Small glow on neighbor
          ctx.beginPath();
          ctx.arc(nb.x, nb.y, nb.size + 3, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
          ctx.lineWidth = 1.2 / cam.zoom;
          ctx.stroke();

          if (!compact && cam.zoom >= 0.85) {
            ctx.font = `500 ${11 / cam.zoom}px "DM Sans", sans-serif`;
            ctx.fillStyle = "rgba(240, 242, 252, 0.88)";
            ctx.textAlign = "left";
            ctx.fillText(nb.title, nb.x + nb.size + 6 / cam.zoom, nb.y + 3 / cam.zoom);
          }
        }

        // Outer target ring around selected song (matches screenshot)
        ctx.beginPath();
        ctx.arc(selectedSong.x, selectedSong.y, selectedSong.size + 9, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(124, 108, 246, 0.26)";
        ctx.fill();
        ctx.strokeStyle = "#b7adff";
        ctx.lineWidth = 2 / cam.zoom;
        ctx.stroke();
      }

      // 7. Territory labels (always crisp over clusters)
      for (const style of STYLES) {
        if (style.id === "classica") continue;
        const isActive = activeStyles.has(style.id);
        const { cx, cy } = getClusterCenter(style);
        ctx.font = `600 ${compact ? 17 : 18}px "Outfit", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isActive ? "rgba(246, 247, 252, 0.94)" : "rgba(180, 184, 200, 0.32)";
        ctx.shadowColor = "rgba(10, 11, 16, 0.85)";
        ctx.shadowBlur = 10;
        ctx.fillText(style.label, cx, cy + 4);
        ctx.shadowBlur = 0;
      }

      // 8. High-zoom individual song labels
      if (cam.zoom >= 2.05) {
        ctx.font = `500 ${11 / cam.zoom}px "DM Sans", sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        let drawn = 0;
        for (const s of songs) {
          if (drawn > 60) break;
          if (s.isGhost && dismissedGhostIds.has(s.id)) continue;
          if (!activeStyles.has(s.style) || !matchingIds.has(s.id)) continue;
          const pos = worldToScreen(s.x, s.y, width, height);
          if (pos.sx < 0 || pos.sx > width || pos.sy < 0 || pos.sy > height) continue;
          ctx.fillStyle = "rgba(235, 238, 248, 0.78)";
          ctx.fillText(s.title, s.x + s.size + 4 / cam.zoom, s.y);
          drawn++;
        }
      }

      ctx.restore();

      // Update screen position of selected floating tooltip
      if (selectedSong && !(selectedSong.isGhost && dismissedGhostIds.has(selectedSong.id))) {
        const pos = worldToScreen(selectedSong.x, selectedSong.y, width, height);
        setSelectedScreenPos((prev) => {
          if (prev && Math.abs(prev.sx - pos.sx) < 0.5 && Math.abs(prev.sy - pos.sy) < 0.5) {
            return prev;
          }
          return pos;
        });
      } else {
        setSelectedScreenPos(null);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [songs, matchingIds, activeStyles, dismissedGhostIds, selectedSongId, compact, worldToScreen]);

  // Pointer handlers (mouse + touch drag + 2-finger pinch)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    targetCameraRef.current = null;

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0];
      const p1 = pts[1];
      if (p0 && p1) {
        pinchRef.current = {
          dist: Math.hypot(p1.x - p0.x, p1.y - p0.y),
          zoom: cameraRef.current.zoom,
        };
      }
      draggingRef.current.active = false;
      return;
    }

    draggingRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0];
      const p1 = pts[1];
      if (p0 && p1 && pinchRef.current.dist > 0) {
        const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const ratio = dist / pinchRef.current.dist;
        cameraRef.current.zoom = clamp(pinchRef.current.zoom * ratio, MIN_ZOOM, MAX_ZOOM);
      }
      return;
    }

    if (draggingRef.current.active) {
      const dx = e.clientX - draggingRef.current.startX;
      const dy = e.clientY - draggingRef.current.startY;
      if (Math.hypot(dx, dy) > 4) draggingRef.current.moved = true;
      cameraRef.current.x = draggingRef.current.camX - dx / cameraRef.current.zoom;
      cameraRef.current.y = draggingRef.current.camY - dy / cameraRef.current.zoom;
      return;
    }

    // Hover detection on desktop
    if (e.pointerType === "mouse") {
      const hit = hitTest(e.clientX, e.clientY);
      hoveredIdRef.current = hit?.id ?? null;
      const rect = e.currentTarget.getBoundingClientRect();
      if (hit && hit.id !== selectedSongId) {
        setHoveredSong({
          song: hit,
          sx: e.clientX - rect.left,
          sy: e.clientY - rect.top,
        });
      } else {
        setHoveredSong(null);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    const wasDrag = draggingRef.current.moved;
    draggingRef.current.active = false;

    if (!wasDrag) {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) {
        onSelectSong(hit);
      }
    }
  };

  const selectedSong = selectedSongId ? songs.find((s) => s.id === selectedSongId) : null;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none overflow-hidden rounded-xl border border-border bg-surface-canvas"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          hoveredIdRef.current = null;
          setHoveredSong(null);
        }}
        aria-label="Mapa interativo de músicas Tabula Sonorum"
      />

      {/* Selected song floating card on desktop */}
      {!compact && selectedSong && selectedScreenPos && (
        <div
          className="pointer-events-none absolute z-10 flex items-center gap-2.5 rounded-xl border border-border bg-popover/95 px-2.5 py-2 shadow-xl backdrop-blur-md"
          style={{
            left: Math.min(
              Math.max(selectedScreenPos.sx + 20, 16),
              (containerRef.current?.clientWidth ?? 600) - 210,
            ),
            top: Math.min(
              Math.max(selectedScreenPos.sy - 26, 16),
              (containerRef.current?.clientHeight ?? 500) - 68,
            ),
          }}
        >
          <AlbumCover theme={selectedSong.coverTheme} title={selectedSong.title} className="h-9 w-9 rounded-md" />
          <div className="min-w-0 pr-1">
            <p className="truncate text-xs font-semibold text-foreground">
              {selectedSong.title}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {selectedSong.artist}
              {selectedSong.isGhost ? " · fantasma" : ""}
            </p>
          </div>
        </div>
      )}

      {/* Hover tooltip */}
      {!compact && hoveredSong && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg border border-border bg-popover/95 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-sm"
          style={{ left: hoveredSong.sx + 14, top: hoveredSong.sy - 12 }}
        >
          <p className="font-medium text-foreground">{hoveredSong.song.title}</p>
          <p className="text-[11px] text-muted-foreground">
            {hoveredSong.song.artist}
            {hoveredSong.song.isGhost ? " · Fantasma" : ""}
          </p>
        </div>
      )}
    </div>
  );
}