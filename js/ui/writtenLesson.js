/**
 * Lição escrita no app (etapa E11, Decisão 71): o diálogo "Criar Caderno" da tela inicial, sem
 * material, e o diálogo "Novo conteúdo" do card "Cadernos abertos".
 *
 * Só monta e liga (Decisão 68d): as regras ficam em `js/study/written-lesson.js` (a lição
 * escrita e o Caderno criado) e em `js/study/notebook-types.js` (o que cada
 * tipo de Caderno aceita). O tipo, os campos e as etiquetas são os da E03 2/2
 * (`lessonDetailsEditor`), sem o modo do corpo: todos os tipos que o Caderno aceita e, à parte,
 * os outros, que pedem "Tornar Misto" (E12, `askTurnMixed`). O essencial vem primeiro; o criador, o
 * modo de revisão, os campos e as etiquetas ficam em "Mais opções" (Prompt 6, Decisão 124c).
 */

import {
  DEFAULT_LANGUAGE,
  DEFAULT_UI_LANGUAGE,
  LANGUAGES,
  LESSON_TYPES,
  NOTEBOOK_TYPES,
  TYPES,
  languageVariants,
} from '../config.js';
import { html } from '../core/dom.js';
import { settings } from '../services/settings.js';
import { NotebookError } from '../study/notebook.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { MAX_TITLE } from '../study/notebook-manage.js';
import { lessonTypeMode, notebookType, perLessonLanguage } from '../study/notebook-types.js';
import { createWrittenNotebook } from '../study/written-lesson.js';
import { languageSelect } from './components.js';
import { CREATE_NOTEBOOK_TEXTS } from './notebookActions.js';
import {
  bindNotebookOptions,
  lessonDetailsEditor,
  notebookOptionsSummary,
  notebookTypeFieldHtml,
  notebookTypeNoticesHtml,
  readNotebookOptions,
  reviewModeFieldsHtml,
} from './lessonDetailsForm.js';
import { bindMoreOptions, moreOptionsHtml } from './moreOptions.js';
import { openDialog } from './dialog.js';
import { NO_CHANGE, askTurnMixed } from './restrictedType.js';
import { needsMixed } from '../study/notebook-type-change.js';
import { bindTranslations } from './passageTranslations.js';
import { toast } from './toast.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const WRITTEN_LESSON_TEXTS = Object.freeze({
  idiomaPadrao: 'Idioma padrão dos conteúdos',
  idiomaLicao: 'Idioma do conteúdo',
  tituloLicao: 'Título do conteúdo (opcional)',
  tituloAjuda: 'Sem título, o conteúdo usa a primeira linha.',
  conteudo: 'Texto do conteúdo',
  umPorLinha: 'Um item por linha.',
  textoLivre: 'Escreva como quiser: as quebras de linha ficam.',
  comecar: 'Por qual conteúdo você quer começar?',
  soPrimeiro: 'É só o primeiro. Os outros tipos entram depois, em "Novo conteúdo".',
  novaLicao: '➕ Novo conteúdo',
  novaLicaoTitulo: 'Novo conteúdo',
  novaLicaoRotulo: 'Novo conteúdo · {titulo}',
  licaoAcrescentada: 'Conteúdo acrescentado. Salve o Caderno para guardar.',
  guardar:
    'Este Caderno só fica guardado quando você salva o .shn ou o JSON. Nada é guardado no site.',
});

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Idioma inicial: o de estudo escolhido nas telas (ou o padrão do app). */
const studyLanguage = () => {
  const language = settings.get('idiomaOrigem');
  return LANGUAGES[language] ? language : DEFAULT_LANGUAGE;
};

/**
 * Seletor do idioma, com as variantes dadas (todas, no Caderno sem idioma-base fixo).
 * @param {*} [help] a ajuda abaixo dele
 */
