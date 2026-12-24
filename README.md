# RIG

Hub pessoal de ferramentas de IA e engenharia construído em **Astro.js (static build)**, **React**, **TypeScript** e **Tailwind CSS**.

## Comandos

```bash
bun install
bun run dev      # servidor local
bun run build    # checagem de tipos + build estático em dist/
bun run preview  # pré-visualiza o build estático
```

## Estrutura principal

- `src/data/tools.ts` — catálogo tipado com as 5 fases, missões e ferramentas (`isCoreKit`, `primaryUrl`, `secondaryLinks`, `installCmd`).
- `src/lib/hub.ts` — tipos editáveis, chaves de `localStorage`, filtros, validação e geração de exportação (Markdown, prompt e comandos).
- `src/components/ToolHub.tsx` — tela inicial de comando, busca instantânea (`Cmd+K` / `Ctrl+K`), filtros por missão, alternância Kanban/Lista/Gerenciar e tema claro/escuro.
- `src/components/HomeBackdrop.tsx` — fundo Obsidian minimalista com luz branca/prata sutil em `motion/react` (cursor no desktop e deriva contínua no mobile).
- `src/components/KanbanBoard.tsx` — colunas horizontais no desktop e abas por fase no mobile.
- `src/components/CompactList.tsx` — visualização em lista compacta agrupada por fase.
- `src/components/CatalogEditor.tsx` — edição de ferramentas, fases e missões com persistência automática em `localStorage`.
- `src/components/StackTray.tsx` — bandeja "Stack deste projeto" com drag-and-drop, persistência em `localStorage` e limpeza com confirmação inline.
- `src/components/StackCopyModal.tsx` — modal de exportação da stack em Markdown, prompt ou comandos de instalação.
- `src/components/ToolDrawer.tsx` — painel lateral de detalhes com links agrupados e cópia de comando em 1 clique.
- `src/components/CommandPalette.tsx` — paleta de busca rápida acessível de qualquer tela.
- `src/components/StatusFeedback.tsx` — toasts e modais de feedback de ações.
- `src/components/RigMark.tsx` — marca vetorial do RIG.
- `src/components/icons/AnimatedIcons.tsx` — ícones animados com `motion/react`.

## Deploy estático

O projeto está configurado com `output: 'static'` em `astro.config.mjs`.

- **Vercel**: conecte o repositório (build command: `bun run build`, output directory: `dist`).
- **Cloudflare Pages**: conecte o repositório (build command: `bun run build`, output directory: `dist`).
