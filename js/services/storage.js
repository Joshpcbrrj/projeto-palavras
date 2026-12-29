const OLD_KEYS = ['ap_preferencias', 'progresso_estudo', 'ap_rascunho_texto'];

/** Remove dados pessoais gravados por versões anteriores deste app. */
export function clearLegacyStorage() {
  try {
    OLD_KEYS.forEach((key) => globalThis.localStorage?.removeItem(key));
  } catch (error) {
    console.warn('Não foi possível limpar os dados locais antigos:', error);
  }
}
