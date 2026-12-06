import { useState } from "react";
import { ChevronDown, Globe, ListMusic } from "lucide-react";
import {
  COUNTRIES,
  ERAS,
  STYLES,
  type EraFilter,
  type StyleId,
} from "@/data/mockSongs";

interface StyleSidebarProps {
  activeStyles: Set<StyleId>;
  focusedStyle: StyleId | null;
  onToggleStyle: (id: StyleId) => void;
  onSoloStyle: (id: StyleId) => void;
  era: EraFilter;
  onChangeEra: (era: EraFilter) => void;
  country: string;
  onChangeCountry: (country: string) => void;
  likedCount: number;
  onOpenCandidates: () => void;
}

export function StyleSidebar({
  activeStyles,
  focusedStyle,
  onToggleStyle,
  onSoloStyle,
  era,
  onChangeEra,
  country,
  onChangeCountry,
  likedCount,
  onOpenCandidates,
}: StyleSidebarProps) {
  const [eraOpen, setEraOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(true);

  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto scrollbar-subtle p-3.5">
      {/* Styles Section */}
      <div>
        <div className="mb-2.5 flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold text-foreground">Estilos</h2>
          {activeStyles.size < STYLES.length && (
            <button
              type="button"
              onClick={() => STYLES.forEach((s) => !activeStyles.has(s.id) && onToggleStyle(s.id))}
              className="text-[11px] text-primary hover:underline"
            >
              Mostrar todos
            </button>
          )}
        </div>

        <ul className="space-y-1">
          {STYLES.map((style) => {
            const isActive = activeStyles.has(style.id);
            const isHighlighted = focusedStyle === style.id;
            return (
              <li
                key={style.id}
                className={`group relative flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors ${
                  isHighlighted ? "bg-accent/80" : "hover:bg-accent/45"
                }`}
              >
                {isHighlighted && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-primary" />
                )}

                <button
                  type="button"
                  onClick={() => onToggleStyle(style.id)}
                  className={`flex min-w-0 flex-1 items-center gap-2 text-left transition-opacity ${
                    isActive ? "opacity-100" : "opacity-40"
                  }`}
                  aria-pressed={isActive}
                >
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: style.pillBg, color: style.pillText }}
                  >
                    {style.label}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {style.count}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onSoloStyle(style.id)}
                  title={`Isolar ${style.label}`}
                  aria-label={`Isolar estilo ${style.label}`}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground opacity-65 transition-opacity hover:bg-secondary hover:text-foreground group-hover:opacity-100"
                >
                  <ListMusic className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="h-px bg-border" />

      {/* Época Filter */}
      <div>
        <button
          type="button"
          onClick={() => setEraOpen((o) => !o)}
          className="flex w-full items-center justify-between px-1 py-1 text-xs font-semibold text-foreground"
        >
          <span>Época</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
              eraOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {eraOpen && (
          <div className="mt-2 flex flex-wrap gap-1.5 px-1">
            {ERAS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeEra(item.id)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  era === item.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-px bg-border" />

      {/* País Filter */}
      <div>
        <button
          type="button"
          onClick={() => setCountryOpen((o) => !o)}
          className="flex w-full items-center justify-between px-1 py-1 text-xs font-semibold text-foreground"
        >
          <span>País</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
              countryOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {countryOpen && (
          <div className="mt-2 px-1">
            <label className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={country}
                onChange={(e) => onChangeCountry(e.target.value)}
                aria-label="Filtrar por país"
                className="w-full appearance-none rounded-lg border border-border bg-secondary/70 py-1.5 pr-7 pl-8 text-xs text-foreground outline-none focus:border-primary"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-muted-foreground" />
            </label>
          </div>
        )}
      </div>

      {likedCount > 0 && (
        <button
          type="button"
          onClick={onOpenCandidates}
          className="mt-auto flex items-center justify-between rounded-lg border border-border bg-surface-elevated px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
        >
          <span>
            <span className="font-semibold text-foreground">{likedCount}</span>{" "}
            {likedCount === 1 ? "candidata salva" : "candidatas salvas"}
          </span>
          <span className="font-medium text-primary">Ver</span>
        </button>
      )}
    </aside>
  );
}