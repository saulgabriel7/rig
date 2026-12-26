import {
  PHASES,
  type SecondaryLink,
} from '@/data/tools';

export interface EditablePhase {
  id: string;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
}

export interface EditableMission {
  id: string;
  label: string;
  description: string;
}

export interface EditableTool {
  id: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  phase: string;
  missions: string[];
  tags: string[];
  isCoreKit: boolean;
  primaryUrl: string;
  secondaryLinks?: SecondaryLink[];
  installCmd?: string;
  exclusiveGroup?: string;
  usageNote?: string;
}

export interface StackConflict {
  group: string;
  label: string;
  tools: EditableTool[];
}

const EXCLUSIVE_GROUP_LABELS: Record<string, string> = {
  'visual-direction': 'Direção visual conflitante',
};

export function getStackConflicts(tools: EditableTool[]): StackConflict[] {
  const groups = new Map<string, EditableTool[]>();
  for (const tool of tools) {
    const group = tool.exclusiveGroup?.trim();
    if (!group) continue;
    const list = groups.get(group);
    if (list) list.push(tool);
    else groups.set(group, [tool]);
  }
  const conflicts: StackConflict[] = [];
  for (const [group, list] of groups.entries()) {
    if (list.length < 2) continue;
    conflicts.push({
      group,
      label: EXCLUSIVE_GROUP_LABELS[group] ?? `Grupo exclusivo (${group})`,
      tools: list,
    });
  }
  return conflicts;
}

export function formatToolNamesPt(tools: EditableTool[]): string {
  const names = tools.map((t) => t.name);
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} e ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

export interface CatalogData {
  tools: EditableTool[];
  phases: EditablePhase[];
  missions: EditableMission[];
}

export type FilterMode = string;
export type ViewMode = 'kanban' | 'list' | 'manage';
export type ThemeMode = 'light' | 'dark';

export const STORAGE_KEYS = {
  theme: 'rig-theme',
  stack: 'rig-project-stack',
  view: 'rig-view-mode',
  catalog: 'rig-custom-catalog',
} as const;

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function slugify(value: string): string {
  const base = normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'item';
}

