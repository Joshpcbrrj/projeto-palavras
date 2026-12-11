/**
 * Como instalar uma voz no sistema da pessoa (Prompt 19). Funções puras: a tela passa o
 * `navigator` e mostra os passos do sistema detectado, com os outros sistemas logo abaixo.
 *
 * Os passos ficam no app, e não num link, para funcionar sem rede e sem sair do estudo.
 * `{t}` é o nome do idioma do material (traduzido pelo catálogo da interface).
 */

/** Sistemas com instruções, na ordem em que aparecem em "Outros sistemas". */
export const SYSTEMS = Object.freeze({
  windows: {
    nome: 'Windows',
    passos: [
      'Abra Configurações › Hora e idioma › Fala.',
      'Em Vozes, escolha Adicionar vozes e instale uma voz de {t}.',
      'Feche e abra o navegador de novo.',
    ],
  },
  macos: {
    nome: 'macOS',
    passos: [
      'Abra Ajustes do Sistema › Acessibilidade › Conteúdo Falado.',
      'Em Voz do Sistema, escolha Gerenciar Vozes e baixe uma voz de {t}.',
      'Feche e abra o navegador de novo.',
    ],
  },
  android: {
    nome: 'Android',
    passos: [
      'Abra Configurações › Acessibilidade › Conversão de texto em voz (o caminho muda um pouco de um aparelho para outro).',
      'Toque na engrenagem do mecanismo de voz › Instalar dados de voz e baixe uma voz de {t}.',
      'Feche e abra o navegador de novo.',
    ],
  },
  ios: {
    nome: 'iPhone e iPad',
    passos: [
      'Abra Ajustes › Acessibilidade › Conteúdo Falado › Vozes.',
      'Escolha {t} e baixe uma voz.',
      'Feche e abra o navegador de novo.',
    ],
  },
  linux: {
    nome: 'Linux',
    passos: [
      'Instale o speech-dispatcher e o espeak-ng pelo gerenciador de pacotes do sistema.',
      'Feche e abra o navegador de novo.',
    ],
    comando: 'sudo apt install speech-dispatcher espeak-ng',
  },
});

/**
 * Detecta o sistema pelo navegador. O iPadOS se apresenta como Mac com tela de toque. Devolve
 * `null` quando não reconhece (o ChromeOS, por exemplo, já vem com vozes do Google).
 * @param {{ userAgent?: string, platform?: string, maxTouchPoints?: number }} [nav]
 * @returns {keyof SYSTEMS | null}
 */
export function detectSystem({ userAgent = '', platform = '', maxTouchPoints = 0 } = {}) {
  const ua = String(userAgent);
  const plat = String(platform);
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || /^(iphone|ipad|ipod)/i.test(plat)) return 'ios';
  if (/macintosh|mac os x/i.test(ua) || /^mac/i.test(plat)) {
    return maxTouchPoints > 1 ? 'ios' : 'macos';
  }
  if (/windows/i.test(ua) || /^win/i.test(plat)) return 'windows';
  if (/cros/i.test(ua)) return null;
  if (/linux|x11/i.test(ua) || /linux/i.test(plat)) return 'linux';
  return null;
}

/**
 * Instruções para o sistema detectado e para os demais.
 * @param {keyof SYSTEMS | null} system
 * @returns {{ current: object|null, others: object[] }} cada item com `id`, `nome`, `passos`
 *   e, no Linux, `comando`
 */
export function installHelp(system) {
  const all = Object.entries(SYSTEMS).map(([id, info]) => ({ id, ...info }));
  return {
    current: all.find((s) => s.id === system) || null,
    others: all.filter((s) => s.id !== system),
  };
}
