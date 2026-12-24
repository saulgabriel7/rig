export type PhaseId =
  | 'planejar-agentes'
  | 'inspiracao-design'
  | 'ui-componentes'
  | 'motion-video-3d'
  | 'voz-revisao-entrega';

export type MissionId =
  | 'landing-saas'
  | 'app-dashboard'
  | 'video-motion'
  | 'agentes-automacao';

export interface SecondaryLink {
  label: string;
  url: string;
}

export interface ToolItem {
  id: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  phase: PhaseId;
  missions: MissionId[];
  tags: string[];
  isCoreKit: boolean;
  primaryUrl: string;
  secondaryLinks?: SecondaryLink[];
  installCmd?: string;
}

export interface PhaseMeta {
  id: PhaseId;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
}

export interface MissionMeta {
  id: MissionId;
  label: string;
  description: string;
}

export const PHASES: PhaseMeta[] = [
  {
    id: 'planejar-agentes',
    order: 1,
    label: '1. Planejar e Agentes',
    shortLabel: 'Planejar',
    description: 'Metodologia, orquestração de agentes, scraping, automação e referências técnicas.',
  },
  {
    id: 'inspiracao-design',
    order: 2,
    label: '2. Inspiração e Design System',
    shortLabel: 'Design',
    description: 'Galerias de telas, direção de arte, DESIGN.md e skills de identidade visual.',
  },
  {
    id: 'ui-componentes',
    order: 3,
    label: '3. UI e Componentes',
    shortLabel: 'UI',
    description: 'Bibliotecas de prompts, design systems, micro-interações, ícones e ativos visuais.',
  },
  {
    id: 'motion-video-3d',
    order: 4,
    label: '4. Motion, Vídeo e 3D',
    shortLabel: 'Motion & 3D',
    description: 'Vídeo em código, geração com IA, animação web, WebGL e simulações 3D.',
  },
  {
    id: 'voz-revisao-entrega',
    order: 5,
    label: '5. Voz, Revisão e Entrega',
    shortLabel: 'Entrega',
    description: 'Clonagem de voz, edição, legendas, auditoria de UI, humanização de copy e vídeo de lançamento.',
  },
];

export const MISSIONS: MissionMeta[] = [
  {
    id: 'landing-saas',
    label: 'Landing Page / SaaS',
    description: 'Referências de alta conversão, DESIGN.md, seções hero, animações e polimento final.',
  },
  {
    id: 'app-dashboard',
    label: 'App Web / Dashboard',
    description: 'Arquitetura, agentes, componentes acessíveis, DevTools MCP e revisão de UI/segurança.',
  },
  {
    id: 'video-motion',
    label: 'Vídeo e Motion',
    description: 'Remotion, vídeo generativo, 3D/WebGL, narração, legendas e entrega final.',
  },
  {
    id: 'agentes-automacao',
    label: 'Agentes e Automação',
    description: 'Orquestradores, MCPs, scraping estruturado, automação de browser e conversão para Markdown.',
  },
];