export function generateUniqueId(base: string, existingIds: Set<string>): string {
  const slug = slugify(base);
  if (!existingIds.has(slug)) return slug;
  let counter = 2;
  while (existingIds.has(`${slug}-${counter}`)) {
    counter += 1;
  }
  return `${slug}-${counter}`;
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getPhaseMeta(
  phaseId: string,
  phases: EditablePhase[] = PHASES,
): EditablePhase {
  return (
    phases.find((phase) => phase.id === phaseId) ??
    phases[0] ?? {
      id: phaseId,
      order: 1,
      label: 'Sem fase',
      shortLabel: 'Geral',
      description: '',
    }
  );
}

export function getDomainLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

export function inferLinkType(label: string, url: string): string {
  const lowerLabel = normalizeText(label);
  const lowerUrl = url.toLowerCase();

  if (lowerLabel.includes('github') || lowerUrl.includes('github.com')) return 'GitHub';
  if (lowerLabel.includes('mcp')) return 'MCP';
  if (lowerLabel.includes('chrome') || lowerUrl.includes('chromewebstore.google.com')) {
    return 'Chrome Web Store';
  }
  if (lowerLabel.includes('desktop') || lowerLabel.includes('app')) return 'App Desktop';
  if (lowerLabel.includes('skill')) return 'Skill';
  return 'Link';
}

export function getGroupedToolLinks(tool: EditableTool): {
  label: string;
  url: string;
  badge: string;
  isPrimary: boolean;
}[] {
  const seen = new Set<string>();
  const primaryNorm = tool.primaryUrl.replace(/\/$/, '').toLowerCase();
  seen.add(primaryNorm);

  const primaryBadge = inferLinkType('', tool.primaryUrl);
  const primaryLabel =
    primaryBadge === 'GitHub'
      ? 'Repositório GitHub'
      : primaryBadge === 'Link'
        ? 'Site oficial'
        : primaryBadge;

  const links = [
    {
      label: primaryLabel,
      url: tool.primaryUrl,
      badge: primaryBadge === 'Link' ? 'Oficial' : primaryBadge,
      isPrimary: true,
    },
  ];

  for (const secondary of tool.secondaryLinks ?? []) {
    const norm = secondary.url.replace(/\/$/, '').toLowerCase();
    if (seen.has(norm)) continue;
    seen.add(norm);
    links.push({
      label: secondary.label,
      url: secondary.url,
      badge: inferLinkType(secondary.label, secondary.url),
      isPrimary: false,
    });
  }

  return links;
}

export function matchesToolSearch(
  tool: EditableTool,
  rawQuery: string,
  phases: EditablePhase[] = PHASES,
): boolean {
  const query = normalizeText(rawQuery);
  if (!query) return true;

  const phase = getPhaseMeta(tool.phase, phases);
  const haystack = normalizeText(
    [
      tool.name,
      tool.shortDesc,
      tool.fullDesc,
      phase.label,
      phase.shortLabel,
      ...tool.tags,
      tool.isCoreKit ? 'kit principal core essencial' : '',
      tool.installCmd ?? '',
      tool.usageNote ?? '',
    ].join(' '),
  );

  const terms = query.split(/\s+/).filter(Boolean);
  return terms.every((term) => haystack.includes(term));
}

export function matchesFilterMode(tool: EditableTool, filter: FilterMode): boolean {
  if (filter === 'all') return true;
  if (filter === 'core-kit') return tool.isCoreKit;
  return tool.missions.includes(filter);
}

export function buildStackMarkdown(
  tools: EditableTool[],
  projectLabel?: string,
  phases: EditablePhase[] = PHASES,
): string {
  const header = projectLabel?.trim()
    ? `# Stack do projeto — ${projectLabel.trim()}`
    : '# Stack deste projeto';

  const byPhase = new Map<string, EditableTool[]>();
  for (const phase of phases) {
    byPhase.set(phase.id, []);
  }
  for (const tool of tools) {
    const bucket = byPhase.get(tool.phase);
    if (bucket) {
      bucket.push(tool);
    } else if (phases[0]) {
      byPhase.get(phases[0].id)?.push(tool);
    }
  }

  const sections: string[] = [header, ''];

  for (const phase of phases) {
    const items = byPhase.get(phase.id) ?? [];
    if (items.length === 0) continue;

    sections.push(`## ${phase.label}`);
    for (const tool of items) {
      const coreTag = tool.isCoreKit ? ' _(Kit principal)_' : '';
      sections.push(`- **${tool.name}**${coreTag} — ${tool.shortDesc}`);
      sections.push(`  - Link: ${tool.primaryUrl}`);
      for (const sec of tool.secondaryLinks ?? []) {
        sections.push(`  - ${sec.label}: ${sec.url}`);
      }
      if (tool.installCmd) {
        sections.push(`  - Instalar: \`${tool.installCmd}\``);
      }
    }
    sections.push('');
  }

  const installCommands = tools
    .map((tool) => tool.installCmd)
    .filter((cmd): cmd is string => Boolean(cmd));

  if (installCommands.length > 0) {
    sections.push('## Comandos rápidos');
    sections.push('```bash');
    for (const cmd of installCommands) {
      sections.push(cmd);
    }
    sections.push('```');
  }

  return sections.join('\n').trim();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export type StackExportFormat = 'markdown' | 'prompt' | 'commands';

export function buildStackPrompt(
  tools: EditableTool[],
  projectLabel?: string,
  phases: EditablePhase[] = PHASES,
): string {
  const title = projectLabel?.trim()
    ? `para o projeto "${projectLabel.trim()}"`
    : 'para este projeto';

  const lines: string[] = [
    `Use a stack abaixo como base de ferramentas, referências e skills ${title}:`,
    '',
  ];

  const byPhase = new Map<string, EditableTool[]>();
  for (const phase of phases) {
    byPhase.set(phase.id, []);
  }
  for (const tool of tools) {
    const bucket = byPhase.get(tool.phase);
    if (bucket) {
      bucket.push(tool);
    } else if (phases[0]) {
      byPhase.get(phases[0].id)?.push(tool);
    }
  }

  for (const phase of phases) {
    const items = byPhase.get(phase.id) ?? [];
    if (items.length === 0) continue;

    lines.push(`[${phase.label}]`);
    for (const tool of items) {
      lines.push(`- ${tool.name}: ${tool.shortDesc} (${tool.primaryUrl})`);
      if (tool.installCmd) {
        lines.push(`  Instalação: ${tool.installCmd}`);
      }
    }
    lines.push('');
  }

  lines.push(
    'Priorize estas ferramentas, bibliotecas e skills antes de sugerir alternativas externas.',
  );

  return lines.join('\n').trim();
}

export function buildStackCommands(
  tools: EditableTool[],
  projectLabel?: string,
): string {
  const commands = tools
    .filter((tool): tool is EditableTool & { installCmd: string } => Boolean(tool.installCmd))
    .map((tool) => `# ${tool.name}\n${tool.installCmd}`);

  if (commands.length === 0) {
    return '# Nenhuma ferramenta selecionada possui comando de instalação rápida (npx/CLI).';
  }

  const header = projectLabel?.trim()
    ? `# Comandos de instalação — ${projectLabel.trim()}`
    : '# Comandos de instalação da stack';

  return [header, '', ...commands].join('\n').trim();
}

export function buildStackExport(
  tools: EditableTool[],
  format: StackExportFormat,
  projectLabel?: string,
  phases: EditablePhase[] = PHASES,
): string {
  if (format === 'prompt') return buildStackPrompt(tools, projectLabel, phases);
  if (format === 'commands') return buildStackCommands(tools, projectLabel);
  return buildStackMarkdown(tools, projectLabel, phases);
}

export function validateCatalogData(raw: unknown): CatalogData | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (
    !Array.isArray(candidate.phases) ||
    !Array.isArray(candidate.missions) ||
    !Array.isArray(candidate.tools)
  ) {
    return null;
  }

  const phases: EditablePhase[] = [];
  const phaseIds = new Set<string>();
  for (let i = 0; i < candidate.phases.length; i++) {
    const p = candidate.phases[i] as Record<string, unknown> | null;
    if (!p || typeof p.id !== 'string' || typeof p.label !== 'string') return null;
    const id = p.id.trim();
    if (!id || phaseIds.has(id)) continue;
    phaseIds.add(id);
    phases.push({
      id,
      order: typeof p.order === 'number' ? p.order : i + 1,
      label: p.label.trim(),
      shortLabel: typeof p.shortLabel === 'string' && p.shortLabel.trim() ? p.shortLabel.trim() : p.label.trim(),
      description: typeof p.description === 'string' ? p.description.trim() : '',
    });
  }
  if (phases.length === 0) return null;

  phases.sort((a, b) => a.order - b.order);
  const normalizedPhases = phases.map((phase, idx) => ({ ...phase, order: idx + 1 }));
  const firstPhaseId = normalizedPhases[0].id;

  const missions: EditableMission[] = [];
  const missionIds = new Set<string>();
  for (const rawMission of candidate.missions) {
    const m = rawMission as Record<string, unknown> | null;
    if (!m || typeof m.id !== 'string' || typeof m.label !== 'string') return null;
    const id = m.id.trim();
    if (!id || missionIds.has(id)) continue;
    missionIds.add(id);
    missions.push({
      id,
      label: m.label.trim(),
      description: typeof m.description === 'string' ? m.description.trim() : '',
    });
  }

  const tools: EditableTool[] = [];
  const toolIds = new Set<string>();
  for (const rawTool of candidate.tools) {
    const t = rawTool as Record<string, unknown> | null;
    if (
      !t ||
      typeof t.id !== 'string' ||
      typeof t.name !== 'string' ||
      typeof t.primaryUrl !== 'string'
    ) {
      return null;
    }
    const id = t.id.trim();
    if (!id || toolIds.has(id)) continue;
    toolIds.add(id);

    const phaseId = typeof t.phase === 'string' && phaseIds.has(t.phase) ? t.phase : firstPhaseId;
    const toolMissions = Array.isArray(t.missions)
      ? t.missions.filter((id): id is string => typeof id === 'string' && missionIds.has(id))
      : [];
    const tags = Array.isArray(t.tags)
      ? t.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0).map((s) => s.trim())
      : [];
    const secondaryLinks = Array.isArray(t.secondaryLinks)
      ? t.secondaryLinks
          .filter(
            (link): link is { label: string; url: string } =>
              Boolean(
                link &&
                  typeof link === 'object' &&
                  typeof (link as Record<string, unknown>).label === 'string' &&
                  typeof (link as Record<string, unknown>).url === 'string' &&
                  (link as Record<string, unknown>).label !== '' &&
                  (link as Record<string, unknown>).url !== '',
              ),
          )
          .map((link) => ({ label: link.label.trim(), url: link.url.trim() }))
      : [];

    tools.push({
      id,
      name: t.name.trim(),
      shortDesc: typeof t.shortDesc === 'string' ? t.shortDesc.trim() : '',
      fullDesc: typeof t.fullDesc === 'string' ? t.fullDesc.trim() : '',
      phase: phaseId,
      missions: toolMissions,
      tags,
      isCoreKit: Boolean(t.isCoreKit),
      primaryUrl: t.primaryUrl.trim(),
      ...(secondaryLinks.length > 0 ? { secondaryLinks } : {}),
      ...(typeof t.installCmd === 'string' && t.installCmd.trim()
        ? { installCmd: t.installCmd.trim() }
        : {}),
      ...(typeof t.exclusiveGroup === 'string' && t.exclusiveGroup.trim()
        ? { exclusiveGroup: t.exclusiveGroup.trim() }
        : {}),
      ...(typeof t.usageNote === 'string' && t.usageNote.trim()
        ? { usageNote: t.usageNote.trim() }
        : {}),
    });
  }

  return { tools, phases: normalizedPhases, missions };
}