function languageSelectHtml(codes, value, labels, help = '') {
  return html`<div class="field">
    <label class="field__label" for="writtenLanguage">${labels}</label>
    <select id="writtenLanguage" class="input">
      ${codes.map(
        (code) =>
          html`<option value="${code}" ${code === value ? html`selected` : ''}>
            ${LANGUAGES[code].flag} ${LANGUAGES[code].nome}
          </option>`
      )}
    </select>
    ${help}
  </div>`;
}

/** Título e texto da lição escrita. */
function writtenLessonHtml() {
  const t = WRITTEN_LESSON_TEXTS;
  return html`<label class="field">
      <span class="field__label">${t.tituloLicao}</span>
      <input
        class="input"
        id="writtenLessonTitle"
        maxlength="${MAX_TITLE}"
        aria-describedby="writtenLessonTitleHelp"
        data-i18n-ignore
      />
      <span class="field__help" id="writtenLessonTitleHelp">${t.tituloAjuda}</span>
    </label>
    <label class="field">
      <span class="field__label">${t.conteudo}</span>
      <textarea
        class="input textarea"
        id="writtenLessonText"
        rows="8"
        aria-describedby="writtenLessonTextHelp"
        data-i18n-ignore
      ></textarea>
      <span class="field__help" id="writtenLessonTextHelp">
        <span data-items-help>${t.umPorLinha}</span>
        <span data-text-help hidden>${t.textoLivre}</span>
      </span>
    </label>
    <div data-written-target hidden>
      ${languageSelect({
        id: 'writtenTargetLanguage',
        value: settings.get('idiomaDestino'),
        label: 'Idioma da tradução',
      })}
    </div>
    <div class="content-translations" data-written-translations hidden></div>`;
}

/**
 * Liga a lição escrita: o tipo, os campos e as etiquetas pelo tipo do Caderno e a ajuda do conteúdo
 * pelo modo do tipo escolhido (um item por linha ou texto livre).
 * @returns {{read: () => object, setNotebookType: (type: string) => void, summary: () => object[]}}
 */
function bindWrittenLesson(dialog, { notebookType: type, notebook, only, tipo }) {
  const host = dialog.querySelector('[data-lesson-details-host]');
  const typeHost = dialog.querySelector('[data-lesson-type-host]');
  const details = lessonDetailsEditor(host, {
    notebookType: type,
    notebook,
    only,
    tipo,
    plain: true,
    typeHost,
  });
  const syncHelp = () => {
    const chosen = typeHost.querySelector('[data-lesson-type-select]').value;
    const isText = lessonTypeMode(chosen) === TYPES.TEXT;
    dialog.querySelector('[data-items-help]').hidden = isText;
    dialog.querySelector('[data-text-help]').hidden = !isText;
    dialog.querySelector('[data-written-target]').hidden = chosen !== LESSON_TYPES.TRANSLATED;
  };
  const text = dialog.querySelector('#writtenLessonText');
  const language = dialog.querySelector('#writtenLanguage');
  const translations = bindTranslations(
    dialog.querySelector('[data-written-translations]'),
    () => ({
      tipo: typeHost.querySelector('[data-lesson-type-select]').value,
      texto: text.value,
      idioma: language.value,
    })
  );
  const sync = () => {
    syncHelp();
    translations.draw();
  };
  typeHost.addEventListener('change', sync);
  text.addEventListener('input', translations.draw);
  language.addEventListener('change', translations.draw);
  sync();
  return {
    summary: () => details.summary(),
    read: () => {
      const written = details.read();
      return {
        ...written,
        titulo: dialog.querySelector('#writtenLessonTitle').value,
        texto: text.value,
        ...(written.tipo === LESSON_TYPES.TRANSLATED
          ? {
              traducaoAlinhada: translations.read(),
              idiomaDestino: dialog.querySelector('#writtenTargetLanguage').value,
            }
          : {}),
      };
    },
    setNotebookType(next) {
      details.setNotebookType(next);
      sync();
    },
  };
}

