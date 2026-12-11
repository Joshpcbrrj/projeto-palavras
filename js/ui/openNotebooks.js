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
const AVISO_COMPLETO_ABERTO = 'Você abriu um Caderno completo.';

// Cadernos com os dados (`cadernos`) e Cadernos leves ou quebrados aguardando o JSON (`leves`).
let estado = emptyOpenNotebooksState();
// Primeiro download de cada Caderno nesta visita: o momento (todos os arquivos baixados
// depois usam o mesmo nome-base) e o Caderno dessa versão (`versaoParaDownload`).
let momentosDownload = new Map();

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */
const idiomaAtual = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Formato do arquivo do Caderno pelo nome (para oferecer o leve no mesmo formato). */
const formatoDoArquivo = (nome) =>
  /\.epub$/i.test(nome) ? NOTEBOOK_FORMATS.EPUB : NOTEBOOK_FORMATS.PDF;

/** Há um Caderno em uso na tela (JSON ou arquivo do Caderno aberto). */
export const hasNotebookInUse = () => estado.cadernos.length > 0 || estado.leves.length > 0;

/** Fecha todos os Cadernos abertos e esquece as versões de download da visita. */
export function clearNotebooks() {
  estado = emptyOpenNotebooksState();
  momentosDownload = new Map();
}

/**
 * Registra um arquivo do Caderno lido pelo importador. Sem os dados, o arquivo fica guardado
 * nesta visita para refazer o JSON a partir das lições, se a pessoa pedir (Prompt 11).
 * @param {object} material entrada do importador (`formato` do Caderno)
 * @param {File} arquivo arquivo escolhido
 */
export function registerNotebookFile(material, arquivo) {
  estado = registerOpenNotebook(
    estado,
    material.caderno ? material : { ...material, arquivoOriginal: arquivo }
  );
}

/**
 * Avisos depois de abrir os arquivos escolhidos: a cópia quebrada (mesmo que o JSON tenha
 * vindo junto), o Caderno leve sem o JSON e o Caderno completo (baixar separados).
 */
export function notifyOpenNotebooks({ abriuCompleto, abriuQuebrado }) {
  if (abriuQuebrado) toast.aviso(NOTEBOOK_MESSAGES.copiaQuebrada);
  if (estado.leves.some((l) => l.arquivo === NOTEBOOK_FILES.LEVE)) {
    toast.aviso(NOTEBOOK_MESSAGES.dependeDoJson);
  }
  if (abriuCompleto) toast.aviso(`${AVISO_COMPLETO_ABERTO} ${NOTEBOOK_FILE_TEXTS.separados}`);
}

/**
 * Calendário de estudo de um Caderno aberto (P9c), calculado com a data de hoje: as
 * mesmas semanas do PDF e do EPUB, com o rótulo completo de cada dia para leitores de
 * tela. Os textos já saem no idioma da interface (`data-i18n-ignore`) e o bloco é
 * redesenhado quando o idioma muda.
 */
