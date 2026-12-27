<div align="center">
  <img src="public/brand/rig-app-icon.svg" alt="RIG Logo" width="60" height="60" />

  <h1>RIG</h1>

  <p><strong>Painel de comando pessoal para planejar projetos, explorar referências e montar a stack ideal.</strong></p>

  <p>
    Hub curado de ferramentas de IA, design systems, agent skills, referências de motion e engenharia — construído como site estático rápido em <strong>Astro 5</strong>, <strong>React 19</strong>, <strong>TypeScript</strong> e <strong>Tailwind CSS v4</strong>.
  </p>

  <p>
    <code>Astro 5</code> · <code>React 19</code> · <code>TypeScript 5.7</code> · <code>Tailwind CSS v4</code> · <code>Motion</code> · <code>Lucide</code> · <code>Bun</code>
  </p>
</div>

<br />

<p align="center">
  <img src="docs/screenshots/home-dark.jpg" alt="RIG — Tela inicial (Obsidian Midnight)" width="100%" />
</p>

---

## Visão Geral

O **RIG** centraliza **95 ferramentas**, **131 referências de motion** e **playbooks práticos** em um fluxo linear de 5 fases — da concepção com agentes até a revisão e entrega final. Tudo roda 100% no cliente com persistência local (`localStorage`), sem backend obrigatório e sem diálogos nativos (`alert`/`confirm`/`prompt`).

| Métrica do Catálogo | Quantidade |
| :--- | ---: |
| Ferramentas & skills curadas | **95** |
| Instaláveis via CLI (`npx` / skills) | **35** |
| Kit Principal (`isCoreKit`) | **22** |
| Fases de execução | **5** |
| Missões rápidas | **4** |
| Referências de motion estruturadas | **131** |
| Playbooks práticos de produção | **1** |

---

## Capturas de Tela

### Quadro Kanban & Bandeja de Stack (Obsidian Midnight)
As 5 fases organizadas lado a lado com filtro rápido por missão, pill **Com CLI**, cópia de comando em 1 clique direto no card e bandeja **Stack deste projeto** com drag-and-drop e detecção automática de conflitos.

<p align="center">
  <img src="docs/screenshots/board-kanban-dark.jpg" alt="RIG — Kanban e Stack Tray (Obsidian Midnight)" width="100%" />
</p>

### Modo Claro — Porcelana Fria
Alternância instantânea entre **Obsidian Midnight** e **Porcelana Fria** via View Transitions API com revelação circular a partir do botão de tema.

<p align="center">
  <img src="docs/screenshots/board-light.jpg" alt="RIG — Kanban e Stack Tray (Porcelana Fria)" width="100%" />
</p>

### Vídeo e Motion — Acervo de 131 Referências
Sub-navegação contextual dentro da missão **Vídeo e Motion** com busca em tempo real, 17 estilos com contagem dinâmica, filtro por plataforma, modal de detalhes e cópia formatada para agentes (individual ou em lote até 15 itens).

<p align="center">
  <img src="docs/screenshots/motion-references-dark.jpg" alt="RIG — Acervo de 131 referências de motion" width="100%" />
</p>

### Vídeo e Motion — Playbook Lido (Remotion + IA)
Guia editorial com prompts copiáveis em 1 clique, fórmula de roteiro em 8 frases, requisitos, etapas com tempo estimado, clonagem de voz e checklist pré-render.

<p align="center">
  <img src="docs/screenshots/playbook-dark.jpg" alt="RIG — Playbook Lido" width="100%" />
</p>

### Experiência Mobile Responsiva
No mobile, o Kanban se transforma em abas horizontais por fase mantendo acesso rápido ao filtro, tema e alternância de visualização.

<p align="center">
  <img src="docs/screenshots/mobile-board.jpg" alt="RIG — Visualização mobile com abas por fase" width="320" />
</p>

---

## Principais Funcionalidades

| Módulo | O que entrega |
| :--- | :--- |
| **Tela Inicial (Command Entry)** | Busca instantânea com dropdown de resultados, atalhos de missão, fundo Obsidian com luz ambiente sutil em `motion/react` (reage ao cursor no desktop e deriva organicamente no mobile). |
| **Kanban & Lista Compacta** | Visualização em colunas por fase (abas no mobile) ou lista agrupada com drag-and-drop para a bandeja de stack, badge `Kit principal` e botão rápido **CLI** para copiar `installCmd` em 1 clique. |
| **Filtros Compostos & `⌘K`** | Combinação de busca textual, missão ativa e toggle **Com CLI**, além da `CommandPalette` (`⌘K` / `Ctrl+K`) acessível de qualquer tela. |
| **Stack deste Projeto & Exportação** | Bandeja lateral persistida em `localStorage`, alerta discreto e não bloqueante quando há ferramentas conflitantes (`exclusiveGroup`, ex.: direção visual), e modal de exportação em **Markdown**, **Prompt para agente** ou **Só comandos**. |
| **Tool Drawer** | Painel lateral com resumo, bloco **Quando usar** (`usageNote`), comando de instalação copiável, links agrupados, missões e tags. |
| **Editor de Catálogo (`Editar`)** | Carregado sob demanda com `React.lazy`, permite criar/editar/excluir ferramentas, fases e missões em modo rascunho (`Salvar` / `Descartar`), proteção contra saída com alterações não salvas, importação/exportação JSON, cópia direta de `tools.ts` e restauração do padrão. |
| **Vídeo e Motion** | Sub-navegação contextual com **Ferramentas**, **Referências (131)** e **Playbook Lido** — ambos carregados via `React.lazy` para manter a tela inicial leve. |

