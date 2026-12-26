import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import {
  formatMotionReferenceForAgent,
  MOTION_REFERENCES,
  MOTION_STYLES,
  type MotionReference,
} from '@/data/motionReferences';
import { copyToClipboard, normalizeText } from '@/lib/hub';
import { useOverlay } from '@/hooks/useOverlay';
import type { StatusToastItem } from '../StatusFeedback';

interface MotionReferencesViewProps {
  onNotify?: (toast: Omit<StatusToastItem, 'id'>) => void;
}

const PLATFORMS = [
  'Todas',
  'YouTube',
  'Template',
  'Instagram',
  'Site',
  'TikTok',
  'prompt-motion.com',
] as const;

const MAX_BATCH_COPY = 15;
const INITIAL_BATCH = 24;
const BATCH_STEP = 24;

const SEARCH_INDEX = new Map<number, string>(
  MOTION_REFERENCES.map((ref) => [
    ref.id,
    normalizeText(
      [
        String(ref.id),
        ref.title,
        ref.creator,
        ref.summary,
        ref.platform,
        ...ref.styles,
        ...ref.techniques,
      ].join(' '),
    ),
  ]),
);

export function MotionReferencesView({ onNotify }: MotionReferencesViewProps) {
  const [query, setQuery] = React.useState('');
  const deferredQuery = React.useDeferredValue(query);
  const [activeStyle, setActiveStyle] = React.useState<string>('all');
  const [platform, setPlatform] = React.useState<string>('Todas');
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_BATCH);
  const [copiedId, setCopiedId] = React.useState<number | null>(null);
  const [copiedBatch, setCopiedBatch] = React.useState(false);
  const [selectedRef, setSelectedRef] = React.useState<MotionReference | null>(null);

  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const loadMoreRef = React.useRef<HTMLDivElement | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);
  const batchTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (batchTimerRef.current !== null) window.clearTimeout(batchTimerRef.current);
    };
  }, []);

  useOverlay({
    open: selectedRef !== null,
    onClose: () => setSelectedRef(null),
  });

  const filteredReferences = React.useMemo(() => {
    const normalized = normalizeText(deferredQuery);
    const terms = normalized ? normalized.split(/\s+/).filter(Boolean) : [];

    return MOTION_REFERENCES.filter((ref) => {
      if (activeStyle !== 'all' && !ref.styles.includes(activeStyle)) return false;
      if (platform !== 'Todas' && ref.platform !== platform) return false;
      if (terms.length === 0) return true;

      const haystack = SEARCH_INDEX.get(ref.id) ?? '';
      return terms.every((term) => haystack.includes(term));
    });
  }, [deferredQuery, activeStyle, platform]);

  React.useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [deferredQuery, activeStyle, platform]);

  const hasMore = visibleCount < filteredReferences.length;
  const visibleReferences = React.useMemo(
    () => filteredReferences.slice(0, visibleCount),
    [filteredReferences, visibleCount],
  );

  React.useEffect(() => {
    const sentinel = loadMoreRef.current;
    const root = scrollContainerRef.current;
    if (!sentinel || !hasMore || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + BATCH_STEP, filteredReferences.length),
          );
        }
      },
      { root, rootMargin: '400px 0px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, filteredReferences.length]);

  const canBatchCopy =
    filteredReferences.length > 0 && filteredReferences.length <= MAX_BATCH_COPY;

  const hasFilters =
    activeStyle !== 'all' || platform !== 'Todas' || query.trim().length > 0;

  const handleCopyOne = async (
    event: React.MouseEvent<HTMLButtonElement>,
    ref: MotionReference,
  ) => {
    event.stopPropagation();
    const ok = await copyToClipboard(formatMotionReferenceForAgent(ref));
    if (ok) {
      setCopiedId(ref.id);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 1600);
      onNotify?.({
        title: `Ref #${String(ref.id).padStart(2, '0')} copiada`,
        detail: ref.title,
        icon: 'check',
      });
    } else {
      onNotify?.({
        title: 'Não foi possível copiar',
        detail: 'Permissão negada pelo navegador.',
        icon: 'error',
      });
    }
  };

  const handleCopyBatch = async () => {
    if (!canBatchCopy) return;
    const text = filteredReferences
      .map((ref) => formatMotionReferenceForAgent(ref))
      .join('\n\n---\n\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedBatch(true);
      if (batchTimerRef.current !== null) window.clearTimeout(batchTimerRef.current);
      batchTimerRef.current = window.setTimeout(() => {
        setCopiedBatch(false);
        batchTimerRef.current = null;
      }, 1800);
      onNotify?.({
        title: 'Referências copiadas',
        detail: `${filteredReferences.length} ${filteredReferences.length === 1 ? 'item copiado' : 'itens copiados'} para o agente`,
        icon: 'check',
      });
    } else {
      onNotify?.({
        title: 'Não foi possível copiar',
        detail: 'Permissão negada pelo navegador.',
        icon: 'error',
      });
    }
  };

  const formatMeta = (ref: MotionReference) =>
    [ref.platform, ref.aspectRatio, ref.duration].filter(Boolean).join(' · ');

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[var(--bg)] overflow-hidden">
      {/* Sticky controls bar */}
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 sm:px-5 py-3 space-y-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-2 min-w-0">
            <div className="flex flex-1 max-w-[400px] items-center gap-2 rounded-[10px] border border-[var(--border-command)] bg-[var(--surface-command)] px-3 py-1.5 focus-within:border-[var(--border-hover)]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar título, criador, técnica ou resumo..."
                aria-label="Buscar referências de motion"
                className="flex-1 min-w-0 bg-transparent text-[13px] font-medium text-[var(--text-hero)] placeholder:font-normal placeholder:text-[var(--text-placeholder)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar busca"
                  className="rounded-[5px] p-0.5 text-[var(--text-muted)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="relative inline-flex items-center shrink-0">
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                aria-label="Filtrar por plataforma"
                className="w-full sm:w-[178px] appearance-none truncate rounded-[8px] border border-[var(--border)] bg-[var(--surface)] pl-3 pr-8 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] focus:border-[var(--border-hover)] focus:outline-none cursor-pointer"
              >
                {PLATFORMS.map((item) => (
                  <option key={item} value={item}>
                    {item === 'Todas' ? 'Todas plataformas' : item}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                strokeWidth={1.75}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {filteredReferences.length} de {MOTION_REFERENCES.length}
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveStyle('all');
                  setPlatform('Todas');
                }}
                className="text-[11px] font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-hero)] cursor-pointer"
              >
                Limpar
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyBatch}
              disabled={!canBatchCopy}
              title={
                canBatchCopy
                  ? `Copiar ${filteredReferences.length} referências formatadas para o agente`
                  : `Filtre até ${MAX_BATCH_COPY} referências para copiar em lote`
              }
              className={[
                'inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-[12px] font-medium transition-colors',
                canBatchCopy
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] opacity-55 cursor-not-allowed',
              ].join(' ')}
            >
              {copiedBatch ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>
                {copiedBatch
                  ? 'Copiadas'
                  : `Copiar filtradas (${filteredReferences.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Style filter pills */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="Filtrar por estilo de motion"
        >
          <button
            type="button"
            aria-pressed={activeStyle === 'all'}
            onClick={() => setActiveStyle('all')}
            className={[
              'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              activeStyle === 'all'
                ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
            ].join(' ')}
          >
            <span>Todos</span>
            <span
              className={[
                'font-mono text-[10px] tabular-nums',
                activeStyle === 'all' ? 'opacity-80' : 'text-[var(--text-muted)]',
              ].join(' ')}
            >
              {MOTION_REFERENCES.length}
            </span>
          </button>

          {MOTION_STYLES.map((style) => {
            const active = activeStyle === style.label;
            return (
              <button
                key={style.label}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveStyle(style.label)}
                className={[
                  'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--pill-active-border)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                    : 'border-[var(--pill-inactive-border)] bg-[var(--pill-inactive-bg)] text-[var(--text-secondary)] hover:border-[var(--pill-active-border)] hover:text-[var(--text-hero)]',
                ].join(' ')}
              >
                <span>{style.label}</span>
                <span
                  className={[
                    'font-mono text-[10px] tabular-nums',
                    active ? 'opacity-80' : 'text-[var(--text-muted)]',
                  ].join(' ')}
                >
                  {style.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of references */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto subtle-scroll px-4 sm:px-5 py-4"
      >
        {filteredReferences.length === 0 ? (
          <div className="mx-auto max-w-[460px] rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] px-6 py-16 text-center">
            <p className="text-[14px] font-semibold text-[var(--text-hero)]">
              Nenhuma referência encontrada
            </p>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              Tente outro termo, estilo ou plataforma.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {visibleReferences.map((ref) => {
                const isCopied = copiedId === ref.id;
                return (
                  <article
                    key={ref.id}
                    onClick={() => setSelectedRef(ref)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRef(ref);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    style={{
                      contentVisibility: 'auto',
                      containIntrinsicSize: 'auto 240px',
                    }}
                    className="group flex flex-col gap-2.5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-hover)] cursor-pointer"
                  >
                  <div className="flex items-start justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="shrink-0 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)] rounded-[5px] bg-[var(--badge-bg)] px-1.5 py-0.5">
                        #{String(ref.id).padStart(2, '0')}
                      </span>
                      <span className="truncate font-medium text-[var(--text-secondary)]">
                        {ref.creator}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums">
                      {formatMeta(ref)}
                    </span>
                  </div>

                  <h3 className="text-[14px] font-semibold leading-snug text-[var(--text-hero)]">
                    {ref.title}
                  </h3>

                  {ref.styles.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {ref.styles.map((style) => (
                        <span
                          key={style}
                          className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium leading-none text-[var(--text-secondary)]"
                        >
                          {style}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-[12px] leading-relaxed text-[var(--text-muted)] line-clamp-3">
                    {ref.summary}
                  </p>

                  {ref.techniques.length > 0 && (
                    <ul className="mt-0.5 flex flex-wrap gap-1">
                      {ref.techniques.slice(0, 3).map((tech) => (
                        <li
                          key={tech}
                          className="max-w-full truncate rounded-[5px] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
                        >
                          {tech}
                        </li>
                      ))}
                      {ref.techniques.length > 3 && (
                        <li className="rounded-[5px] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                          +{ref.techniques.length - 3}
                        </li>
                      )}
                    </ul>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                    <button
                      type="button"
                      onClick={(e) => handleCopyOne(e, ref)}
                      onKeyDown={(e) => e.stopPropagation()}
                      className={[
                        'inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                        isCopied
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)]',
                      ].join(' ')}
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3" strokeWidth={2.2} />
                      ) : (
                        <Copy className="h-3 w-3" strokeWidth={1.75} />
                      )}
                      <span>{isCopied ? 'Copiado' : 'Copiar para agente'}</span>
                    </button>

                    {ref.url ? (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-hero)]"
                      >
                        <span>Abrir referência</span>
                        <ExternalLink className="h-3 w-3 opacity-80" strokeWidth={1.75} />
                      </a>
                    ) : (
                      <span className="px-2 py-1 text-[11px] text-[var(--text-muted)]">
                        Sem link
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
            </div>
            {hasMore && (
              <div
                ref={loadMoreRef}
                className="mt-5 flex items-center justify-center pb-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + BATCH_STEP, filteredReferences.length),
                    )
                  }
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  Mostrar mais ({filteredReferences.length - visibleCount} restantes)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reference Detail Modal */}
      <AnimatePresence>
        {selectedRef && (
          <div
            key="motion-ref-detail"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rig-motion-ref-title"
          >
            <motion.div
              onClick={() => setSelectedRef(null)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/55 dark:bg-black/72 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }}
              className="relative z-10 flex w-full max-w-[620px] max-h-[86dvh] flex-col overflow-hidden rounded-[12px] border border-[var(--border-command)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)] rounded-[5px] bg-[var(--badge-bg)] px-1.5 py-0.5">
                      #{String(selectedRef.id).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-[var(--text-secondary)]">
                      {selectedRef.creator}
                    </span>
                    <span className="font-mono text-[10px]">
                      {formatMeta(selectedRef)} · {selectedRef.date}
                    </span>
                  </div>
                  <h2
                    id="rig-motion-ref-title"
                    className="mt-2 text-[18px] font-semibold tracking-tight text-[var(--text-hero)]"
                  >
                    {selectedRef.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRef(null)}
                  aria-label="Fechar detalhes"
                  className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-hero)] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll px-5 py-4 space-y-5">
                {selectedRef.styles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRef.styles.map((style) => (
                      <span
                        key={style}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
                      >
                        {style}
                      </span>
                    ))}
                  </div>
                )}

                <section aria-label="Resumo completo">
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Resumo
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {selectedRef.summary}
                  </p>
                </section>

                {selectedRef.techniques.length > 0 && (
                  <section aria-label="Técnicas">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      Técnicas ({selectedRef.techniques.length})
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {selectedRef.techniques.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-[12px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3.5">
                <button
                  type="button"
                  onClick={(e) => handleCopyOne(e, selectedRef)}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-3.5 py-2 text-[12px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] cursor-pointer"
                >
                  {copiedId === selectedRef.id ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {copiedId === selectedRef.id ? 'Copiado' : 'Copiar para agente'}
                  </span>
                </button>

                {selectedRef.url ? (
                  <a
                    href={selectedRef.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-hero)]"
                  >
                    <span>Abrir referência</span>
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                ) : (
                  <span className="text-[12px] text-[var(--text-muted)]">Sem link</span>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