export function notebookCalendarHtml(caderno, { hoje = new Date(), idioma = idiomaAtual() } = {}) {
  const calendario = buildCalendar(caderno, { hoje, idiomaInterface: idioma });
  const { proximaRevisao } = reviewSummary(caderno, { hoje });
  const proxima = proximaRevisao
    ? formatLongDate(proximaRevisao, idioma)
    : translate('Nenhuma revisão futura', idioma);
  const classes = (dia) =>
    [
      'calendario-estudo__dia',
      dia.estudou && 'calendario-estudo__dia--estudou',
      dia.hoje && 'calendario-estudo__dia--hoje',
      dia.futuro && 'calendario-estudo__dia--futuro',
    ]
      .filter(Boolean)
      .join(' ');
  return html`<p class="calendario-estudo__titulo">${calendario.titulo}</p>
    <p class="calendario-estudo__nota">${calendario.periodo}</p>
    <table class="calendario-estudo__grade">
      <thead>
        <tr>
          <td class="calendario-estudo__mes"></td>
          ${calendario.cabecalho.map((nome) => html`<th scope="col">${nome}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${calendario.semanas.map(
          (semana) =>
            html`<tr>
              <td class="calendario-estudo__mes">${semana.mes}</td>
              ${semana.dias.map(
                (dia) =>
                  html`<td class="${classes(dia)}" aria-current="${dia.hoje ? 'date' : 'false'}">
                    <span aria-hidden="true">${dia.numero}</span
                    >${
                      dia.marca
                        ? html`<span class="calendario-estudo__marca" aria-hidden="true"
                          >${dia.marca}</span
                        >`
                        : ''
                    }<span class="sr-only">${dia.rotulo}</span>
                  </td>`
              )}
            </tr>`
        )}
      </tbody>
    </table>
    <p class="calendario-estudo__nota">${calendario.legenda}</p>
    <p class="calendario-estudo__nota">
      <strong>${translate('Próxima revisão', idioma)}:</strong> ${proxima}
    </p>`;
}

/**
 * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
 * interface (datas e rótulos formatados ao desenhar). Os blocos são redesenhados junto com
 * o card, então cada índice tem o seu Caderno.
 */
export function updateNotebooksLanguage(raiz) {
  for (const bloco of raiz.querySelectorAll('[data-calendario-caderno]')) {
    const { caderno } = estado.cadernos[Number(bloco.dataset.calendarioCaderno)];
    render(bloco, notebookCalendarHtml(caderno));
  }
  for (const bloco of raiz.querySelectorAll('[data-lista-caderno]')) {
    const indice = Number(bloco.dataset.listaCaderno);
    const { caderno } = estado.cadernos[indice];
    render(bloco, lessonListHtml(caderno, undefined, { editar: { caderno: indice } }));
  }
}

/**
 * Avisos de um Caderno aberto (P10): o Caderno completo repete o aviso de baixar separados
 * e oferece o JSON e o Caderno leve; arquivos do mesmo id com versões diferentes dizem
 * qual é o mais recente.
 */
function htmlAvisosCaderno(aberto, indice) {
  const versoes = compareVersions(aberto);
  const completo = aberto.arquivo === NOTEBOOK_FILES.COMPLETO;
  return html`${
    pendingBrokenCopyNotice(aberto.caderno)
      ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
          ⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
        </p>`
      : ''
  }${
    versoes
      ? html`<p class="caderno-aviso" data-aviso-versoes>
          ${`Há arquivos deste Caderno com versões diferentes. O mais recente é "${versoes.maisRecente.nomeArquivo}", versão ${versoes.maisRecente.versaoConteudo}.`}
          ${
            versoes.semDados
              ? html`<br />${`O JSON da versão ${versoes.maisRecente.versaoConteudo} não está aberto: abra-o para revisar a versão mais recente.`}`
              : ''
          }
        </p>`
      : ''
  }${
    completo
      ? html`<div class="caderno-aviso" data-oferta-separados>
          <p>${AVISO_COMPLETO_ABERTO} ${NOTEBOOK_FILE_TEXTS.separados}</p>
          <div class="acoes">
            <button
              type="button"
              class="btn btn--secundario btn--pequeno"
              data-baixar-separados="${indice}"
            >
              📦 Baixar agora o JSON e o Caderno leve (ZIP)
            </button>
          </div>
        </div>`
      : ''
  }`;
}

/** Um Caderno aberto com os dados: informações, painel de estudo, lições, avisos e download. */
function htmlCaderno(aberto, indice, hoje) {
  const { caderno, nomeArquivo } = aberto;
  const resumo = openNotebookSummary(caderno, { hoje });
  const dias = (rotulo, n) => (n === 1 ? `${rotulo}: 1 dia` : `${rotulo}: ${n} dias`);
  return html`<li class="material material--caderno">
    <div class="material__icone" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__titulo">${caderno.titulo}</p>
      <p class="material__meta">
        <span>${resumo.licoes === 1 ? '1 lição' : `${resumo.licoes} lições`}</span> ·
        <span>Versão ${caderno.versaoConteudo}</span> ·
        <span>${BASE_LANGUAGES[caderno.idioma].nome}</span> ·
        <span data-i18n-ignore>${nomeArquivo}</span>
      </p>
      <p class="material__selos">
        <span class="selo selo--neutro">Caderno de Estudos</span>
        ${reviewBadge(reviewStatus({ revisarEm: resumo.proximaRevisao }))}
        ${
          caderno.recuperadoEm
            ? html`<span class="selo selo--aviso" data-selo-recuperado
                >${RECOVERY_TEXTS.selo}</span
              >`
            : ''
        }
        ${
          aberto.editado
            ? html`<span class="selo selo--aviso" data-selo-editado
                >${EDIT_LESSON_TEXTS.seloEditado}</span
              >`
            : ''
        }
      </p>
      <div class="material__painel" data-painel-caderno>
        <p class="material__revisoes">
          <strong>${resumo.revisoesHoje}</strong>
        </p>
        <p class="material__meta">
          <span class="material__item">${dias('Sequência atual', resumo.sequencia)}</span>
          ·
          <span class="material__item">${dias('Recorde', resumo.recorde)}</span>
        </p>
        <p class="material__meta">${resumo.status}</p>
        <div class="calendario-estudo" data-calendario-caderno="${indice}" data-i18n-ignore>
          ${notebookCalendarHtml(caderno, { hoje })}
        </div>
      </div>
      <details class="caderno-licoes__painel" data-licoes-caderno ${aberto.editado ? html`open` : ''}>
        <summary>${CREATE_NOTEBOOK_TEXTS.licoes} (${resumo.licoes})</summary>
        <div data-lista-caderno="${indice}">
          ${lessonListHtml(caderno, undefined, { editar: { caderno: indice } })}
        </div>
      </details>
      ${htmlAvisosCaderno(aberto, indice)}
      ${notebookDownloadHtml(indice, undefined, {
        avisoCopiaQuebrada: pendingBrokenCopyNotice(caderno),
      })}
    </div>
  </li>`;
}

/**
 * Botão "Refazer o JSON a partir das lições" (Prompt 11): no Caderno quebrado e no leve
 * sozinho, quando a pessoa não tem o JSON.
 */
function htmlBotaoRecuperar(indice) {
  return html`<div class="material__acoes">
    <button type="button" class="btn btn--secundario btn--pequeno" data-recuperar-caderno="${indice}">
      ${RECOVERY_TEXTS.botao}
    </button>
  </div>`;
}

/**
 * Caderno sem os dados, aguardando o JSON: o leve depende do JSON; o de cópia quebrada pede
 * o JSON separado ou outro Caderno íntegro do mesmo id (Prompt 11).
 */
function htmlCadernoSemDados({ nomeArquivo, identificacao, arquivo }, indice) {
  const quebrado = arquivo === NOTEBOOK_FILES.QUEBRADO;
  return html`<li
    class="material material--caderno"
    ${quebrado ? html`data-caderno-quebrado` : html`data-caderno-leve`}
  >
    <div class="material__icone" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__titulo" data-i18n-ignore>${nomeArquivo}</p>
      <p class="material__meta">
        <span>Versão ${identificacao.versaoConteudo}</span> ·
        <span data-i18n-ignore>${identificacao.id}</span>
      </p>
      <p class="material__selos">
        <span class="selo selo--aviso">${quebrado ? BROKEN_COPY_BADGE : 'Aguardando o JSON'}</span>
      </p>
      <p class="material__revisoes">
        <strong
          >${quebrado ? NOTEBOOK_MESSAGES.copiaQuebrada : NOTEBOOK_MESSAGES.dependeDoJson}</strong
        >
      </p>
      ${htmlBotaoRecuperar(indice)}
    </div>
  </li>`;
}

/**
 * Card "Cadernos abertos": informações, revisões de hoje, sequência e calendário de estudo
 * ao vivo, calculados com a data de hoje. Sem Caderno aberto, não aparece.
 */
export function notebooksCardHtml() {
  const total = estado.cadernos.length + estado.leves.length;
  if (!total) return '';
  const hoje = new Date();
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
        ${estado.cadernos.map((aberto, indice) => htmlCaderno(aberto, indice, hoje))}
        ${estado.leves.map((leve, indice) => htmlCadernoSemDados(leve, indice))}
      </ul>
    </div>
  `;
}

/** Versão para download de um Caderno aberto, com as opções dos arquivos gerados. */
function versaoDownload(aberto) {
  let versao;
  ({ momentos: momentosDownload, versao } = downloadVersion(momentosDownload, aberto));
  return {
    caderno: versao.caderno,
    opcoes: { hoje: versao.hoje, idiomaInterface: settings.get('idiomaInterface') },
  };
}

/** Passa para o jeito separado: o JSON e o Caderno leve no formato do arquivo aberto. */
async function baixarSeparados(botao, aberto) {
  botao.disabled = true;
  try {
    const escolha = {
      jeito: SAVE_OPTIONS.SEPARADOS,
      formatos: [formatoDoArquivo(aberto.nomeArquivo)],
    };
    const { caderno, opcoes } = versaoDownload(aberto);
    const resultado = await downloadNotebookZip(caderno, escolha, opcoes);
    resultado.avisos.forEach((aviso) => toast.aviso(aviso));
    toast.sucesso(`Arquivo baixado: ${resultado.nome}`);
    resultado.faltaram.forEach(({ arquivo }) => toast.erro(zipMissingNotice(arquivo)));
  } catch (erro) {
    console.error(erro);
    toast.erro(erro.message || 'Não foi possível baixar os arquivos do Caderno.');
  } finally {
    botao.disabled = false;
  }
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado (Prompt 11): mostra o que
 * foi recuperado e a lista exata das perdas e, com a confirmação, abre o Caderno refeito.
 * Só o arquivo com a cópia quebrada ganha o registro da quebra (`copiaQuebradaEm`).
 */
async function refazerJson(botao, leve, aoMudar) {
  const idioma = idiomaAtual();
  botao.disabled = true;
  let resultado;
  try {
    resultado = await rebuildNotebookJson(leve.arquivoOriginal, {
      copiaQuebrada: leve.arquivo === NOTEBOOK_FILES.QUEBRADO,
      idioma,
    });
  } catch (erro) {
    console.error(erro);
    toast.erro(erro.message);
    return;
  } finally {
    botao.disabled = false;
  }
  const { caderno, perdas, resumo } = resultado;
  const ok = await confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    mensagem: formatText(RECOVERY_TEXTS.resumo, resumo, idioma),
    detalhes: html`<div data-i18n-ignore data-perdas-recuperacao>
      <p>${translate(RECOVERY_TEXTS.perdas, idioma)}</p>
      <ul>
        ${perdas.map((perda) => html`<li>${perda}</li>`)}
      </ul>
    </div>`,
    confirmar: RECOVERY_TEXTS.confirmar,
  });
  if (!ok) return;
  estado = registerOpenNotebook(estado, notebookEntry(caderno, rebuiltJsonName(leve.nomeArquivo)));
  aoMudar();
  toast.sucesso(RECOVERY_TEXTS.sucesso);
}

/** Painel de download do Caderno: o aviso e os botões seguem a escolha. */
export function notebookChange(alvo) {
  const painel = alvo.closest('[data-download-caderno]');
  if (painel) updateDownloadPanel(painel);
}

/**
 * Trata um clique do card. Devolve `true` quando o botão é do card.
 * @param {HTMLButtonElement} botao
 * @param {() => void} aoMudar redesenha a tela depois de mudar os Cadernos abertos
 */
export function notebookClick(botao, aoMudar) {
  if (botao.id === 'btnLimparCadernos') {
    clearNotebooks();
    aoMudar();
    return true;
  }
  const painelDownload = botao.closest('[data-download-caderno]');
  if (painelDownload && botao.dataset.baixar) {
    const aberto = estado.cadernos[Number(painelDownload.dataset.downloadCaderno)];
    const { caderno, opcoes } = versaoDownload(aberto);
    downloadFromPanel(painelDownload, botao, caderno, opcoes);
    return true;
  }
  if (botao.dataset.editarLicao !== undefined) {
    // P5d e P5e: a lição editada vira uma versão nova; o Caderno da lista passa a ser ela,
    // para as próximas edições partirem dela. O arquivo enviado não muda.
    const indice = Number(botao.dataset.caderno);
    const aberto = estado.cadernos[indice];
    openEditLesson(aberto.caderno, botao.dataset.editarLicao, {
      aoSalvar: (caderno) => {
        estado = {
          ...estado,
          cadernos: estado.cadernos.map((c, i) =>
            i === indice ? { ...aberto, caderno, editado: true } : c
          ),
        };
        aoMudar();
      },
    });
    return true;
  }
  if (botao.dataset.recuperarCaderno !== undefined) {
    refazerJson(botao, estado.leves[Number(botao.dataset.recuperarCaderno)], aoMudar);
    return true;
  }
  if (botao.dataset.baixarSeparados !== undefined) {
    baixarSeparados(botao, estado.cadernos[Number(botao.dataset.baixarSeparados)]);
    return true;
  }
  return false;
}