/** Mostra a recusa no diálogo e num aviso, no idioma da interface. */
function showError(dialog, error, selector = '[data-notebook-status]') {
  if (!(error instanceof NotebookError)) console.error(error);
  const message = notebookErrorMessage(error, uiLanguage());
  dialog.querySelector(selector).textContent = message;
  toast.erro(message);
}

/**
 * Diálogo "Criar Caderno" da tela inicial (Decisão 71d): o tipo do Caderno e o modo de revisão,
 * o título, o criador, o idioma (o idioma-base em Idiomas; o padrão das lições nos outros
 * tipos) e a primeira lição, escrita ali. Sem mexer nas opções, o Caderno de Idiomas com a
 * escada, como o criado a partir de um material. Com uma lição de tipo que o tipo escolhido
 * não aceita, o aviso de tipo restrito (E12): com "Tornar Misto", o Caderno nasce Misto, e o
 * tipo escolhido volta como `previousType`, para o "Desfazer" do card. Os atalhos da tela
 * inicial (E13) abrem o diálogo com o tipo já escolhido (`tipo`).
 * @param {{hoje?: () => Date, tipo?: string}} [options]
 * @returns {Promise<{notebook: object, previousType?: string}|null>} o Caderno criado, ou null
 *   se cancelado
 */
export function openCreateWrittenNotebook({ hoje: today = () => new Date(), tipo } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const w = WRITTEN_LESSON_TEXTS;
  let created = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.createTitle,
    body: html`<label class="field">
        <span class="field__label">${t.notebookTitle}</span>
        <input class="input" id="notebookTitle" maxlength="${MAX_TITLE}" data-i18n-ignore />
      </label>
      <div class="dialog__pair">
        ${notebookTypeFieldHtml({ tipo })}
        ${languageSelectHtml(
          Object.keys(LANGUAGES),
          studyLanguage(),
          html`<span data-language-base>${t.idiomaCaderno}</span
            ><span data-language-default hidden>${w.idiomaPadrao}</span>`,
          html`<span class="field__help" data-fixed-language>${t.fixedLanguage}</span>`
        )}
      </div>
      ${notebookTypeNoticesHtml()}
      <section class="dialog__section">
        <h3 class="dialog__heading">${w.comecar}</h3>
        <p class="field__help">${w.soPrimeiro}</p>
        <div data-lesson-type-host></div>
        ${writtenLessonHtml()}
      </section>
      ${moreOptionsHtml(
        html`<label class="field">
            <span class="field__label">${t.criador}</span>
            <input class="input" id="notebookCreator" maxlength="${MAX_TITLE}" data-i18n-ignore />
          </label>
          <div class="dialog__pair">${reviewModeFieldsHtml()}</div>
          <div data-lesson-details-host></div>`
      )}
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancel}</button>
        <button type="button" class="btn btn--primary" data-create-notebook>
          ${t.confirmCreate}
        </button>
      </div>`,
    bind(dialog, close) {
      const lesson = bindWrittenLesson(dialog, { notebookType: tipo });
      const syncLanguage = (type) => {
        const perLesson = perLessonLanguage({ tipo: type });
        dialog.querySelector('[data-language-base]').hidden = perLesson;
        dialog.querySelector('[data-language-default]').hidden = !perLesson;
        dialog.querySelector('[data-fixed-language]').hidden = perLesson;
      };
      syncLanguage(dialog.querySelector('#notebookType').value);
      bindNotebookOptions(dialog, (type) => {
        lesson.setNotebookType(type);
        syncLanguage(type);
      });
      const more = bindMoreOptions(dialog, () => [
        ...notebookOptionsSummary(dialog),
        ...lesson.summary(),
      ]);
      dialog.querySelector('[data-create-notebook]').addEventListener('click', async () => {
        let written;
        let options;
        try {
          written = lesson.read();
          options = readNotebookOptions(dialog);
        } catch (error) {
          showError(dialog, error);
          more.reveal(error);
          return;
        }
        const answer = needsMixed({ tipo: options.tipo }, written.tipo)
          ? await askTurnMixed(options.tipo, written.tipo)
          : NO_CHANGE;
        if (!answer) return;
        const moment = today();
        try {
          const notebook = createWrittenNotebook(
            {
              titulo: dialog.querySelector('#notebookTitle').value,
              criador: dialog.querySelector('#notebookCreator').value,
              idioma: dialog.querySelector('#writtenLanguage').value,
              ...options,
              ...(answer.turnMixed ? { tipo: NOTEBOOK_TYPES.MIXED } : {}),
              licao: written,
            },
            { hoje: moment }
          );
          created = answer.turnMixed ? { notebook, previousType: options.tipo } : { notebook };
        } catch (error) {
          showError(dialog, error);
          more.reveal(error);
          return;
        }
        close();
        toast.sucesso(t.created);
      });
    },
  });
  return closed.then(() => created);
}