export function buildToolsTsSource(catalog: CatalogData): string {
  const phaseUnion = catalog.phases.length > 0
    ? catalog.phases.map((p) => `  | ${JSON.stringify(p.id)}`).join('\n')
    : "  | 'geral'";

  const missionUnion = catalog.missions.length > 0
    ? catalog.missions.map((m) => `  | ${JSON.stringify(m.id)}`).join('\n')
    : '  | string';

  return [
    'export type PhaseId =',
    `${phaseUnion};`,
    '',
    'export type MissionId =',
    `${missionUnion};`,
    '',
    'export interface SecondaryLink {',
    '  label: string;',
    '  url: string;',
    '}',
    '',
    'export interface ToolItem {',
    '  id: string;',
    '  name: string;',
    '  shortDesc: string;',
    '  fullDesc: string;',
    '  phase: PhaseId;',
    '  missions: MissionId[];',
    '  tags: string[];',
    '  isCoreKit: boolean;',
    '  primaryUrl: string;',
    '  secondaryLinks?: SecondaryLink[];',
    '  installCmd?: string;',
    '  exclusiveGroup?: string;',
    '  usageNote?: string;',
    '}',
    '',
    'export interface PhaseMeta {',
    '  id: PhaseId;',
    '  order: number;',
    '  label: string;',
    '  shortLabel: string;',
    '  description: string;',
    '}',
    '',
    'export interface MissionMeta {',
    '  id: MissionId;',
    '  label: string;',
    '  description: string;',
    '}',
    '',
    `export const PHASES: PhaseMeta[] = ${JSON.stringify(catalog.phases, null, 2)};`,
    '',
    `export const MISSIONS: MissionMeta[] = ${JSON.stringify(catalog.missions, null, 2)};`,
    '',
    `export const TOOLS: ToolItem[] = ${JSON.stringify(catalog.tools, null, 2)};`,
    '',
  ].join('\n');
}

export const DRAG_TOOL_MIME = 'application/x-rig-tool-id';