---

## Design System

O RIG alterna entre **Obsidian Midnight** (padrão) e **Porcelana Fria** com contraste alto, bordas finas e tipografia editorial.

### Tokens principais

| Token | Obsidian Midnight (`.dark`) | Porcelana Fria (`:root`) | Uso |
| :--- | :--- | :--- | :--- |
| `--bg` | `#03050a` | `#f4f7fb` | Fundo principal |
| `--bg-subtle` | `#070b14` | `#eaf0f8` | Superfícies secundárias e colunas |
| `--surface` | `#0c111d` | `#ffffff` | Cards e painéis |
| `--surface-elevated` | `#0a0f1a` | `#ffffff` | Modais e drawers |
| `--border` | `#1b263d` | `#d5dfed` | Bordas e divisores |
| `--border-hover` | `#4f6ca3` | `#2563eb` | Foco e hover |
| `--text-hero` | `#f8fafc` | `#060b16` | Títulos e destaque |
| `--text-muted` | `#8a99b3` | `#52637d` | Rótulos e metadados |
| `--badge-bg` / `--badge-text` | `#151f33` / `#dbeafe` | `#e4eefc` / `#1d4ed8` | Badges e contadores |
| `--primary` / `--primary-fg` | `#e2ecff` / `#03050a` | `#0f172a` / `#f8fafc` | Ações principais |

### Tipografia
- **Interface:** `Inter`
- **Títulos narrativos:** `Source Serif 4`
- **Comandos, atalhos e contadores:** `JetBrains Mono` (`tabular-nums`)

---

## Arquitetura & Estrutura

```text
src/
├── data/
│   ├── tools.ts                  # Catálogo tipado (95 ferramentas, 5 fases, 4 missões)
│   ├── motionReferences.ts       # Acervo estruturado com 131 referências de motion
│   └── videoPlaybooks.ts         # Playbooks práticos de produção de vídeo
├── hooks/
│   ├── useCatalog.ts             # Hidratação, persistência e restauração do catálogo
│   ├── useNotifications.ts       # Toasts com dedupe/cleanup e modal de status
│   ├── useOverlay.ts             # Pilha LIFO para Esc/Enter, scroll lock e foco
│   ├── usePulseOnChange.ts       # Animação sutil ao alterar contadores
│   ├── useStack.ts               # Stack do projeto, throttle e persistência
│   └── useTheme.ts               # Tema claro/escuro com View Transitions API
├── lib/
│   ├── hub.ts                    # Helpers, filtros, conflitos de stack e exportação
│   ├── catalog-io.ts             # Importação e exportação JSON do catálogo
│   └── drag.ts                   # Helper compartilhado de drag-and-drop
└── components/
    ├── ToolHub.tsx               # Orquestrador principal + code-splitting (React.lazy)
    ├── HomeBackdrop.tsx          # Fundo Obsidian/Porcelana animado em Motion
    ├── RigMark.tsx               # Marca vetorial do RIG
    ├── home/                     # HomeScreen
    ├── board/                    # BoardHeader
    ├── editor/                   # EditorToolbar, ToolsTab, PhasesTab, MissionsTab, ToolFormModal, useCatalogDraft
    ├── modals/                   # UnsavedDraftModal
    ├── video/                    # MotionReferencesView, VideoPlaybookView
    ├── ui/                       # CliCopyButton, CoreKitBadge, InlineConfirm, KbdKey, StackToggleButton
    └── icons/                    # AnimatedIcons
```

---

## Como Rodar Localmente

```bash
bun install
bun run dev      # servidor de desenvolvimento
bun run build    # checagem de tipos (astro check) + build estático em dist/
bun run preview  # pré-visualiza o build estático gerado
```

---

## Deploy Estático

O projeto usa `output: 'static'` em `astro.config.mjs`, pronto para hospedagem sem servidor:

- **Vercel:** Build Command `bun run build` · Output Directory `dist`
- **Cloudflare Pages:** Build Command `bun run build` · Output Directory `dist`
