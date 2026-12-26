import React from 'react';
import { STORAGE_KEYS, type EditableTool } from '@/lib/hub';
import type { StatusToastItem } from '@/components/StatusFeedback';
import { usePulseOnChange } from './usePulseOnChange';

const STACK_ACTION_THROTTLE_MS = 300;

interface UseStackOptions {
  tools: EditableTool[];
  hydrated: boolean;
  pushToast: (toast: Omit<StatusToastItem, 'id'>) => void;
}

export function useStack({ tools, hydrated, pushToast }: UseStackOptions) {
  const [stackOrder, setStackOrder] = React.useState<string[]>([]);
  const lastActionRef = React.useRef<Map<string, number>>(new Map());
  const stackHydratedRef = React.useRef(false);

  const validToolIds = React.useMemo(() => new Set(tools.map((t) => t.id)), [tools]);
  const toolMap = React.useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);
  const stackIds = React.useMemo(() => new Set(stackOrder), [stackOrder]);

  const stackTools = React.useMemo(
    () =>
      stackOrder
        .map((id) => toolMap.get(id))
        .filter((tool): tool is EditableTool => Boolean(tool)),
    [stackOrder, toolMap],
  );

  const stackPulseKey = usePulseOnChange(stackOrder.length, hydrated);

  // Hydrate stack once after catalog finishes hydrating
  React.useEffect(() => {
    if (!hydrated || stackHydratedRef.current) return;
    stackHydratedRef.current = true;
    try {
      const storedStack = localStorage.getItem(STORAGE_KEYS.stack);
      if (storedStack) {
        const parsed = JSON.parse(storedStack);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string => typeof id === 'string' && validToolIds.has(id),
          );
          setStackOrder(Array.from(new Set(valid)));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [hydrated, validToolIds]);

  // Persist stack
  React.useEffect(() => {
    if (!hydrated || !stackHydratedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEYS.stack, JSON.stringify(stackOrder));
    } catch {
      // Ignore storage write errors
    }
  }, [stackOrder, hydrated]);

  const canRunAction = React.useCallback((toolId: string) => {
    const now = Date.now();
    const last = lastActionRef.current.get(toolId) ?? 0;
    if (now - last < STACK_ACTION_THROTTLE_MS) return false;
    lastActionRef.current.set(toolId, now);
    return true;
  }, []);

  const toggleStack = React.useCallback(
    (toolId: string) => {
      if (!canRunAction(toolId)) return;
      const tool = toolMap.get(toolId);
      const alreadyInStack = stackIds.has(toolId);
      setStackOrder((prev) =>
        prev.includes(toolId)
          ? prev.filter((id) => id !== toolId)
          : [...prev, toolId],
      );
      if (tool) {
        pushToast({
          title: alreadyInStack ? 'Removida da stack' : 'Adicionada à stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [stackIds, toolMap, pushToast, canRunAction],
  );

  const addToStack = React.useCallback(
    (toolId: string) => {
      if (!validToolIds.has(toolId)) return;
      if (!canRunAction(toolId)) return;
      const tool = toolMap.get(toolId);
      if (stackIds.has(toolId)) {
        if (tool) {
          pushToast({
            title: 'Já está na stack',
            detail: tool.name,
            icon: 'layers',
          });
        }
        return;
      }
      setStackOrder((prev) => (prev.includes(toolId) ? prev : [...prev, toolId]));
      if (tool) {
        pushToast({
          title: 'Adicionada à stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [stackIds, validToolIds, toolMap, pushToast, canRunAction],
  );

  const removeFromStack = React.useCallback(
    (toolId: string) => {
      if (!canRunAction(toolId)) return;
      const tool = toolMap.get(toolId);
      setStackOrder((prev) => prev.filter((id) => id !== toolId));
      if (tool) {
        pushToast({
          title: 'Removida da stack',
          detail: tool.name,
          icon: 'layers',
        });
      }
    },
    [toolMap, pushToast, canRunAction],
  );

  const clearStack = React.useCallback(() => {
    setStackOrder([]);
    pushToast({
      title: 'Novo projeto iniciado',
      detail: 'A stack anterior foi limpa.',
      icon: 'reset',
    });
  }, [pushToast]);

  const pruneToIds = React.useCallback((nextIds: Set<string>) => {
    setStackOrder((prev) => prev.filter((id) => nextIds.has(id)));
  }, []);

  const removeIdSilently = React.useCallback((toolId: string) => {
    setStackOrder((prev) => prev.filter((id) => id !== toolId));
  }, []);

  return {
    stackOrder,
    stackIds,
    stackTools,
    stackPulseKey,
    toggleStack,
    addToStack,
    removeFromStack,
    clearStack,
    pruneToIds,
    removeIdSilently,
  };
}
