import React from 'react';
import { MISSIONS, PHASES, TOOLS } from '@/data/tools';
import { STORAGE_KEYS, validateCatalogData, type CatalogData } from '@/lib/hub';

export const DEFAULT_CATALOG: CatalogData = {
  tools: TOOLS,
  phases: PHASES,
  missions: MISSIONS,
};

export function useCatalog() {
  const [catalog, setCatalog] = React.useState<CatalogData>(DEFAULT_CATALOG);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const storedCatalog = localStorage.getItem(STORAGE_KEYS.catalog);
      if (storedCatalog) {
        const parsedCatalog = validateCatalogData(JSON.parse(storedCatalog));
        if (parsedCatalog) {
          setCatalog(parsedCatalog);
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(catalog));
    } catch {
      // Ignore storage write errors
    }
  }, [catalog, hydrated]);

  const resetCatalog = React.useCallback(() => {
    setCatalog(DEFAULT_CATALOG);
    try {
      localStorage.removeItem(STORAGE_KEYS.catalog);
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_CATALOG;
  }, []);

  return {
    catalog,
    setCatalog,
    resetCatalog,
    hydrated,
  };
}
