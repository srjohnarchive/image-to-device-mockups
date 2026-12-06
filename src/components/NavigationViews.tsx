import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ListMusic,
  Loader2,
  Music,
  RefreshCw,
  Shield,
  Trash2,
  User,
  X,
} from "lucide-react";
import { PLAYLISTS, type SongNode } from "@/data/mockSongs";
import { AlbumCover } from "./AlbumCover";

export function EmptyPlaylistView({
  onSelectPlaylist,
}: {
  onSelectPlaylist: (id: string) => void;
}) {
  return (
    <div className="flex flex-1 items-center justify-center bg-surface-canvas p-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
            <Music className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Escolha uma playlist</h2>
            <p className="text-xs text-muted-foreground">
              Transforme suas músicas em um mapa interativo de estilos.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {PLAYLISTS.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => onSelectPlaylist(pl.id)}
              className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-elevated px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary-soft/60"
            >
              <div className="flex items-center gap-3">
                <ListMusic className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">{pl.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {pl.total} músicas · {pl.artists} artistas
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-primary">Importar</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface SyncModalState {
  mode: "import" | "refresh";
  status: "loading" | "error";
  playlistName: string;
  progress: number;
}

export function SyncStatusModal({
  state,
  onSimulateError,
  onRetry,
  onClose,
}: {
  state: SyncModalState;
  onSimulateError: () => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-overlay p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface-elevated p-5 shadow-2xl">
        {state.status === "loading" ? (
          <>
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {state.mode === "import" ? "Importando playlist" : "Atualizando mapa"}
                </h3>
                <p className="text-xs text-muted-foreground">{state.playlistName}</p>
              </div>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-input">
              <div
                className="h-full rounded-full bg-primary transition-all duration-200"
                style={{ width: `${state.progress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>Calculando vizinhanças sonoras…</span>
              <span className="tabular-nums">{state.progress}%</span>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onSimulateError}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                Simular erro de sincronização
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <h3 className="text-sm font-semibold text-foreground">Falha na sincronização</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Não foi possível concluir a leitura de {state.playlistName}. Verifique a conexão e
                  tente novamente.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                Tentar novamente
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function CandidatesModal({
  candidates,
  onSelectSong,
  onRemove,
  onClose,
}: {
  candidates: SongNode[];
  onSelectSong: (song: SongNode) => void;
  onRemove: (song: SongNode) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-overlay p-4 backdrop-blur-xs">
      <div className="flex max-h-[80dvh] w-full max-w-md flex-col rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Lista de candidatas</h3>
            <p className="text-xs text-muted-foreground">
              Fantasmas curtidas para levar à sua playlist
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar candidatas"
            className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-foreground hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {candidates.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Nenhuma candidata salva ainda. Clique em &ldquo;Gostei&rdquo; em uma música fantasma.
            </p>
          ) : (
            candidates.map((song) => (
              <div
                key={song.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectSong(song);
                    onClose();
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <AlbumCover theme={song.coverTheme} title={song.title} className="h-10 w-10 rounded-lg" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{song.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {song.artist} · {song.tags.join(", ")}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(song)}
                  aria-label={`Remover ${song.title}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ProfileView({
  playlistName,
  totalSongs,
  likedCount,
  subView,
  onChangeSubView,
  onTriggerSync,
  onOpenEmptyPlaylist,
  onClose,
}: {
  playlistName: string;
  totalSongs: number;
  likedCount: number;
  subView: "overview" | "privacy";
  onChangeSubView: (view: "overview" | "privacy") => void;
  onTriggerSync: () => void;
  onOpenEmptyPlaylist: () => void;
  onClose?: () => void;
}) {
  if (subView === "privacy") {
    return (
      <div className="flex h-full flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onChangeSubView("overview")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao perfil
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar perfil"
              className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Privacidade e dados</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Controle o que o Tabula Sonorum guarda neste dispositivo.
          </p>
        </div>
        <div className="space-y-2.5 text-xs">
          <div className="rounded-xl border border-border bg-surface-elevated p-3">
            <p className="font-medium text-foreground">Leitura de playlists</p>
            <p className="mt-1 text-muted-foreground">
              Apenas os nomes das faixas e artistas da playlist escolhida são usados para posicionar
              o mapa.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-elevated p-3">
            <p className="font-medium text-foreground">Candidatas e decisões locais</p>
            <p className="mt-1 text-muted-foreground">
              Suas escolhas de &ldquo;Gostei&rdquo; e &ldquo;Não curto&rdquo; ficam salvas somente
              neste navegador.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft text-primary">
            <User className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Perfil</h2>
            <p className="flex items-center gap-1 text-xs text-success">
              <CheckCircle2 className="h-3 w-3" />
              Conectado (modo simulação)
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar perfil"
            className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="rounded-xl border border-border bg-surface-elevated p-3.5 text-xs">
        <p className="text-muted-foreground">Playlist ativa</p>
        <p className="mt-0.5 text-sm font-semibold text-foreground">{playlistName}</p>
        <p className="mt-1 text-muted-foreground">
          {totalSongs} músicas mapeadas · {likedCount} candidatas salvas
        </p>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={onTriggerSync}
          className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary"
        >
          <span className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-primary" />
            Atualizar mapa
          </span>
          <span className="text-muted-foreground">Sincronizar</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeSubView("privacy")}
          className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary"
        >
          <span className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-info" />
            Privacidade e dados
          </span>
          <span className="text-muted-foreground">Ver</span>
        </button>

        <button
          type="button"
          onClick={onOpenEmptyPlaylist}
          className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary"
        >
          <span className="flex items-center gap-2">
            <ListMusic className="h-4 w-4 text-muted-foreground" />
            Trocar ou desvincular playlist
          </span>
          <span className="text-muted-foreground">Início</span>
        </button>
      </div>
    </div>
  );
}