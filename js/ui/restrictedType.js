/**
 * Aviso de tipo restrito e "Tornar Misto" (etapa E12, Decisão 73): a pessoa pode acrescentar
 * uma lição de qualquer tipo em qualquer Caderno; quando o tipo do Caderno não aceita o da lição,
 * este diálogo avisa e oferece "Tornar Misto". Usado em "Novo conteúdo", "Criar Caderno",
 * "Incrementar ao Caderno" e "Editar conteúdo", com a regra única da E11 (`needsMixed`). Só monta
 * e liga (Decisão 68d); o foco volta para quem abriu.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { lessonTypeName, notebookTypeName } from '../study/notebook-types.js';
import { needsMixed } from '../study/notebook-type-change.js';
import { openDialog } from './dialog.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const RESTRICTED_TYPE_TEXTS = Object.freeze({
  titulo: 'Tipo de Caderno restrito',
  mensagem:
    'O tipo {caderno} é restrito e não aceita conteúdos do tipo {licao}. Para acrescentar este conteúdo, torne o Caderno Misto: ele passa a aceitar todos os tipos.',
  desfazer: 'Dá para desfazer no "Editar Caderno": os conteúdos continuam.',
  tornarMisto: 'Tornar Misto',
  cancelar: 'Cancelar',
  outrosTipos: 'Outros tipos (tornam o Caderno Misto)',
});

/**
 * Resposta sem aviso (o tipo é aceito). Quem chama só espera o aviso quando `needsMixed`: assim,
 * sem o aviso, o clique continua síncrono.
 */
export const NO_CHANGE = Object.freeze({ turnMixed: false });

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/**
 * Pergunta se o Caderno vira Misto para receber a lição.
 * @param {string} type tipo do Caderno
 * @param {string} lessonTypeKey tipo da lição escolhida
 * @returns {Promise<{turnMixed: boolean}|null>} `turnMixed: false` quando o tipo é aceito (sem
 *   aviso); `null` quando a pessoa cancela
 */
export async function askTurnMixed(type, lessonTypeKey) {
  if (!needsMixed({ tipo: type }, lessonTypeKey)) return NO_CHANGE;
  const t = RESTRICTED_TYPE_TEXTS;
  const language = uiLanguage();
  const message = translate(t.mensagem, language)
    .replace('{caderno}', () => notebookTypeName(type, language))
    .replace('{licao}', () => lessonTypeName(lessonTypeKey, language));
  let mixed = false;
  const { closed } = openDialog({
    titulo: t.titulo,
    body: html`<p class="dialog__message" data-i18n-ignore>${message}</p>
      <p class="field__help">${t.desfazer}</p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancelar}</button>
        <button type="button" class="btn btn--primary" data-turn-mixed>${t.tornarMisto}</button>
      </div>`,
    focus: '[data-turn-mixed]',
    bind(dialog, close) {
      dialog.querySelector('[data-turn-mixed]').addEventListener('click', () => {
        mixed = true;
        close();
      });
    },
  });
  await closed;
  return mixed ? { turnMixed: true } : null;
}
