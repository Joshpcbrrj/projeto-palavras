/**
 * Card "Cadernos abertos" da tela Revisar: os Cadernos de Estudos abertos (JSON, PDF ou
 * EPUB), com o painel de estudo, o calendário, a lista de lições ("Editar"), os avisos, os
 * Cadernos leves e quebrados aguardando o JSON, "Refazer o JSON a partir das lições" e o
 * painel de download.
 *
 * Os Cadernos abertos continuam disponíveis ao voltar para a tela durante a visita e nunca
 * são salvos no navegador. A lógica fica em `study/open-notebooks.js` (funções puras).
 */

import { BASE_LANGUAGES, DEFAULT_UI_LANGUAGE } from '../config.js';
import { html, render } from '../core/dom.js';
import { formatLongDate } from '../core/utils.js';
import { reviewStatus } from '../pdf/format.js';
import { NOTEBOOK_FILES, notebookEntry } from '../pdf/importer.js';
import {
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  zipMissingNotice,
  downloadNotebookZip,
} from '../services/notebook-files.js';
import { RECOVERY_TEXTS, formatText, rebuildNotebookJson } from '../services/notebook-recovery.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../study/notebook.js';
import { NOTEBOOK_FILE_TEXTS, buildCalendar } from '../study/notebook-content.js';
import { reviewSummary } from '../study/notebook-study.js';
import {
  compareVersions,
  emptyOpenNotebooksState,
  rebuiltJsonName,
  registerOpenNotebook,
  openNotebookSummary,
  downloadVersion,
} from '../study/open-notebooks.js';
import { CREATE_NOTEBOOK_TEXTS, lessonListHtml } from './notebookActions.js';
import {
  updateDownloadPanel,
  downloadFromPanel,
  notebookDownloadHtml,
} from './notebookDownload.js';
import { EDIT_LESSON_TEXTS, openEditLesson } from './notebookEdit.js';
import { reviewBadge } from './components.js';
import { confirmDialog } from './dialog.js';
import { toast } from './toast.js';

/** Selo do Caderno com a cópia do JSON quebrada, aguardando o JSON (Prompt 11). */
export const BROKEN_COPY_BADGE = 'Cópia do JSON quebrada';
const FULL_OPENED_NOTICE = 'Você abriu um Caderno completo.';

// Cadernos com os dados (`cadernos`) e Cadernos leves ou quebrados aguardando o JSON (`leves`).
let state = emptyOpenNotebooksState();
// Primeiro download de cada Caderno nesta visita: o momento (todos os arquivos baixados
// depois usam o mesmo nome-base) e o Caderno dessa versão (`downloadVersion`).
let downloadMoments = new Map();

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */
const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Formato do arquivo do Caderno pelo nome (para oferecer o leve no mesmo formato). */
const fileFormat = (name) => (/\.epub$/i.test(name) ? NOTEBOOK_FORMATS.EPUB : NOTEBOOK_FORMATS.PDF);

/** Há um Caderno em uso na tela (JSON ou arquivo do Caderno aberto). */
export const hasNotebookInUse = () => state.notebooks.length > 0 || state.lightOnes.length > 0;

/** Fecha todos os Cadernos abertos e esquece as versões de download da visita. */
export function clearNotebooks() {
  state = emptyOpenNotebooksState();
  downloadMoments = new Map();
}

/**
 * Registra um arquivo do Caderno lido pelo importador. Sem os dados, o arquivo fica guardado
 * nesta visita para refazer o JSON a partir das lições, se a pessoa pedir (Prompt 11).
 * @param {object} material entrada do importador (`formato` do Caderno)
 * @param {File} arquivo arquivo escolhido
 */
export function registerNotebookFile(material, file) {
  state = registerOpenNotebook(
    state,
    material.caderno ? material : { ...material, originalFile: file }
  );
}

/**
 * Avisos depois de abrir os arquivos escolhidos: a cópia quebrada (mesmo que o JSON tenha
 * vindo junto), o Caderno leve sem o JSON e o Caderno completo (baixar separados).
 */
export function notifyOpenNotebooks({ openedFull, openedBroken }) {
  if (openedBroken) toast.aviso(NOTEBOOK_MESSAGES.brokenCopy);
  if (state.lightOnes.some((l) => l.arquivo === NOTEBOOK_FILES.LIGHT)) {
    toast.aviso(NOTEBOOK_MESSAGES.dependsOnJson);
  }
  if (openedFull) toast.aviso(`${FULL_OPENED_NOTICE} ${NOTEBOOK_FILE_TEXTS.separados}`);
}