export const TOOLS: ToolItem[] = [
  // =========================================================================
  // 1. PLANEJAR E AGENTES (22 links agrupados em 19 ferramentas)
  // =========================================================================
  {
    id: 'clew',
    name: 'Clew',
    shortDesc: 'Grafo interativo de pré-requisitos antes de codar.',
    fullDesc:
      'Cria um grafo interativo de dependências ("You Are NOT Dumb, You Just Lack the Prerequisites") para visualizar o caminho exato da fundação até o objetivo final antes de construir algo complexo.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['planejamento', 'dependências', 'estudo'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/miuuyy/Clew',
  },
  {
    id: 'superpowers',
    name: 'Superpowers',
    shortDesc: 'Metodologia completa de engenharia para agentes de código.',
    fullDesc:
      'Metodologia estruturada de engenharia para agentes (Claude Code, Gemini CLI, Cursor, Codex), garantindo planejamento, controle e revisão em etapas.',
    phase: 'planejar-agentes',
    missions: ['landing-saas', 'app-dashboard', 'agentes-automacao'],
    tags: ['agentes', 'metodologia', 'skills'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/obra/superpowers',
  },
  {
    id: 'orca',
    name: 'Orca',
    shortDesc: 'Orquestrador open-source para frotas de agentes de código.',
    fullDesc:
      'Orquestrador open-source para rodar e coordenar frotas de agentes de código no desktop, celular ou servidor remoto.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['agentes', 'orquestração', 'open-source'],
    isCoreKit: true,
    primaryUrl: 'https://orca.dev/',
    secondaryLinks: [
      { label: 'GitHub', url: 'https://github.com/stablyai/orca' },
    ],
  },
  {
    id: 'chrome-devtools-mcp',
    name: 'Chrome DevTools MCP',
    shortDesc: 'Conecta seu agente diretamente ao Chrome DevTools ao vivo.',
    fullDesc:
      'Servidor MCP e CLI oficial que conecta seu agente de código diretamente ao Chrome DevTools ao vivo para inspecionar DOM, rede, console e performance.',
    phase: 'planejar-agentes',
    missions: ['landing-saas', 'app-dashboard', 'agentes-automacao'],
    tags: ['mcp', 'debug', 'browser', 'performance'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/ChromeDevTools/chrome-devtools-mcp',
  },
  {
    id: 'tapflow',
    name: 'Tapflow',
    shortDesc: 'Streaming self-hosted de simuladores iOS e Android com MCP.',
    fullDesc:
      'Streaming self-hosted de simuladores iOS e Android direto no navegador, com suporte a MCP para agentes testarem fluxos mobile.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['mobile', 'mcp', 'simuladores'],
    isCoreKit: true,
    primaryUrl: 'https://www.tapflow.dev/',
    secondaryLinks: [
      {
        label: 'GitHub',
        url: 'https://github.com/jo-duchan/tapflow/blob/main/README.md',
      },
    ],
  },
  {
    id: 'cloudflare-security-audit',
    name: 'Cloudflare Security Audit Skill',
    shortDesc: 'Auditoria de segurança em 6 fases com validação adversarial.',
    fullDesc:
      'Skill de auditoria de segurança em 6 fases com validação adversarial — o agente que valida a vulnerabilidade nunca é o mesmo que a encontrou.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['segurança', 'auditoria', 'skill'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/cloudflare/security-audit-skill',
  },
  {
    id: 'craft-anything',
    name: 'Craft Anything',
    shortDesc: 'Estuda sites, apps ou jogos e guia o agente a recriá-los.',
    fullDesc:
      'Motor open-source que analisa como qualquer site, app ou jogo funciona e orienta o agente a construir sua própria versão.',
    phase: 'planejar-agentes',
    missions: ['landing-saas', 'app-dashboard', 'agentes-automacao'],
    tags: ['engenharia reversa', 'agentes', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/storytold/craft-anything',
  },
  {
    id: 'curso-vibecoding',
    name: 'curso-vibecoding',
    shortDesc: 'Estrutura de repositório e tabela de prompts Executa vs. Revisão.',
    fullDesc:
      'Repositório de referência do curso VibeCoding com organização por README.md, tabela de prompts por tema/modo (Executa vs. Revisão) e prompt para buscar créditos de IA.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['prompts', 'workflow', 'vibecoding'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/soumatheusgomes/curso-vibecoding',
    secondaryLinks: [
      {
        label: 'Prompt original de créditos',
        url: 'https://github.com/soumatheusgomes/curso-vibecoding/blob/main/prompts/dicas/buscar-creditos-de-ia.md',
      },
    ],
  },
  {
    id: 'vibe-coding-toolkit',
    name: 'Vibe Coding Toolkit',
    shortDesc: 'Kit de fluxos e comandos (/brainstorm) para estruturar projetos.',
    fullDesc:
      'Kit de ferramentas e fluxos de Vibe Coding para criar a estrutura do projeto com /brainstorm integrado a Superpowers e Chrome DevTools MCP.',
    phase: 'planejar-agentes',
    missions: ['landing-saas', 'app-dashboard', 'agentes-automacao'],
    tags: ['toolkit', 'brainstorm', 'vibecoding'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/soumatheusgomes/vibe-coding-toolkit/',
  },
  {
    id: 'firecrawl',
    name: 'Firecrawl',
    shortDesc: 'Raspa sites com JS e entrega dados limpos prontos para IA.',
    fullDesc:
      'Baixa todas as páginas de uma URL, renderiza JavaScript e entrega dados estruturados e limpos prontos para LLMs (130k+ estrelas no GitHub).',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['scraping', 'dados', 'open-source'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/firecrawl/firecrawl',
  },
  {
    id: 'crawl4ai',
    name: 'Crawl4AI',
    shortDesc: 'Converte sites em Markdown limpo para LLMs sem API paga.',
    fullDesc:
      'Converte sites em Markdown limpo otimizado para LLMs, rápido, open-source (Apache 2.0) e sem chave de API ou cobrança por página (51k+ estrelas).',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['scraping', 'markdown', 'open-source'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/unclecode/crawl4ai',
  },
  {
    id: 'browser-use',
    name: 'Browser-Use',
    shortDesc: 'Faz a IA operar o navegador como uma pessoa real.',
    fullDesc:
      'Permite que a IA clique, role, faça login, preencha formulários e extraia dados de sites desconhecidos de forma autônoma (95k+ estrelas, licença MIT).',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['browser', 'automação', 'agentes'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/browser-use/browser-use',
  },
  {
    id: 'crawlee',
    name: 'Crawlee',
    shortDesc: 'Framework profissional de scraping com proxies e filas.',
    fullDesc:
      'Framework profissional de scraping da Apify com rotação de proxies, retries automáticos, mascaramento de fingerprint do navegador e filas.',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['scraping', 'apify', 'automação'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/apify/crawlee',
  },
  {
    id: 'scrapy',
    name: 'Scrapy',
    shortDesc: 'Framework industrial em Python para scraping em larga escala.',
    fullDesc:
      'Framework industrial em Python consolidado há mais de 10 anos para raspar milhões de páginas e exportar dados organizados.',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['scraping', 'python', 'dados'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/scrapy/scrapy',
  },
  {
    id: 'markitdown',
    name: 'MarkItDown',
    shortDesc: 'Converte PDFs, Office, HTML e imagens em Markdown para IA.',
    fullDesc:
      'Projeto open-source da Microsoft que converte páginas web, PDFs, arquivos Office, HTML e imagens em Markdown limpo para consumo por LLMs.',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao', 'app-dashboard'],
    tags: ['markdown', 'conversão', 'microsoft'],
    isCoreKit: true,
    primaryUrl: 'https://github.com/microsoft/markitdown',
  },
  {
    id: 'twenty-crm',
    name: 'Twenty CRM',
    shortDesc: 'CRM open-source em TypeScript/React como base full-stack.',
    fullDesc:
      'Alternativa moderna e open-source ao Salesforce/HubSpot em TypeScript e React — excelente referência de arquitetura full-stack ou base pronta para CRM próprio.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard'],
    tags: ['arquitetura', 'crm', 'typescript', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/twentyhq/twenty',
  },
  {
    id: 'gabriel-greco',
    name: 'Gabriel Greco',
    shortDesc: 'Portfólio de automação com IA e coleção de skills práticas.',
    fullDesc:
      'Portfólio de engenharia de dados e automação feito com IA, acompanhado de uma coleção de skills práticas para agentes.',
    phase: 'planejar-agentes',
    missions: ['agentes-automacao'],
    tags: ['portfólio', 'skills', 'automação'],
    isCoreKit: false,
    primaryUrl: 'https://gabrielgreco.com/',
  },
  {
    id: 'libraries-dev',
    name: 'Libraries.dev',
    shortDesc: 'Diretório curado de bibliotecas de desenvolvimento.',
    fullDesc:
      'Diretório centralizado de bibliotecas e ferramentas de desenvolvimento para consulta rápida ao escolher stack.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard'],
    tags: ['diretório', 'bibliotecas', 'stack'],
    isCoreKit: false,
    primaryUrl: 'https://libraries.dev/',
  },
  {
    id: 'central-ebon',
    name: 'Central Ebon',
    shortDesc: 'Hub de materiais de apoio e referências técnicas.',
    fullDesc:
      'Hub curado com materiais de apoio, conteúdos e referências técnicas para projetos.',
    phase: 'planejar-agentes',
    missions: ['app-dashboard', 'agentes-automacao'],
    tags: ['referência', 'hub', 'estudo'],
    isCoreKit: false,
    primaryUrl: 'https://central-conteudo-ebon.vercel.app/conteudo/3/',
  },

  // =========================================================================
  // 2. INSPIRAÇÃO E DESIGN SYSTEM (29 links agrupados em 25 ferramentas)
  // =========================================================================
  {
    id: 'taste-skill',
    name: 'Taste Skill',
    shortDesc: 'Direção de arte baseada em 247 sites curados + auditoria.',
    fullDesc:
      'Direção de arte baseada em 247 sites curados, busca fotos reais com licença aberta (assets.mjs) e audita a tela diretamente no navegador.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['skill', 'direção de arte', 'auditoria'],
    isCoreKit: true,
    primaryUrl: 'https://www.tasteskill.dev/',
    secondaryLinks: [
      { label: 'GitHub', url: 'https://github.com/Leonxlnx/taste-skill' },
    ],
    installCmd: 'npx skills add Leonxlnx/taste-skill',
  },
  {
    id: 'refero-styles',
    name: 'Refero Styles',
    shortDesc: '+2.000 design systems reais em DESIGN.md + MCP.',
    fullDesc:
      'Galeria gratuita com mais de 2.000 design systems de marcas reais traduzidos em arquivos DESIGN.md (cores HEX, tipografia, espaçamentos e regras) + pesquisa em +150k telas e +6k fluxos.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['design system', 'DESIGN.md', 'mcp', 'skill'],
    isCoreKit: true,
    primaryUrl: 'https://styles.refero.design/',
    secondaryLinks: [
      {
        label: 'Refero Skill (GitHub)',
        url: 'https://github.com/referodesign/refero_skill',
      },
      { label: 'MCP Oficial', url: 'https://refero.design/mcp' },
      {
        label: 'MCP Open-Source',
        url: 'https://github.com/fidgetcoding/refero-design-mcp',
      },
    ],
  },
  {
    id: 'logo-design-skill',
    name: 'Logo Design Skill',
    shortDesc: 'Cria logos em SVG com auditoria óptica em Python.',
    fullDesc:
      'Skill que cria logos em SVG com base em 1.400+ referências e scripts Python de auditoria óptica (svg_audit.py), com checkpoint em 16px.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['logo', 'svg', 'identidade', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/kaankiziltug/logo-design-skill',
  },
  {
    id: 'hairline-skills',
    name: 'Hairline Skills',
    shortDesc: 'Ilustrações técnicas interativas em HTML único.',
    fullDesc:
      'Duas skills (hairline-create e hairline-adopt) que criam ilustrações técnicas interativas em um único arquivo HTML sem dependências.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['ilustração', 'html', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://hairline.lucasmarkes.com/skills',
    installCmd: 'npx skills add lucasmarkes/hairline',
  },
  {
    id: 'appllama-skills',
    name: 'Appllama Skills',
    shortDesc: 'Skills de direção visual e DESIGN.md para mobile.',
    fullDesc:
      'Conjunto de skills voltadas para direção visual, identidade e criação de interfaces mobile com padrão consistente.',
    phase: 'inspiracao-design',
    missions: ['app-dashboard'],
    tags: ['mobile', 'design system', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/Appllama/appllama-skills',
  },
  {
    id: 'anatomy-skill',
    name: 'Anatomy Skill',
    shortDesc: 'Ilustrações técnicas isométricas para polimento visual.',
    fullDesc:
      'Skill dedicada à criação de ilustrações técnicas isométricas e detalhamento visual de interfaces e produtos.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['ilustração', 'isométrico', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/wheresryan22/anatomy',
  },
  {
    id: 'ui-skills',
    name: 'UI Skills',
    shortDesc: 'Diretório de skills de UI e design para agentes.',
    fullDesc:
      'Diretório curado de skills de design, interface e acabamento visual prontas para instalar em agentes de código.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['diretório', 'skills', 'ui'],
    isCoreKit: false,
    primaryUrl: 'https://www.ui-skills.com/',
  },
  {
    id: 'hallmark',
    name: 'Hallmark',
    shortDesc: 'Direção visual e acabamento de interfaces com IA.',
    fullDesc:
      'Referência e ferramenta de direção visual e polimento de interfaces usada no fluxo de design para projetos com IA.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['design', 'polimento', 'ui'],
    isCoreKit: false,
    primaryUrl: 'https://www.usehallmark.com/',
  },
  {
    id: 'thread-breeje-anadkat',
    name: 'Thread de Breeje Anadkat',
    shortDesc: 'Loop criativo em 5 passos: referência → IA → Figma.',
    fullDesc:
      'Metodologia de Loop Criativo em 5 Passos: comece com referências visuais (não prompts vazios), trate a primeira saída da IA como rascunho com feedback específico e refine hierarquia e intenção no Figma.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['processo', 'figma', 'referência'],
    isCoreKit: false,
    primaryUrl: 'https://x.com/breejeanadkat/status/2098728218891280716?s=48',
  },
  {
    id: 'mobbin',
    name: 'Mobbin',
    shortDesc: '+500 mil telas reais de apps mobile e web.',
    fullDesc:
      'Maior biblioteca de referência com mais de 500 mil telas reais de aplicativos mobile e web organizadas por fluxos e padrões de UI.',
    phase: 'inspiracao-design',
    missions: ['app-dashboard', 'landing-saas'],
    tags: ['inspiração', 'telas', 'fluxos', 'mobile'],
    isCoreKit: false,
    primaryUrl: 'https://mobbin.com/explore/mobile',
  },
  {
    id: 'screenlane',
    name: 'Screenlane',
    shortDesc: 'Galeria curada de telas e fluxos mobile reais.',
    fullDesc:
      'Galeria curada de telas reais e fluxos de onboarding, checkout e navegação em interfaces mobile.',
    phase: 'inspiracao-design',
    missions: ['app-dashboard'],
    tags: ['inspiração', 'telas', 'mobile'],
    isCoreKit: false,
    primaryUrl: 'https://screenlane.com/',
  },
  {
    id: '60fps-design',
    name: '60fps.design',
    shortDesc: 'Vídeos reais de micro-interações e transições a 60 FPS.',
    fullDesc:
      'Acervo de vídeos reais em alta fluidez (60 FPS) mostrando animações de interface, gestos e micro-interações.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard', 'video-motion'],
    tags: ['inspiração', 'micro-interações', 'animação'],
    isCoreKit: false,
    primaryUrl: 'http://60fps.design',
  },
  {
    id: 'layers-to',
    name: 'Layers.to',
    shortDesc: 'Vitrine de designers com interfaces e transições.',
    fullDesc:
      'Comunidade e vitrine de designers com foco em interfaces modernas, micro-interações e direção visual atual.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['inspiração', 'ui', 'micro-interações'],
    isCoreKit: false,
    primaryUrl: 'https://layers.to/',
  },
  {
    id: 'saaspo',
    name: 'Saaspo',
    shortDesc: 'Curadoria especializada em landing pages de SaaS.',
    fullDesc:
      'Galeria curada de landing pages de SaaS e produtos digitais para referência de estrutura, copy e visual.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'landing page', 'saas'],
    isCoreKit: false,
    primaryUrl: 'https://saaspo.com/',
  },
  {
    id: 'curated-design',
    name: 'Curated.design',
    shortDesc: 'Galeria selecionada de sites e landing pages.',
    fullDesc:
      'Curadoria de sites e landing pages de produtos digitais com foco em tipografia, ritmo visual e layout limpo.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'landing page'],
    isCoreKit: false,
    primaryUrl: 'https://curated.design/',
  },
  {
    id: 'land-book',
    name: 'Land-book',
    shortDesc: 'Coleção de landing pages, portfólios e produtos.',
    fullDesc:
      'Galeria clássica e atualizada de landing pages, portfólios, lojas e páginas de produtos digitais.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'landing page'],
    isCoreKit: false,
    primaryUrl: 'http://land-book.com',
  },
  {
    id: 'insposite',
    name: 'Insposite',
    shortDesc: 'Referências de landing pages e produtos digitais.',
    fullDesc:
      'Diretório visual de landing pages e sites de produtos digitais modernos.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'landing page'],
    isCoreKit: false,
    primaryUrl: 'https://insposite.com/',
  },
  {
    id: 'theinternetdesigns',
    name: 'TheInternetDesigns',
    shortDesc: 'Galeria de sites selecionados para inspiração web.',
    fullDesc:
      'Seleção de sites e landing pages com bom acabamento estético para referência antes de projetar.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'landing page'],
    isCoreKit: false,
    primaryUrl: 'http://theinternetdesigns.com',
  },
  {
    id: 'godly',
    name: 'Godly',
    shortDesc: 'Curadoria de sites cinematográficos e direção de arte.',
    fullDesc:
      'Referência de sites cinematográficos, experiências interativas e direção de arte web de alto impacto.',
    phase: 'inspiracao-design',
    missions: ['landing-saas', 'video-motion'],
    tags: ['inspiração', 'direção de arte', 'cinematográfico'],
    isCoreKit: false,
    primaryUrl: 'https://godly.design/websites/',
  },
  {
    id: 'inspora-design',
    name: 'Inspora.design',
    shortDesc: 'Referências de direção de arte e design web.',
    fullDesc:
      'Galeria de sites cinematográficos e projetos com forte identidade visual e direção de arte.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'direção de arte'],
    isCoreKit: false,
    primaryUrl: 'http://inspora.design',
  },
  {
    id: 'on-design',
    name: 'On.design',
    shortDesc: 'Seleção de sites com direção visual diferenciada.',
    fullDesc:
      'Curadoria de experiências web e sites cinematográficos para buscar referências fora do óbvio.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'direção de arte'],
    isCoreKit: false,
    primaryUrl: 'http://on.design',
  },
  {
    id: 'devault-design',
    name: 'Devault.design',
    shortDesc: 'Galeria de sites cinematográficos e web design.',
    fullDesc:
      'Acervo curado de sites com direção de arte marcante e layouts editoriais modernos.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'direção de arte'],
    isCoreKit: false,
    primaryUrl: 'http://devault.design',
  },
  {
    id: 'supahero',
    name: 'Supahero',
    shortDesc: 'Biblioteca focada exclusivamente em seções Hero.',
    fullDesc:
      'Galeria dedicada a seções Hero de alta qualidade para acertar a primeira dobra da landing page.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'hero', 'seções'],
    isCoreKit: false,
    primaryUrl: 'http://supahero.io',
  },
  {
    id: 'cta-gallery',
    name: 'CTA.gallery',
    shortDesc: 'Galeria dedicada a seções de chamada para ação (CTAs).',
    fullDesc:
      'Referências específicas de blocos de Call to Action (CTA) bem resolvidos visualmente.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'cta', 'seções'],
    isCoreKit: false,
    primaryUrl: 'https://www.cta.gallery/',
  },
  {
    id: 'footer-design',
    name: 'Footer.design',
    shortDesc: 'Coleção especializada em design de rodapés (Footers).',
    fullDesc:
      'Galeria dedicada exclusivamente a rodapés bem estruturados para fechar sites e landing pages com consistência.',
    phase: 'inspiracao-design',
    missions: ['landing-saas'],
    tags: ['inspiração', 'footer', 'seções'],
    isCoreKit: false,
    primaryUrl: 'https://www.footer.design/',
  },

  // =========================================================================
  // 3. UI E COMPONENTES (33 links agrupados em 23 ferramentas)
  // =========================================================================
  {
    id: 'coss-ui',
    name: 'Coss UI',
    shortDesc: 'Design system aberto (Base UI + Tailwind) da equipe Cal.com.',
    fullDesc:
      'Sistema de design aberto da equipe do Cal.com, construído sobre Base UI e Tailwind CSS, com código limpo, moderno e acessível.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['design system', 'base ui', 'tailwind', 'react'],
    isCoreKit: true,
    primaryUrl: 'https://coss.com/ui',
  },
  {
    id: 'kibo-ui',
    name: 'Kibo UI',
    shortDesc: 'Blocos avançados para shadcn: tabelas, upload e inputs de IA.',
    fullDesc:
      'Componentes avançados que o shadcn padrão não traz: tabelas complexas, zonas de drag-and-drop de arquivos e inputs especializados para IA.',
    phase: 'ui-componentes',
    missions: ['app-dashboard', 'landing-saas'],
    tags: ['shadcn', 'componentes', 'react', 'ia'],
    isCoreKit: true,
    primaryUrl: 'https://www.kibo-ui.com/',
  },
  {
    id: 'radix-primitives',
    name: 'Radix Primitives',
    shortDesc: 'Primitivas acessíveis sem estilo para design system próprio.',
    fullDesc:
      'Peças acessíveis de UI sem estilo (unstyled) para aplicar seu próprio design system com total liberdade e acessibilidade nativa.',
    phase: 'ui-componentes',
    missions: ['app-dashboard'],
    tags: ['acessibilidade', 'primitives', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://www.radix-ui.com/primitives',
  },
  {
    id: 'profitize-build',
    name: 'ProfitizeBuild',
    shortDesc: 'Biblioteca PT-BR de prompts de landing pages e seções.',
    fullDesc:
      'Biblioteca brasileira de prompts de landing pages completas, seções e componentes (carrosséis 3D, menus interativos, footers) otimizados para Claude e Codex.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['prompts', 'pt-br', 'landing page'],
    isCoreKit: false,
    primaryUrl: 'https://profitize.com.br/build',
    secondaryLinks: [
      { label: 'Profitize Estúdio', url: 'https://profitize.com.br/' },
    ],
  },
  {
    id: 'scrolltide',
    name: 'Scrolltide',
    shortDesc: '+600 prompts 3D/scroll, +200 componentes UI e +200 shaders.',
    fullDesc:
      'Biblioteca com mais de 600 prompts de sites com 3D e scroll, +200 componentes UI prontos e +200 shaders animados para hero sections (em código, vídeo ou imagem).',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'video-motion'],
    tags: ['prompts', 'componentes', 'shaders', '3d'],
    isCoreKit: false,
    primaryUrl: 'https://www.scrolltide.co/',
    secondaryLinks: [
      { label: 'Componentes UI', url: 'https://www.scrolltide.co/components' },
      { label: 'Shaders Animados', url: 'https://www.scrolltide.co/shaders' },
    ],
  },
  {
    id: 'oversight-supply',
    name: 'Oversight Supply',
    shortDesc: '+192 referências, 51 seções web e kits de vídeo para Claude.',
    fullDesc:
      'Acervo com mais de 192 referências de sites, 51 seções web prontas e kits/skills de vídeo voltados para Claude.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'video-motion'],
    tags: ['templates', 'seções', 'vídeo', 'claude'],
    isCoreKit: false,
    primaryUrl: 'http://supply.madebyoversight.com',
    secondaryLinks: [
      {
        label: '51 Seções Web',
        url: 'http://supply.madebyoversight.com/sections',
      },
      {
        label: 'Kits/Skills de Vídeo',
        url: 'http://supply.madebyoversight.com/videos',
      },
    ],
  },
  {
    id: 'onepromptdesign',
    name: 'OnePromptDesign',
    shortDesc: 'Repositório de prompts focados em design de interface.',
    fullDesc:
      'Repositório dedicado a prompts estruturados para design de interface e páginas web.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['prompts', 'ui'],
    isCoreKit: false,
    primaryUrl: 'http://onepromptdesign.com',
  },
  {
    id: 'prompts-chat',
    name: 'Prompts.chat',
    shortDesc: 'Biblioteca colaborativa de prompts de sistema.',
    fullDesc:
      'Biblioteca colaborativa com prompts de sistema e engenharia de prompts para diferentes cenários de uso.',
    phase: 'ui-componentes',
    missions: ['agentes-automacao', 'app-dashboard'],
    tags: ['prompts', 'sistema'],
    isCoreKit: false,
    primaryUrl: 'https://prompts.chat/prompts',
  },
  {
    id: 'magic-ui',
    name: 'Magic UI',
    shortDesc: '+150 componentes e seções animadas em React e Tailwind.',
    fullDesc:
      'Mais de 150 componentes e seções de landing page open-source já animadas com React, Tailwind CSS e Motion.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['componentes', 'landing page', 'animação', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://magicui.design/',
  },
  {
    id: 'preline-ui',
    name: 'Preline UI',
    shortDesc: '+200 blocos gratuitos em Tailwind CSS puro (sem React).',
    fullDesc:
      'Mais de 200 blocos e componentes gratuitos em Tailwind CSS puro, ideal para Astro e projetos que não exigem React.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['tailwind', 'blocos', 'html'],
    isCoreKit: false,
    primaryUrl: 'https://preline.co/',
  },
  {
    id: 'react-bits',
    name: 'React Bits',
    shortDesc: '+219 textos, fundos e efeitos animados em React com MCP.',
    fullDesc:
      'Mais de 219 textos, fundos e efeitos animados em React prontos para copiar e colar, com suporte a MCP.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['efeitos', 'react', 'mcp', 'animação'],
    isCoreKit: false,
    primaryUrl: 'https://reactbits.dev/',
  },
  {
    id: 'aceternity-ui',
    name: 'Aceternity UI',
    shortDesc: 'Componentes visuais e efeitos de hero de alto impacto.',
    fullDesc:
      'Componentes visuais e efeitos de hero section muito usados em lançamentos tech e páginas de produto.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['hero', 'efeitos', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://ui.aceternity.com/',
  },
  {
    id: 'tactile-ui',
    name: 'Tactile UI',
    shortDesc: 'Componentes estilo hardware (botões físicos, dials) com MCP.',
    fullDesc:
      'Componentes interativos que simulam hardware real (botões físicos, dials, switches), com suporte a MCP (tactileui.dev/mcp).',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['hardware', 'interação', 'mcp'],
    isCoreKit: false,
    primaryUrl: 'https://tactileui.dev/',
  },
  {
    id: 'layro',
    name: 'Layro',
    shortDesc: 'Marketplace React compatível com shadcn + sandbox e MCP.',
    fullDesc:
      'Marketplace gratuito de componentes React revisados por humanos que rodam em sandbox ao vivo antes da instalação, compatível com shadcn e acessível por agentes via MCP (instala código editável direto em components/layro/).',
    phase: 'ui-componentes',
    missions: ['app-dashboard', 'landing-saas'],
    tags: ['shadcn', 'marketplace', 'mcp', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://layro.dev/',
    secondaryLinks: [{ label: 'Endpoint MCP', url: 'https://mcp.layro.dev' }],
    installCmd: 'npx layro-cli mcp',
  },
  {
    id: 'bencho',
    name: 'Bencho',
    shortDesc: '+150 micro-interações React e +145 sons de UI sintetizados.',
    fullDesc:
      'Mais de 150 micro-interações React organizadas por clique, hover e arrastar, além de uma biblioteca com 145 efeitos sonoros de UI sintetizados no navegador.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['micro-interações', 'sons', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://bencho.dev/',
    secondaryLinks: [
      { label: 'Biblioteca de 145 Sons de UI', url: 'https://bencho.dev/sounds' },
    ],
  },
  {
    id: 'movin-design',
    name: 'Movin.design',
    shortDesc: 'Componentes animados, shaders WebGL, easing e MCP.',
    fullDesc:
      'Componentes animados, ícones, shaders em WebGL, editor de curvas de easing e integração direta via MCP.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'video-motion'],
    tags: ['shaders', 'easing', 'mcp', 'animação'],
    isCoreKit: false,
    primaryUrl: 'https://movin.design/',
  },
  {
    id: 'transitions-dev',
    name: 'Transitions.dev',
    shortDesc: '+43 transições de CSS e padrões de movimento prontos.',
    fullDesc:
      'Mais de 43 transições de CSS e padrões de movimento de interface prontos para copiar e adaptar.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['css', 'transições', 'motion'],
    isCoreKit: false,
    primaryUrl: 'https://transitions.dev/',
    secondaryLinks: [
      {
        label: 'GitHub',
        url: 'https://github.com/Jakubantalik/transitions.dev',
      },
    ],
  },
  {
    id: 'dqnamo',
    name: 'dqnamo',
    shortDesc: 'Experimentos táteis de UI (botões físicos, recibo).',
    fullDesc:
      'Experimentos de UI com micro-interações táteis criativas (botões físicos, impressora de recibo) e galeria interativa Kitchen.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['micro-interações', 'experimentos', 'ui'],
    isCoreKit: false,
    primaryUrl: 'https://www.dqnamo.com/',
    secondaryLinks: [
      { label: 'Kitchen', url: 'https://www.dqnamo.com/kitchen' },
    ],
  },
  {
    id: 'zerowing-glass',
    name: 'Zerowing Glass',
    shortDesc: 'Experimentos e efeitos visuais de glassmorphism.',
    fullDesc:
      'Coleção de efeitos visuais de vidro (glassmorphism) e superfícies translúcidas para UI web.',
    phase: 'ui-componentes',
    missions: ['landing-saas'],
    tags: ['glassmorphism', 'efeitos', 'css'],
    isCoreKit: false,
    primaryUrl: 'https://zerowing.in/glass/',
  },
  {
    id: 'lucide-animated',
    name: 'Lucide Animated',
    shortDesc: '+350 ícones React baseados no Lucide animados com Motion.',
    fullDesc:
      'Mais de 350 ícones open-source baseados no pacote Lucide e animados com Motion para React.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['ícones', 'lucide', 'animação', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://lucide-animated.com/',
  },
  {
    id: 'logos-lndev',
    name: 'Logos (lndev)',
    shortDesc: '+15.000 logos em SVG de apps, ferramentas dev e marcas.',
    fullDesc:
      'Diretório rápido com mais de 15.000 logos limpos em SVG de apps, ferramentas de desenvolvimento e marcas tech.',
    phase: 'ui-componentes',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['logos', 'svg', 'ativos'],
    isCoreKit: false,
    primaryUrl: 'https://logos.lndev.me/',
  },
  {
    id: 'bible-strong-avatar-lab',
    name: 'Bible Strong Avatar Lab',
    shortDesc: 'Estúdio de avatares procedurais em SVG (~50 estados).',
    fullDesc:
      'Estúdio no navegador para gerar personagens procedurais em SVG com ~50 estados animados e exportação pronta para React e React Native.',
    phase: 'ui-componentes',
    missions: ['app-dashboard', 'video-motion'],
    tags: ['avatares', 'svg', 'react'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/smontlouis/bible-strong-avatar-lab',
  },
  {
    id: 'swarm-rebuild',
    name: 'Swarm Rebuild',
    shortDesc: 'Extensão Chrome que reconstrói páginas com cursores.',
    fullDesc:
      'Extensão para Chrome e demo viral que apaga qualquer página ao vivo e a reconstrói com um enxame de cursores multiplayer e som mecânico.',
    phase: 'ui-componentes',
    missions: ['video-motion'],
    tags: ['chrome', 'demo', 'interação'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/DhvanilPatel/swarm-cursors',
    secondaryLinks: [
      {
        label: 'Chrome Web Store',
        url: 'https://chromewebstore.google.com/detail/swarm-rebuild/diaeaocnhdhbknkbfbnkjikfcgokainm?pli=1',
      },
    ],
  },

  // =========================================================================
  // 4. MOTION, VÍDEO E 3D (32 links agrupados em 25 ferramentas)
  // =========================================================================
  {
    id: 'remotion',
    name: 'Remotion',
    shortDesc: 'Motor de vídeo em React + pacote oficial de Agent Skills.',
    fullDesc:
      'Motor de vídeo React onde componentes viram frames renderizáveis, acompanhado do pacote oficial Remotion Agent Skills (/remotion-best-practices, /remotion-create, /remotion-markup, /remotion-studio, /remotion-render, /remotion-captions, /remotion-maps, /remotion-elements e /remotion-saas).',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['vídeo', 'react', 'skills', 'código'],
    isCoreKit: true,
    primaryUrl: 'http://github.com/remotion-dev/remotion',
    secondaryLinks: [
      {
        label: 'Remotion Agent Skills (GitHub)',
        url: 'https://github.com/remotion-dev/skills',
      },
    ],
    installCmd: 'npx skills add remotion-dev/skills',
  },
  {
    id: 'hyperframes-studio',
    name: 'HyperFrames Studio',
    shortDesc: 'Editor visual + CLI onde o agente cria vídeos em HTML.',
    fullDesc:
      'Editor visual e CLI onde o agente gera vídeos em HTML/código e você ajusta a timeline visualmente no app desktop.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['vídeo', 'html', 'timeline'],
    isCoreKit: false,
    primaryUrl: 'https://hyperframes.studio/',
    secondaryLinks: [
      { label: 'App Desktop', url: 'https://hyperframes.heygen.com/studio-app' },
    ],
  },
  {
    id: 'bloop',
    name: 'Bloop',
    shortDesc: 'Prints e vídeos viram loops animados (2K 60 FPS).',
    fullDesc:
      'Transforma prints e vídeos de telas em animações em loop (Cover Flow, Bento Motion, Isometric) exportadas em até 2K a 60 FPS sem editor de vídeo.',
    phase: 'motion-video-3d',
    missions: ['video-motion', 'landing-saas'],
    tags: ['vídeo', 'showcase', 'loop'],
    isCoreKit: false,
    primaryUrl: 'https://bloop.wtf/en/templates',
  },
  {
    id: 'awesome-opus-5-5-videos',
    name: 'Awesome Opus 5.5 Videos',
    shortDesc: '703 prompts de vídeos em código + 418 remakes no Skillry.',
    fullDesc:
      'Galeria curada com 703 prompts de vídeos feitos em código (HTML, Canvas, SVG, Three.js, GSAP e GLSL) e 418 remakes ao vivo lado a lado no Skillry.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['prompts', 'vídeo', 'canvas', 'glsl'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/yihui-dev/awesome-opus5-5-videos',
    secondaryLinks: [
      { label: 'Skillry (Remakes ao vivo)', url: 'https://skillry.dev/ai-videos/opus-5-5' },
    ],
  },
  {
    id: 'prompt-motion',
    name: 'Prompt-Motion',
    shortDesc: '~230 vídeos de motion com prompts e skills estruturados.',
    fullDesc:
      'Coleção com cerca de 230 vídeos de motion gerados por IA acompanhados dos prompts estruturados ou skills que os criaram.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['prompts', 'motion', 'referência'],
    isCoreKit: false,
    primaryUrl: 'https://prompt-motion.com/',
  },
  {
    id: 'google-flow',
    name: 'Google Flow (Veo 3.1)',
    shortDesc: 'Estúdio criativo do Google com Veo 3.1, Imagen 4 e Scenebuilder.',
    fullDesc:
      'Estúdio criativo do Google com Veo 3.1 (áudio nativo), Imagen 4, Nano Banana Pro e Gemini. Controla consistência com Ingredients (@personagem, @produto), Start/End Frames, movimentos de câmera e timeline no Scenebuilder.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['vídeo generativo', 'veo', 'google'],
    isCoreKit: false,
    primaryUrl: 'https://flow.google.com/',
    secondaryLinks: [
      { label: 'Veo 3.1 (DeepMind)', url: 'https://deepmind.google/models/veo/' },
    ],
  },
  {
    id: 'motion-canvas',
    name: 'Motion Canvas',
    shortDesc: 'Animações vetoriais explicativas em TypeScript com preview.',
    fullDesc:
      'Biblioteca TypeScript baseada em geradores + editor com preview em tempo real, ideal para animações vetoriais explicativas sincronizadas com narração.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['typescript', 'animação', 'vetorial'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/motion-canvas/motion-canvas',
  },
  {
    id: 'gsap',
    name: 'GSAP',
    shortDesc: 'Padrão ouro para animações de scroll e timelines web.',
    fullDesc:
      'Biblioteca padrão ouro para animações de scroll, timelines complexas e coreografias de alta performance na web.',
    phase: 'motion-video-3d',
    missions: ['landing-saas', 'video-motion'],
    tags: ['animação', 'scroll', 'javascript'],
    isCoreKit: false,
    primaryUrl: 'https://gsap.com/',
  },
  {
    id: 'motion-dev',
    name: 'Motion',
    shortDesc: 'Biblioteca referência para animações em React e Web.',
    fullDesc:
      'Padrão ouro para animações fluidas, layout transitions e micro-interações em React e JavaScript.',
    phase: 'motion-video-3d',
    missions: ['landing-saas', 'app-dashboard', 'video-motion'],
    tags: ['animação', 'react', 'micro-interações'],
    isCoreKit: false,
    primaryUrl: 'https://motion.dev/',
    secondaryLinks: [
      { label: 'GitHub', url: 'https://github.com/motiondivision/motion' },
    ],
  },
  {
    id: 'anime-js',
    name: 'Anime.js',
    shortDesc: 'Coreografia leve de timelines em JavaScript.',
    fullDesc:
      'Engine leve e versátil para coreografar timelines de animação em DOM, SVG e objetos JavaScript.',
    phase: 'motion-video-3d',
    missions: ['landing-saas', 'video-motion'],
    tags: ['animação', 'javascript', 'timeline'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/juliangarnier/anime',
  },
  {
    id: 'mo-js',
    name: 'mo.js',
    shortDesc: 'Explosões de formas e efeitos de motion graphics.',
    fullDesc:
      'Biblioteca de motion graphics para web especializada em explosões de formas geométricas e efeitos visuais.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['motion graphics', 'svg', 'javascript'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/mojs/mojs',
  },
  {
    id: 'theatre-js',
    name: 'Theatre.js',
    shortDesc: 'Edição visual de keyframes sobre Three.js ou DOM.',
    fullDesc:
      'Editor visual de keyframes e curvas de animação integrado diretamente em projetos Three.js ou DOM.',
    phase: 'motion-video-3d',
    missions: ['video-motion', 'landing-saas'],
    tags: ['keyframes', 'threejs', 'animação'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/theatre-js/theatre',
  },
  {
    id: 'two-js',
    name: 'Two.js',
    shortDesc: 'Cenas vetoriais 2D animadas na web.',
    fullDesc:
      'API de desenho 2D agnóstica a renderizador (SVG, Canvas, WebGL) para cenas vetoriais animadas.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['2d', 'vetorial', 'canvas'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/jonobr1/two.js',
  },
  {
    id: 'd3',
    name: 'D3',
    shortDesc: 'Gráficos e visualizações animadas baseadas em dados.',
    fullDesc:
      'Biblioteca padrão para visualizações de dados customizadas, mapas e gráficos interativos animados na web.',
    phase: 'motion-video-3d',
    missions: ['app-dashboard', 'video-motion'],
    tags: ['dados', 'gráficos', 'svg'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/d3/d3',
  },
  {
    id: 'opentoonz',
    name: 'OpenToonz',
    shortDesc: 'Animação tradicional 2D de personagens desenhados à mão.',
    fullDesc:
      'Software open-source de produção para animação tradicional 2D quadro a quadro.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['2d', 'animação tradicional', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/opentoonz/opentoonz',
  },
  {
    id: 'react-motion',
    name: 'React Motion',
    shortDesc: 'Animações baseadas em física de mola para React.',
    fullDesc:
      'Biblioteca de animação baseada em física de mola (spring physics) para componentes React.',
    phase: 'motion-video-3d',
    missions: ['app-dashboard'],
    tags: ['react', 'spring physics', 'animação'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/chenglou/react-motion',
  },
  {
    id: 'three-js',
    name: 'Three.js',
    shortDesc: 'Biblioteca principal para cenas 3D e WebGL no navegador.',
    fullDesc:
      'Engine referência para gráficos 3D em tempo real no navegador usando WebGL e WebGPU.',
    phase: 'motion-video-3d',
    missions: ['landing-saas', 'video-motion'],
    tags: ['3d', 'webgl', 'javascript'],
    isCoreKit: false,
    primaryUrl: 'https://threejs.org/',
    secondaryLinks: [
      { label: 'GitHub', url: 'http://github.com/mrdoob/three.js' },
    ],
  },
  {
    id: 'drei',
    name: 'Drei',
    shortDesc: 'Câmeras, materiais e helpers prontos para React Three Fiber.',
    fullDesc:
      'Coleção essencial de helpers, câmeras, controles e materiais prontos para acelerar cenas 3D em React Three Fiber.',
    phase: 'motion-video-3d',
    missions: ['landing-saas', 'video-motion'],
    tags: ['3d', 'react', 'threejs'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/pmndrs/drei',
  },
  {
    id: 'babylon-js',
    name: 'Babylon.js',
    shortDesc: 'Engine completa de renderização 3D em tempo real para web.',
    fullDesc:
      'Framework 3D completo em TypeScript/JavaScript com física, iluminação avançada e ferramentas para experiências web interativas.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['3d', 'webgl', 'engine'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/BabylonJS/Babylon.js',
  },
  {
    id: 'spark-3d',
    name: 'Spark',
    shortDesc: 'Renderização 3D realista via Gaussian Splatting.',
    fullDesc:
      'Biblioteca voltada para renderização 3D fotorrealista no navegador usando Gaussian Splatting.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['3d', 'gaussian splatting', 'webgl'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/sparkjsdev/spark',
  },
  {
    id: 'cables-gl',
    name: 'cables.gl',
    shortDesc: 'Cenas visuais WebGL criadas com programação por nós.',
    fullDesc:
      'Ferramenta visual baseada em nós para criar experiências interativas, visuais generativos e cenas WebGL.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['webgl', 'nós', 'generativo'],
    isCoreKit: false,
    primaryUrl: 'http://cables.gl',
    secondaryLinks: [
      {
        label: 'GitHub (Desktop)',
        url: 'http://github.com/cables-gl/cables_electron',
      },
    ],
  },
  {
    id: 'taichi',
    name: 'Taichi',
    shortDesc: 'Simulações de física de alto desempenho aceleradas por GPU.',
    fullDesc:
      'Linguagem e framework embutido em Python para simulações de física, partículas e computação gráfica acelerada em GPU.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['física', 'gpu', 'simulação'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/taichi-dev/taichi',
  },
  {
    id: 'splishsplash',
    name: 'SPlisHSPlasH',
    shortDesc: 'Simulação open-source de fluidos, espuma e respingos.',
    fullDesc:
      'Biblioteca open-source especializada em simulação física realista de fluidos, espuma e respingos.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['fluidos', 'simulação', '3d'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/InteractiveComputerGraphics/SPlisHSPlasH',
  },
  {
    id: 'custom-shader-material',
    name: 'Custom Shader Material',
    shortDesc: 'Shaders customizados mantendo iluminação nativa do Three.js.',
    fullDesc:
      'Extensão que permite estender materiais padrão do Three.js com shaders customizados preservando iluminação e sombras nativas.',
    phase: 'motion-video-3d',
    missions: ['video-motion', 'landing-saas'],
    tags: ['shaders', 'threejs', 'glsl'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/FarazzShaikh/THREE-CustomShaderMaterial',
  },
  {
    id: 'blender',
    name: 'Blender',
    shortDesc: 'Suíte 3D open-source completa para modelagem e render.',
    fullDesc:
      'Suíte open-source completa para modelagem 3D, rigging, shaders, simulação e renderização profissional.',
    phase: 'motion-video-3d',
    missions: ['video-motion'],
    tags: ['3d', 'render', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/blender/blender',
  },

  // =========================================================================
  // 5. VOZ, REVISÃO E ENTREGA (21 links agrupados em 17 ferramentas)
  // =========================================================================
  {
    id: 'voicestudio',
    name: 'VoiceStudio',
    shortDesc: 'Alternativa open-source local ao ElevenLabs para voz.',
    fullDesc:
      'Alternativa open-source e local ao ElevenLabs para clonagem de voz, dublagem e transcrição.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['voz', 'clonagem', 'dublagem', 'open-source'],
    isCoreKit: true,
    primaryUrl: 'https://voicestudio.sh/',
    secondaryLinks: [
      { label: 'GitHub', url: 'https://github.com/debpalash/voicestudio' },
    ],
  },
  {
    id: 'checklist-design',
    name: 'Checklist Design',
    shortDesc: 'Auditoria de UI/UX com 112 checklists oficiais locais.',
    fullDesc:
      'Revisão de UI/UX baseada em 112 checklists oficiais embutidos localmente (funciona com print, URL ao vivo ou Figma MCP lendo tokens e variantes), com modo /checklist-design audit.',
    phase: 'voz-revisao-entrega',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['auditoria', 'ui/ux', 'skill', 'figma'],
    isCoreKit: false,
    primaryUrl: 'https://www.checklist.design/skill',
    secondaryLinks: [
      { label: 'GitHub', url: 'https://github.com/Checklist-Design/skills' },
    ],
    installCmd: 'npx skills add checklist-design/skills',
  },
  {
    id: 'web-design-guidelines-vercel',
    name: 'Web Design Guidelines (Vercel)',
    shortDesc: 'Skills oficiais da Vercel para diretrizes e revisão web.',
    fullDesc:
      'Conjunto de agent skills da Vercel com diretrizes de web design, acessibilidade e auditoria de interface antes do deploy.',
    phase: 'voz-revisao-entrega',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['auditoria', 'vercel', 'skill', 'performance'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/vercel-labs/agent-skills',
  },
  {
    id: 'impeccable',
    name: 'Impeccable',
    shortDesc: 'Skill de polimento visual e qualidade final de interfaces.',
    fullDesc:
      'Referência e skill para revisão final de qualidade visual, contraste, espaçamento e acabamento de web apps.',
    phase: 'voz-revisao-entrega',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['polimento', 'revisão', 'ui'],
    isCoreKit: false,
    primaryUrl: 'https://impeccable.style/',
  },
  {
    id: 'humanizer-skill',
    name: 'Humanizer Skill',
    shortDesc: 'Detector e humanizador local de textos de IA (55 padrões).',
    fullDesc:
      'Detector e humanizador local de textos gerados por IA com 55 padrões mapeados e 5 vozes para deixar a copy natural antes de publicar.',
    phase: 'voz-revisao-entrega',
    missions: ['landing-saas', 'app-dashboard'],
    tags: ['copy', 'escrita', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/Aboudjem/humanizer-skill',
    secondaryLinks: [
      {
        label: 'ui-skills.com',
        url: 'https://www.ui-skills.com/skills/aboudjem/humanizer',
      },
    ],
  },
  {
    id: 'brag-skill',
    name: 'Brag Skill',
    shortDesc: 'Transforma o projeto em vídeo curto de lançamento (/brag).',
    fullDesc:
      'Skill que transforma o projeto recém-criado em um vídeo curto de lançamento pronto para divulgação com um único comando (/brag).',
    phase: 'voz-revisao-entrega',
    missions: ['landing-saas', 'video-motion'],
    tags: ['lançamento', 'vídeo', 'skill'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/latent-spaces/brag',
    secondaryLinks: [
      {
        label: 'ui-skills.com',
        url: 'https://www.ui-skills.com/skills/latent-spaces/brag',
      },
    ],
  },
  {
    id: 'qwen3-tts',
    name: 'Qwen3-TTS',
    shortDesc: 'Modelo open-source para narrações de voz expressivas.',
    fullDesc:
      'Modelo open-source de text-to-speech voltado para narrações de voz naturais e expressivas.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['tts', 'voz', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/QwenLM/Qwen3-TTS',
  },
  {
    id: 'audacity',
    name: 'Audacity',
    shortDesc: 'Limpeza de ruído e mixagem de áudio open-source.',
    fullDesc:
      'Editor de áudio open-source para limpeza de ruído, tratamento de voz e mixagem.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['áudio', 'mixagem', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/audacity/audacity',
  },
  {
    id: 'subtitle-edit',
    name: 'Subtitle Edit',
    shortDesc: 'Edição e temporização precisa de legendas.',
    fullDesc:
      'Ferramenta open-source para criação, sincronização e temporização precisa de legendas.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['legendas', 'vídeo', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/SubtitleEdit/subtitleedit',
  },
  {
    id: 'auto-editor',
    name: 'Auto-Editor',
    shortDesc: 'Cortes automáticos de silêncio em vídeos e áudios.',
    fullDesc:
      'Ferramenta CLI open-source que detecta e corta automaticamente silêncios e pausas em vídeos e gravações.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['edição', 'cortes', 'cli'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/WyattBlue/auto-editor',
  },
  {
    id: 'rife',
    name: 'RIFE',
    shortDesc: 'Interpolação de frames por IA para slow motion fluido.',
    fullDesc:
      'Modelo de interpolação de frames em tempo real para aumentar FPS e criar slow motion suave em vídeos.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['vídeo', 'fps', 'ia'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/hzwer/ECCV2022-RIFE',
  },
  {
    id: 'obs-studio',
    name: 'OBS Studio',
    shortDesc: 'Captura de tela limpa e gravação open-source.',
    fullDesc:
      'Software open-source padrão para gravação de tela em alta qualidade, demos de produto e streaming.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['gravação', 'demo', 'open-source'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/obsproject/obs-studio',
  },
  {
    id: 'ffmpeg',
    name: 'FFmpeg',
    shortDesc: 'Codificação, conversão, compressão e entrega final.',
    fullDesc:
      'Ferramenta essencial de linha de comando para converter, comprimir, recortar e finalizar arquivos de vídeo e áudio.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion', 'agentes-automacao'],
    tags: ['vídeo', 'áudio', 'cli', 'entrega'],
    isCoreKit: false,
    primaryUrl: 'http://github.com/FFmpeg/FFmpeg',
  },
  {
    id: 'editonny',
    name: 'Editonny',
    shortDesc: 'Skill /editonny de edição local de vídeo por conversa.',
    fullDesc:
      'Skill /editonny ($editonny no Codex) de edição local de vídeo por conversa: corta pausas pela forma de onda, gera legendas com OCR local, reenquadra (9:16, 16:9, 1:1) e insere 145 cenas de motion antes de renderizar o MP4 final.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['edição', 'skill', 'vídeo', 'legendas'],
    isCoreKit: false,
    primaryUrl: 'https://github.com/soumatheusgomes/editonny',
  },
  {
    id: 'multiply-sound',
    name: 'Multiply Sound',
    shortDesc: 'Acervo de sound design tonal no tom da música.',
    fullDesc:
      'Biblioteca de sound design tonal afinado no tom da trilha para dar acabamento cinematográfico em vídeos e demos.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['sound design', 'áudio', 'acervo'],
    isCoreKit: false,
    primaryUrl: 'https://multiplysound.com/',
  },
  {
    id: 'afterflix',
    name: 'Afterflix',
    shortDesc: 'Acervo de recursos e templates para edição de vídeo.',
    fullDesc:
      'Coleção de templates, transições e recursos visuais para finalização de vídeo.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion'],
    tags: ['templates', 'vídeo', 'edição'],
    isCoreKit: false,
    primaryUrl: 'https://www.afterflix.com/',
  },
  {
    id: 'youmotion',
    name: 'YouMotion',
    shortDesc: 'Templates de vídeo com estética de UI e Liquid Glass.',
    fullDesc:
      'Templates de vídeo modernos focados em estética de interface e efeitos Liquid Glass para lançamentos e demos.',
    phase: 'voz-revisao-entrega',
    missions: ['video-motion', 'landing-saas'],
    tags: ['templates', 'liquid glass', 'vídeo'],
    isCoreKit: false,
    primaryUrl: 'https://youmotion.com/video-templates/liquid-glass-opener-820335',
  },
];