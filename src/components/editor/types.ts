import type { SecondaryLink } from '@/data/tools';
import type {
  CatalogData,
  EditableMission,
  EditablePhase,
  EditableTool,
} from '@/lib/hub';
import type { StatusToastItem } from '../StatusFeedback';

export type EditorTab = 'tools' | 'phases' | 'missions';

export interface ToolFormState {
  id: string | null;
  name: string;
  primaryUrl: string;
  shortDesc: string;
  fullDesc: string;
  phase: string;
  missions: string[];
  tagsInput: string;
  isCoreKit: boolean;
  installCmd: string;
  exclusiveGroup: string;
  usageNote: string;
  secondaryLinks: SecondaryLink[];
}

export interface PhaseDraftState {
  label: string;
  shortLabel: string;
  description: string;
}

export interface MissionDraftState {
  label: string;
  description: string;
}

export interface CatalogEditorProps {
  tools: EditableTool[];
  phases: EditablePhase[];
  missions: EditableMission[];
  onChangeCatalog: (next: CatalogData) => void;
  onToolDeleted: (toolId: string) => void;
  onMissionDeleted: (missionId: string) => void;
  onResetCatalog: () => void;
  onNotify: (toast: Omit<StatusToastItem, 'id'>) => void;
  onDirtyChange?: (dirty: boolean) => void;
}
