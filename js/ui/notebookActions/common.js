/**
 * Textos e auxiliares comuns às ações do Caderno (`notebookActions.js` e os módulos desta
 * pasta): o idioma da interface, o nome do idioma-base, a variante da lição e o erro no diálogo.
 */

import { LANGUAGES, BASE_LANGUAGES, DEFAULT_UI_LANGUAGE } from '../../config.js';
import { html } from '../../core/dom.js';
import { settings } from '../../services/settings.js';
import { NotebookError } from '../../study/notebook.js';
import {
  notebookErrorMessage,
  lessonVariant,
  selectableVariants,
} from '../../study/notebook-material.js';
import { toast } from '../toast.js';

/** Textos fixos das ações do Caderno (traduzidos pelo catálogo, nos 8 idiomas). */
export const CREATE_NOTEBOOK_TEXTS = Object.freeze({
  group: 'Caderno de Estudos',
  create: '📓 Criar Caderno',
  append: '➕ Incrementar ao Caderno',
  converter: '📓 Converter em Caderno',
  areaHelp:
    'O Caderno junta conteúdos de um mesmo idioma, com revisão espaçada. Ele usa o material atual, com o progresso.',
  createTitle: 'Criar Caderno',
  convertTitle: 'Converter em Caderno',
  appendTitle: 'Incrementar ao Caderno',
  notebookTitle: 'Título do Caderno',
  criador: 'Criado por (opcional)',
  idiomaCaderno: 'Idioma do Caderno',
  fixedLanguage: 'O idioma do Caderno não muda depois.',
  variante: 'Variante deste conteúdo',
  variantHelp: 'Vem do material. A sua escolha vale mais que a detecção automática.',
  primeiroConteudo: 'Primeiro conteúdo',
  confirmCreate: 'Criar Caderno',
  confirmAppend: 'Acrescentar conteúdo',
  cancel: 'Cancelar',
  fechar: 'Fechar',
  upload: 'Arquivo do Caderno (.shn, JSON, PDF ou EPUB)',
  uploadHelp: 'O arquivo enviado não é alterado: o app gera uma versão nova para baixar.',
  escolherJson: 'Escolher o .shn ou o JSON deste Caderno',
  lendo: 'Lendo o Caderno…',
  withoutFile: 'Envie o .shn, o JSON, o PDF ou o EPUB do Caderno.',
  fullWithoutJson:
    'Você enviou um PDF ou EPUB completo, sem o .shn nem o JSON. Use "Salvar meu Caderno" para guardar o Caderno.',
  pronto: 'Caderno pronto para baixar',
  created: 'Caderno criado.',
  lessonAdded: 'Conteúdo adicionado ao Caderno.',
  licoes: 'Conteúdos',
  versao: 'Versão do conteúdo',
  idioma: 'Idioma',
  status: 'Status do caderno',
});

export const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
export const baseName = (base) => BASE_LANGUAGES[base]?.nome || base;

/** Seletor da variante da lição, só nos idiomas com mais de uma variante. */
export function variantSelectHtml(material) {
  const options = selectableVariants(material.idioma);
  if (!options.length) return '';
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<label class="field">
    <span class="field__label">${t.variante}</span>
    <select class="input" id="notebookVariant">
      ${options.map(
        (code) =>
          html`<option value="${code}" ${code === material.idioma ? html`selected` : ''}>
            ${LANGUAGES[code].nome}
          </option>`
      )}
    </select>
    <span class="field__help">${t.variantHelp}</span>
  </label>`;
}

/** Variante escolhida no diálogo (ou a do material, sem seletor). */
export const chosenVariant = (dialog, material) =>
  lessonVariant(material, dialog.querySelector('#notebookVariant')?.value);

/** Mostra um erro do Caderno no diálogo e num aviso, já no idioma da interface. */
export function showNotebookError(dialog, error) {
  // Recusas previstas (outro idioma, material que não converte) não são falhas do app.
  if (!(error instanceof NotebookError)) console.error(error);
  const message = notebookErrorMessage(error, currentLanguage());
  dialog.querySelector('[data-notebook-status]').textContent = message;
  toast.erro(message);
}
