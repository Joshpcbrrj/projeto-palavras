import { markSaved } from '../study/manage-download.js';
import { keepsNotebookFile } from '../study/notebook-file-types.js';
import { versionForDownload } from '../study/manage-session.js';
import { downloadBaseName, isRenamed } from '../study/notebook-name.js';

/**
 * prepare(version) aplica as regras de saída. send(version, baseName) resolve
 * com o resultado ou null. Só devolve uma sessão salva se a origem continua ativa.
 */
export async function downloadManagedNotebook(
  { session, moment, file, openedName, renamed },
  { prepare, send, isCurrent }
) {
  const version = prepare(versionForDownload(session, { hoje: moment }));
  const name = downloadBaseName(version, {
    openedName,
    renamed: renamed || isRenamed(version, session.origin),
  });
  const result = await send(version, name);
  if (!result || !keepsNotebookFile(file) || !isCurrent()) return null;
  return { version, session: markSaved(session) };
}
