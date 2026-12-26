import React from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { VIDEO_PLAYBOOKS } from '@/data/videoPlaybooks';
import { copyToClipboard } from '@/lib/hub';
import type { StatusToastItem } from '../StatusFeedback';

interface VideoPlaybookViewProps {
  onNotify?: (toast: Omit<StatusToastItem, 'id'>) => void;
}

export function VideoPlaybookView({ onNotify }: VideoPlaybookViewProps) {
  const playbook = VIDEO_PLAYBOOKS[0];
  const [copiedPromptId, setCopiedPromptId] = React.useState<string | null>(null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!playbook) return null;

  const handleCopyPrompt = async (promptId: string, title: string, content: string) => {
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopiedPromptId(promptId);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopiedPromptId(null);
        timerRef.current = null;
      }, 1800);
      onNotify?.({
        title: 'Prompt copiado',
        detail: title,
        icon: 'terminal',
      });
    } else {
      onNotify?.({
        title: 'Não foi possível copiar',
        detail: 'Permissão negada pelo navegador.',
        icon: 'error',
      });
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll bg-[var(--bg)] px-4 sm:px-5 py-6">
      <div className="mx-auto max-w-[1040px] space-y-8 pb-10">
        {/* Header */}
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            <span className="rounded-full bg-[var(--badge-bg)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--badge-text)]">
              Playbook prático
            </span>
            <span className="font-mono text-[11px]">{playbook.format}</span>
          </div>

          <h2 className="font-serif text-[26px] sm:text-[32px] font-normal leading-tight tracking-[-0.015em] text-[var(--text-hero)]">
            {playbook.title}
          </h2>

          <p className="max-w-[740px] text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {playbook.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--text-muted)]">
            <span>Autor: {playbook.author}</span>
            <a
              href={playbook.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-hero)] underline underline-offset-2"
            >
              <span>Fonte original</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
          </div>

          <div className="rounded-r-[8px] border-l-2 border-[var(--border-hover)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
            {playbook.expectationNote}
          </div>
        </header>

        {/* Copyable Prompts */}
        <section aria-label="Prompts copiáveis" className="space-y-3">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Prompts prontos para copiar
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {playbook.prompts.map((prompt) => {
              const isCopied = copiedPromptId === prompt.id;
              return (
                <div
                  key={prompt.id}
                  className="overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3.5">
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-semibold text-[var(--text-hero)]">
                        {prompt.title}
                      </h4>
                      <p className="mt-1 text-[12px] leading-relaxed text-[var(--text-muted)]">
                        {prompt.whenToUse}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPrompt(prompt.id, prompt.title, prompt.content)
                      }
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-3.5 py-2 text-[12px] font-medium text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>{isCopied ? 'Copiado' : 'Copiar prompt'}</span>
                    </button>
                  </div>

                  <pre className="max-h-[340px] overflow-y-auto subtle-scroll p-4 font-mono text-[12px] leading-[1.65] text-[var(--text-secondary)] whitespace-pre-wrap break-words select-all">
                    {prompt.content}
                  </pre>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8-sentence script formula */}
        <section aria-label="Fórmula de roteiro em 8 frases" className="space-y-3">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Fórmula de roteiro em 8 frases
          </h3>

          <ol className="divide-y divide-[var(--border-subtle)] rounded-[12px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            {playbook.scriptFormula.map((step) => (
              <li
                key={step.order}
                className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 px-4 py-3"
              >
                <div className="flex items-center gap-2.5 sm:w-[260px] shrink-0">
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                    {String(step.order).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] font-semibold text-[var(--text-hero)]">
                    {step.role}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">
                  {step.example}
                </p>
              </li>
            ))}
          </ol>

          <div className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Dicas de roteiro
            </p>
            <ul className="space-y-1">
              {playbook.scriptTips.map((tip) => (
                <li
                  key={tip}
                  className="text-[12px] leading-relaxed text-[var(--text-secondary)]"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Practical Pipeline (2 columns) */}
        <section
          aria-label="Pipeline prático"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          {/* Left column: Requirements + Steps */}
          <div className="space-y-4">
            <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Requisitos
              </h3>
              <ul className="divide-y divide-[var(--border-subtle)]">
                {playbook.requirements.map((req) => (
                  <li key={req.item} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-[13px] font-semibold text-[var(--text-hero)]">
                      {req.item}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--text-muted)]">
                      {req.purpose}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Etapas e tempo estimado
              </h3>
              <ol className="divide-y divide-[var(--border-subtle)]">
                {playbook.steps.map((step) => (
                  <li
                    key={step.order}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[5px] bg-[var(--badge-bg)] px-1.5 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                        {step.order}
                      </span>
                      <span className="text-[13px] text-[var(--text-secondary)]">
                        {step.title}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-[5px] border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                      {step.duration}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right column: Voice Clone + Checklist */}
          <div className="space-y-4">
            <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Clonagem de voz (Seed Audio)
              </h3>
              <ol className="space-y-2.5">
                {playbook.voiceCloneSteps.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                    <span className="mt-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-[4px] bg-[var(--badge-bg)] px-1 font-mono text-[10px] font-medium tabular-nums text-[var(--badge-text)]">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Checklist pré-render
              </h3>
              <ul className="space-y-2.5">
                {playbook.preRenderChecklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                      strokeWidth={2}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