/**
 * Idiomas da lição nova: no Caderno de Idiomas, só as variantes do idioma-base (Decisão 22);
 * nos outros tipos, todos (Decisão 64). O inicial é o da última lição.
 */
function lessonLanguages(notebook) {
  const codes = perLessonLanguage(notebook)
    ? Object.keys(LANGUAGES)
    : languageVariants(notebook.idioma);
  const lastLanguage = notebook.sessoes.at(-1)?.conteudo.idioma;
  return { codes, value: codes.includes(lastLanguage) ? lastLanguage : codes[0] };
}

/**
 * Diálogo "Novo conteúdo" do card (E11): a lição escrita no app. Desde a parte 1c do Prompt 3
 * (Decisão 83a), só os tipos de Idiomas (`only`): os outros vão ao editor geral, depois da
 * escolha do tipo (`tipo`, o já escolhido). Com um tipo que o Caderno não aceita, o aviso de
 * tipo restrito (E12): sem "Tornar Misto", nada muda.
 * @param {object} notebook o Caderno aberto
 * @param {{add: (lesson: object, options: {turnMixed: boolean}) => void, only?: string[],
 *   tipo?: string}} options `add` aplica a lição (com "Tornar Misto", o Caderno vira Misto
 *   antes) e lança o erro da operação (`NotebookError`) para o diálogo mostrar
 * @returns {Promise<boolean>} a lição foi acrescentada
 */
export function openNewLesson(notebook, { add, only, tipo }) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const w = WRITTEN_LESSON_TEXTS;
  const { codes, value } = lessonLanguages(notebook);
  let done = false;
  const { closed } = openDialog({
    wide: true,
    titulo: w.novaLicaoTitulo,
    body: html`<p class="field__help" data-i18n-ignore><strong>${notebook.titulo}</strong></p>
      <div class="dialog__pair">
        <div data-lesson-type-host></div>
        ${languageSelectHtml(codes, value, w.idiomaLicao)}
      </div>
      ${writtenLessonHtml()} ${moreOptionsHtml(html`<div data-lesson-details-host></div>`)}
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancel}</button>
        <button type="button" class="btn btn--primary" data-add-written-lesson>
          ${t.confirmAppend}
        </button>
      </div>`,
    bind(dialog, close) {
      const lesson = bindWrittenLesson(dialog, {
        notebookType: notebookType(notebook),
        notebook,
        only,
        tipo,
      });
      const more = bindMoreOptions(dialog, () => lesson.summary());
      dialog.querySelector('[data-add-written-lesson]').addEventListener('click', async () => {
        let written;
        try {
          written = { ...lesson.read(), idioma: dialog.querySelector('#writtenLanguage').value };
        } catch (error) {
          showError(dialog, error);
          more.reveal(error);
          return;
        }
        const answer = needsMixed(notebook, written.tipo)
          ? await askTurnMixed(notebookType(notebook), written.tipo)
          : NO_CHANGE;
        if (!answer) return;
        try {
          add(written, answer);
        } catch (error) {
          showError(dialog, error);
          more.reveal(error);
          return;
        }
        done = true;
        close();
        toast.sucesso(w.licaoAcrescentada);
      });
    },
  });
  return closed.then(() => done);
}
