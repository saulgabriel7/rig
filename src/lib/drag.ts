import type React from 'react';
import { DRAG_TOOL_MIME } from './hub';

export function startToolDrag(
  event: React.DragEvent<HTMLElement>,
  toolId: string,
  onDragStateChange?: (toolId: string | null) => void,
) {
  event.dataTransfer.setData(DRAG_TOOL_MIME, toolId);
  event.dataTransfer.setData('text/plain', toolId);
  event.dataTransfer.effectAllowed = 'copy';
  onDragStateChange?.(toolId);
}