/**
 * Calendário de estudo de um Caderno aberto (P9c), calculado com a data de hoje: as
 * mesmas semanas do PDF e do EPUB, com o rótulo completo de cada dia para leitores de
 * tela. Os textos já saem no idioma da interface (`data-i18n-ignore`) e o bloco é
 * redesenhado quando o idioma muda.
 */
export function notebookCalendarHtml(
  notebook,
  { hoje: today = new Date(), idioma: language = currentLanguage() } = {}
) {
  const calendar = buildCalendar(notebook, { hoje: today, idiomaInterface: language });
  const { nextReview } = reviewSummary(notebook, { hoje: today });
  const next = nextReview
    ? formatLongDate(nextReview, language)
    : translate('Nenhuma revisão futura', language);
  const classes = (day) =>
    [
      'calendario-estudo__dia',
      day.estudou && 'calendario-estudo__dia--estudou',
      day.hoje && 'calendario-estudo__dia--hoje',
      day.futuro && 'calendario-estudo__dia--futuro',
    ]
      .filter(Boolean)
      .join(' ');
  return html`<p class="calendario-estudo__titulo">${calendar.titulo}</p>
    <p class="calendario-estudo__nota">${calendar.period}</p>
    <table class="calendario-estudo__grade">
      <thead>
        <tr>
          <td class="calendario-estudo__mes"></td>
          ${calendar.cabecalho.map((name) => html`<th scope="col">${name}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${calendar.weeks.map(
          (week) =>
            html`<tr>
              <td class="calendario-estudo__mes">${week.month}</td>
              ${week.dias.map(
                (day) =>
                  html`<td class="${classes(day)}" aria-current="${day.hoje ? 'date' : 'false'}">
                    <span aria-hidden="true">${day.number}</span
                    >${
                      day.mark
                        ? html`<span class="calendario-estudo__marca" aria-hidden="true"
                          >${day.mark}</span
                        >`
                        : ''
                    }<span class="sr-only">${day.label}</span>
                  </td>`
              )}
            </tr>`
        )}
      </tbody>
    </table>
    <p class="calendario-estudo__nota">${calendar.caption}</p>
    <p class="calendario-estudo__nota">
      <strong>${translate('Próxima revisão', language)}:</strong> ${next}
    </p>`;
}

/**
 * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
 * interface (datas e rótulos formatados ao desenhar). Os blocos são redesenhados junto com
 * o card, então cada índice tem o seu Caderno.
 */
export function updateNotebooksLanguage(root) {
  for (const block of root.querySelectorAll('[data-calendario-caderno]')) {
    const { caderno: notebook } = state.notebooks[Number(block.dataset.calendarioCaderno)];
    render(block, notebookCalendarHtml(notebook));
  }
  for (const block of root.querySelectorAll('[data-lista-caderno]')) {
    const index = Number(block.dataset.listaCaderno);
    const { caderno: notebook } = state.notebooks[index];
    render(block, lessonListHtml(notebook, undefined, { editar: { caderno: index } }));
  }
}

/**
 * Avisos de um Caderno aberto (P10): o Caderno completo repete o aviso de baixar separados
 * e oferece o JSON e o Caderno leve; arquivos do mesmo id com versões diferentes dizem
 * qual é o mais recente.
 */
function notebookNoticesHtml(openEntry, index) {
  const versions = compareVersions(openEntry);
  const full = openEntry.arquivo === NOTEBOOK_FILES.FULL;
  return html`${
    pendingBrokenCopyNotice(openEntry.caderno)
      ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
          ⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
        </p>`
      : ''
  }${
    versions
      ? html`<p class="caderno-aviso" data-aviso-versoes>
          ${`Há arquivos deste Caderno com versões diferentes. O mais recente é "${versions.mostRecent.fileName}", versão ${versions.mostRecent.versaoConteudo}.`}
          ${
            versions.withoutData
              ? html`<br />${`O JSON da versão ${versions.mostRecent.versaoConteudo} não está aberto: abra-o para revisar a versão mais recente.`}`
              : ''
          }
        </p>`
      : ''
  }${
    full
      ? html`<div class="caderno-aviso" data-oferta-separados>
          <p>${FULL_OPENED_NOTICE} ${NOTEBOOK_FILE_TEXTS.separados}</p>
          <div class="acoes">
            <button
              type="button"
              class="btn btn--secundario btn--pequeno"
              data-baixar-separados="${index}"
            >
              📦 Baixar agora o JSON e o Caderno leve (ZIP)
            </button>
          </div>
        </div>`
      : ''
  }`;
}

/** Um Caderno aberto com os dados: informações, painel de estudo, lições, avisos e download. */
function notebookHtml(openEntry, index, today) {
  const { caderno: notebook, fileName } = openEntry;
  const summary = openNotebookSummary(notebook, { hoje: today });
  const days = (label, n) => (n === 1 ? `${label}: 1 dia` : `${label}: ${n} dias`);
  return html`<li class="material material--caderno">
    <div class="material__icone" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__titulo">${notebook.titulo}</p>
      <p class="material__meta">
        <span>${summary.licoes === 1 ? '1 lição' : `${summary.licoes} lições`}</span> ·
        <span>Versão ${notebook.versaoConteudo}</span> ·
        <span>${BASE_LANGUAGES[notebook.idioma].nome}</span> ·
        <span data-i18n-ignore>${fileName}</span>
      </p>
      <p class="material__selos">
        <span class="selo selo--neutro">Caderno de Estudos</span>
        ${reviewBadge(reviewStatus({ revisarEm: summary.nextReview }))}
        ${
          notebook.recuperadoEm
            ? html`<span class="selo selo--aviso" data-selo-recuperado
                >${RECOVERY_TEXTS.badge}</span
              >`
            : ''
        }
        ${
          openEntry.edited
            ? html`<span class="selo selo--aviso" data-selo-editado
                >${EDIT_LESSON_TEXTS.seloEditado}</span
              >`
            : ''
        }
      </p>
      <div class="material__painel" data-painel-caderno>
        <p class="material__revisoes">
          <strong>${summary.todayReviews}</strong>
        </p>
        <p class="material__meta">
          <span class="material__item">${days('Sequência atual', summary.streak)}</span>
          ·
          <span class="material__item">${days('Recorde', summary.longest)}</span>
        </p>
        <p class="material__meta">${summary.status}</p>
        <div class="calendario-estudo" data-calendario-caderno="${index}" data-i18n-ignore>
          ${notebookCalendarHtml(notebook, { hoje: today })}
        </div>
      </div>
      <details class="caderno-licoes__painel" data-licoes-caderno ${openEntry.edited ? html`open` : ''}>
        <summary>${CREATE_NOTEBOOK_TEXTS.licoes} (${summary.licoes})</summary>
        <div data-lista-caderno="${index}">
          ${lessonListHtml(notebook, undefined, { editar: { caderno: index } })}
        </div>
      </details>
      ${notebookNoticesHtml(openEntry, index)}
      ${notebookDownloadHtml(index, undefined, {
        avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
      })}
    </div>
  </li>`;
}

/**
 * Botão "Refazer o JSON a partir das lições" (Prompt 11): no Caderno quebrado e no leve
 * sozinho, quando a pessoa não tem o JSON.
 */
function recoverButtonHtml(index) {
  return html`<div class="material__acoes">
    <button type="button" class="btn btn--secundario btn--pequeno" data-recuperar-caderno="${index}">
      ${RECOVERY_TEXTS.button}
    </button>
  </div>`;
}

/**
 * Caderno sem os dados, aguardando o JSON: o leve depende do JSON; o de cópia quebrada pede
 * o JSON separado ou outro Caderno íntegro do mesmo id (Prompt 11).
 */
function notebookWithoutDataHtml(
  { fileName, identificacao: identification, arquivo: file },
  index
) {
  const broken = file === NOTEBOOK_FILES.BROKEN;
  return html`<li
    class="material material--caderno"
    ${broken ? html`data-caderno-quebrado` : html`data-caderno-leve`}
  >
    <div class="material__icone" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__titulo" data-i18n-ignore>${fileName}</p>
      <p class="material__meta">
        <span>Versão ${identification.versaoConteudo}</span> ·
        <span data-i18n-ignore>${identification.id}</span>
      </p>
      <p class="material__selos">
        <span class="selo selo--aviso">${broken ? BROKEN_COPY_BADGE : 'Aguardando o JSON'}</span>
      </p>
      <p class="material__revisoes">
        <strong
          >${broken ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}</strong
        >
      </p>
      ${recoverButtonHtml(index)}
    </div>
  </li>`;
}

/**
 * Card "Cadernos abertos": informações, revisões de hoje, sequência e calendário de estudo
 * ao vivo, calculados com a data de hoje. Sem Caderno aberto, não aparece.
 */
export function notebooksCardHtml() {
  const total = state.notebooks.length + state.lightOnes.length;
  if (!total) return '';
  const today = new Date();
  return html`
    <div class="cartao">
      <div class="secao__cabecalho">
        <h3 class="secao__titulo">📓 Cadernos abertos (${total})</h3>
        <div class="acoes">
          <button type="button" class="btn btn--fantasma btn--pequeno" id="btnLimparCadernos">
            ✕ Limpar cadernos
          </button>
        </div>
      </div>
      <ul class="materiais">
        ${state.notebooks.map((openEntry, index) => notebookHtml(openEntry, index, today))}
        ${state.lightOnes.map((light, index) => notebookWithoutDataHtml(light, index))}
      </ul>
    </div>
  `;
}

/** Versão para download de um Caderno aberto, com as opções dos arquivos gerados. */
function versionToDownload(openEntry) {
  let version;
  ({ moments: downloadMoments, versao: version } = downloadVersion(downloadMoments, openEntry));
  return {
    caderno: version.caderno,
    options: { hoje: version.hoje, idiomaInterface: settings.get('idiomaInterface') },
  };
}

/** Passa para o jeito separado: o JSON e o Caderno leve no formato do arquivo aberto. */
async function downloadSeparately(button, openEntry) {
  button.disabled = true;
  try {
    const choice = {
      option: SAVE_OPTIONS.SEPARATE,
      formats: [fileFormat(openEntry.fileName)],
    };
    const { caderno: notebook, options } = versionToDownload(openEntry);
    const result = await downloadNotebookZip(notebook, choice, options);
    result.notices.forEach((notice) => toast.aviso(notice));
    toast.sucesso(`Arquivo baixado: ${result.nome}`);
    result.missing.forEach(({ arquivo: file }) => toast.erro(zipMissingNotice(file)));
  } catch (error) {
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
  } finally {
    button.disabled = false;
  }
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado (Prompt 11): mostra o que
 * foi recuperado e a lista exata das perdas e, com a confirmação, abre o Caderno refeito.
 * Só o arquivo com a cópia quebrada ganha o registro da quebra (`copiaQuebradaEm`).
 */
async function rebuildJson(button, light, onChange) {
  const language = currentLanguage();
  button.disabled = true;
  let result;
  try {
    result = await rebuildNotebookJson(light.originalFile, {
      brokenCopy: light.arquivo === NOTEBOOK_FILES.BROKEN,
      idioma: language,
    });
  } catch (error) {
    console.error(error);
    toast.erro(error.message);
    return;
  } finally {
    button.disabled = false;
  }
  const { caderno: notebook, losses, summary } = result;
  const ok = await confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    message: formatText(RECOVERY_TEXTS.summary, summary, language),
    details: html`<div data-i18n-ignore data-perdas-recuperacao>
      <p>${translate(RECOVERY_TEXTS.losses, language)}</p>
      <ul>
        ${losses.map((loss) => html`<li>${loss}</li>`)}
      </ul>
    </div>`,
    confirmDialog: RECOVERY_TEXTS.confirmDialog,
  });
  if (!ok) return;
  state = registerOpenNotebook(state, notebookEntry(notebook, rebuiltJsonName(light.fileName)));
  onChange();
  toast.sucesso(RECOVERY_TEXTS.sucesso);
}

