export const currentNotebook = (session) => session.history.current;

export const hasPendingChanges = (session) => currentNotebook(session) !== session.saved;

/** Sessão com o Caderno atual baixado. */
export const markSaved = (session) =>
  Object.freeze({
    ...session,
    saved: currentNotebook(session),
    // Repetir a primeira gravação conserva a versão. Só uma edição posterior a incrementa.
    firstDownload: session.created
      ? (session.firstDownload ?? currentNotebook(session))
      : undefined,
  });

// Só esses arquivos preservam o Caderno editável completo.
export const savesChanges = (file) => file === 'json' || file === 'zip';
