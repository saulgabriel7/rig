import { validateCatalogData, type CatalogData } from './hub';

export function downloadCatalogJson(payload: CatalogData, filename = 'rig-catalog.json') {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function readCatalogJsonFile(
  file: File,
): Promise<{ ok: true; data: CatalogData } | { ok: false; title: string; detail: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validated = validateCatalogData(parsed);
        if (!validated) {
          resolve({
            ok: false,
            title: 'Arquivo inválido',
            detail: 'Estrutura esperada: tools, phases e missions.',
          });
          return;
        }
        resolve({ ok: true, data: validated });
      } catch {
        resolve({
          ok: false,
          title: 'Erro ao importar JSON',
          detail: 'Verifique se o arquivo é um JSON válido.',
        });
      }
    };
    reader.onerror = () => {
      resolve({
        ok: false,
        title: 'Erro ao ler arquivo',
        detail: 'Tente selecionar o arquivo novamente.',
      });
    };
    reader.readAsText(file, 'utf-8');
  });
}