/** Painel de download do Caderno: o aviso e os botões seguem a escolha. */
export function notebookChange(target) {
  const dashboard = target.closest('[data-download-caderno]');
  if (dashboard) updateDownloadPanel(dashboard);
}

/**
 * Trata um clique do card. Devolve `true` quando o botão é do card.
 * @param {HTMLButtonElement} botao
 * @param {() => void} onChange redesenha a tela depois de mudar os Cadernos abertos
 */
export function notebookClick(button, onChange) {
  if (button.id === 'btnLimparCadernos') {
    clearNotebooks();
    onChange();
    return true;
  }
  const downloadPanel = button.closest('[data-download-caderno]');
  if (downloadPanel && button.dataset.baixar) {
    const openEntry = state.notebooks[Number(downloadPanel.dataset.downloadCaderno)];
    const { caderno: notebook, options } = versionToDownload(openEntry);
    downloadFromPanel(downloadPanel, button, notebook, options);
    return true;
  }
  if (button.dataset.editarLicao !== undefined) {
    // P5d e P5e: a lição editada vira uma versão nova; o Caderno da lista passa a ser ela,
    // para as próximas edições partirem dela. O arquivo enviado não muda.
    const index = Number(button.dataset.caderno);
    const openEntry = state.notebooks[index];
    openEditLesson(openEntry.caderno, button.dataset.editarLicao, {
      onSave: (notebook) => {
        state = {
          ...state,
          notebooks: state.notebooks.map((c, i) =>
            i === index ? { ...openEntry, caderno: notebook, edited: true } : c
          ),
        };
        onChange();
      },
    });
    return true;
  }
  if (button.dataset.recuperarCaderno !== undefined) {
    rebuildJson(button, state.lightOnes[Number(button.dataset.recuperarCaderno)], onChange);
    return true;
  }
  if (button.dataset.baixarSeparados !== undefined) {
    downloadSeparately(button, state.notebooks[Number(button.dataset.baixarSeparados)]);
    return true;
  }
  return false;
}
