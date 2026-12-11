/**
 * Criar, converter e incrementar um Caderno (fases P5a, P5b, P5c, P5g e P7): os botões da
 * área de exportação, os diálogos de cada ação e a versão nova para download.
 *
 * A lógica fica em `js/study/notebook-material.js` (criar, converter, incrementar e idioma) e
 * em `js/services/uploaded-notebook.js` (ler o Caderno enviado); o download usa o painel do
 * Prompt 10 (`notebookDownload.js`), com a versão montada por `cadernoParaDownload`.
 */

import {
  LANGUAGES,
  BASE_LANGUAGES,
  DEFAULT_UI_LANGUAGE,
  baseLanguage,
  typeName,
} from '../config.js';
import { html, render } from '../core/dom.js';
import { formatShortDate } from '../core/utils.js';
import { notebookForDownload } from '../services/notebook-files.js';
import {
  UPLOAD_STATES,
  UPLOAD_MESSAGES,
  readUploadedNotebook,
  uploadState,
} from '../services/uploaded-notebook.js';
import { RECOVERY_TEXTS, formatText, rebuildNotebookJson } from '../services/notebook-recovery.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { notebookEntry } from '../pdf/importer.js';
import { NotebookError, NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../study/notebook.js';
import {
  convertToNotebook,
  createNotebookFromMaterial,
  appendLessonFromMaterial,
  notebookLessons,
  notebookErrorMessage,
  newVersionState,
  lessonVariant,
  selectableVariants,
} from '../study/notebook-material.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../study/open-notebooks.js';
import {
  updateDownloadPanel,
  downloadFromPanel,
  notebookDownloadHtml,
} from './notebookDownload.js';
import { openDialog, confirmDialog } from './dialog.js';
import { toast } from './toast.js';

/** Textos fixos das ações do Caderno (traduzidos pelo catálogo, nos 8 idiomas). */
export const CREATE_NOTEBOOK_TEXTS = Object.freeze({
  grupo: 'Caderno de Estudos',
  criar: '📓 Criar Caderno',
  incrementar: '➕ Incrementar ao Caderno',
  converter: '📓 Converter em Caderno',
  ajudaArea:
    'O Caderno junta lições de um mesmo idioma, com revisão espaçada. Ele usa o material atual, com o progresso.',
  tituloCriar: 'Criar Caderno',
  tituloConverter: 'Converter em Caderno',
  tituloIncrementar: 'Incrementar ao Caderno',
  tituloCaderno: 'Título do Caderno',
  criador: 'Criado por (opcional)',
  idiomaCaderno: 'Idioma do Caderno',
  idiomaFixo: 'O idioma do Caderno não muda depois.',
  variante: 'Variante desta lição',
  ajudaVariante: 'Vem do material. A sua escolha vale mais que a detecção automática.',
  confirmarCriar: 'Criar Caderno',
  confirmarIncrementar: 'Acrescentar lição',
  cancelar: 'Cancelar',
  fechar: 'Fechar',
  enviar: 'Arquivo do Caderno (JSON, PDF ou EPUB)',
  ajudaEnviar: 'O arquivo enviado não é alterado: o app gera uma versão nova para baixar.',
  escolherJson: 'Escolher o JSON deste Caderno',
  lendo: 'Lendo o Caderno…',
  semArquivo: 'Envie o JSON, o PDF ou o EPUB do Caderno.',
  completoSemJson:
    'Você enviou um Caderno completo sem o JSON. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados: essa é a opção marcada no download.',
  pronto: 'Caderno pronto para baixar',
  criado: 'Caderno criado.',
  licaoAdicionada: 'Lição adicionada ao Caderno.',
  licoes: 'Lições',
  versao: 'Versão do conteúdo',
  idioma: 'Idioma',
  status: 'Status do caderno',
  ajudaDownload:
    'O JSON é o arquivo principal e é sempre oferecido. Escolha também o PDF, o EPUB ou os dois.',
});

const idiomaAtual = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
const nomeBase = (base) => BASE_LANGUAGES[base]?.nome || base;

/** Botões do Caderno na área de exportação, junto das opções PDF e EPUB. */
export function notebookButtonsHtml() {
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<div class="acoes acoes--exportacao" role="group" aria-label="${t.grupo}">
      <button type="button" class="btn btn--secundario" id="btnCriarCaderno">${t.criar}</button>
      <button type="button" class="btn btn--secundario" id="btnIncrementarCaderno">
        ${t.incrementar}
      </button>
    </div>
    <p class="campo__ajuda">${t.ajudaArea}</p>`;
}

/**
 * Liga os botões do Caderno de uma tela.
 * @param {HTMLElement} raiz
 * @param {() => object|null} obterMaterial campos de `criarPacote` do material atual (ou
 *   null, se não houver material para usar)
 */
export function bindNotebookButtons(raiz, obterMaterial) {
  raiz.querySelector('#btnCriarCaderno')?.addEventListener('click', () => {
    const material = obterMaterial();
    if (material) openCreateNotebook(material);
  });
  raiz.querySelector('#btnIncrementarCaderno')?.addEventListener('click', () => {
    const material = obterMaterial();
    if (material) openAppendLesson(material);
  });
}

/** Seletor da variante da lição, só nos idiomas com mais de uma variante. */
export function variantSelectHtml(material) {
  const opcoes = selectableVariants(material.idioma);
  if (!opcoes.length) return '';
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<label class="campo">
    <span class="campo__rotulo">${t.variante}</span>
    <select class="input" id="cadernoVariante">
      ${opcoes.map(
        (codigo) =>
          html`<option value="${codigo}" ${codigo === material.idioma ? html`selected` : ''}>
            ${LANGUAGES[codigo].nome}
          </option>`
      )}
    </select>
    <span class="campo__ajuda">${t.ajudaVariante}</span>
  </label>`;
}

/** Variante escolhida no diálogo (ou a do material, sem seletor). */
const varianteEscolhida = (dialogo, material) =>
  lessonVariant(material, dialogo.querySelector('#cadernoVariante')?.value);

/** Mostra um erro do Caderno no diálogo e num aviso, já no idioma da interface. */
export function showNotebookError(dialogo, erro) {
  // Recusas previstas (outro idioma, material que não converte) não são falhas do app.
  if (!(erro instanceof NotebookError)) console.error(erro);
  const mensagem = notebookErrorMessage(erro, idiomaAtual());
  dialogo.querySelector('[data-status-caderno]').textContent = mensagem;
  toast.erro(mensagem);
}

/**
 * Diálogo "Criar Caderno" (P5a) ou "Converter em Caderno" (P5b): título, criador e a
 * variante da lição. O idioma-base do Caderno vem da variante e não muda depois.
 * @param {object} material campos de `criarPacote` (o material atual ou o arquivo aberto)
 * @param {{converter?: boolean, hoje?: () => Date}} [opcoes]
 * @returns {Promise<object|null>} o Caderno criado, ou null se cancelado
 */
export function openCreateNotebook(material, { converter = false, hoje = () => new Date() } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  let criado = null;
  const { fechado } = openDialog({
    largo: true,
    titulo: converter ? t.tituloConverter : t.tituloCriar,
    corpo: html`<label class="campo">
        <span class="campo__rotulo">${t.tituloCaderno}</span>
        <input class="input" id="cadernoTitulo" maxlength="200" value="${material.titulo || ''}" />
      </label>
      <label class="campo">
        <span class="campo__rotulo">${t.criador}</span>
        <input class="input" id="cadernoCriador" maxlength="200" />
      </label>
      <p class="campo__ajuda">
        <strong>${t.idiomaCaderno}</strong>:
        <span data-idioma-caderno>${nomeBase(baseLanguage(material.idioma))}</span>.
        <span>${t.idiomaFixo}</span>
      </p>
      ${variantSelectHtml(material)}
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>${t.cancelar}</button>
        <button type="button" class="btn btn--primario" data-criar-caderno>
          ${t.confirmarCriar}
        </button>
      </div>`,
    ligar(dialogo, fechar) {
      dialogo.querySelector('[data-criar-caderno]').addEventListener('click', () => {
        const momento = hoje();
        try {
          const opcoes = {
            titulo: dialogo.querySelector('#cadernoTitulo').value,
            criador: dialogo.querySelector('#cadernoCriador').value,
            variante: varianteEscolhida(dialogo, material),
            hoje: momento,
          };
          criado = converter
            ? convertToNotebook(material, opcoes)
            : createNotebookFromMaterial(material, opcoes);
        } catch (erro) {
          showNotebookError(dialogo, erro);
          return;
        }
        fechar();
        toast.sucesso(t.criado);
        showNewVersion(criado, { hoje: momento });
      });
    },
  });
  return fechado.then(() => criado);
}

/** Texto da situação do envio no diálogo de incrementar. */
function htmlSituacaoEnvio(envio, erros) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const listaErros = erros.length
    ? html`<ul class="caderno-aviso" role="alert">
        ${erros.map((erro) => html`<li>${erro}</li>`)}
      </ul>`
    : '';
  if (envio.situacao === UPLOAD_STATES.PRONTO) {
    const { caderno } = envio.aberto;
    return html`${listaErros}
      <p class="campo__ajuda" data-caderno-enviado>
        <strong data-i18n-ignore>${caderno.titulo}</strong> ·
        <span>${t.licoes}</span>: ${caderno.sessoes.length} · <span>${t.versao}</span>:
        ${caderno.versaoConteudo} · <span>${t.idioma}</span>:
        <span>${nomeBase(caderno.idioma)}</span>
      </p>
      ${
        pendingBrokenCopyNotice(caderno)
          ? html`<p class="caderno-aviso" role="note">⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}</p>`
          : ''
      }
      ${envio.completo ? html`<p class="caderno-aviso" data-aviso-completo role="note">${t.completoSemJson}</p>` : ''}`;
  }
  if (envio.situacao === UPLOAD_STATES.AGUARDANDO) {
    return html`${listaErros}
      <p class="caderno-aviso" data-aguardando-json role="note">
        ${envio.quebrado ? NOTEBOOK_MESSAGES.copiaQuebrada : NOTEBOOK_MESSAGES.dependeDoJson}
      </p>
      <div class="acoes">
        <button type="button" class="btn btn--secundario btn--pequeno" data-escolher-json>
          ${t.escolherJson}
        </button>
        <button type="button" class="btn btn--secundario btn--pequeno" data-refazer-json>
          ${RECOVERY_TEXTS.botao}
        </button>
      </div>`;
  }
  if (envio.situacao === UPLOAD_STATES.VARIOS) {
    return html`${listaErros}
      <p class="caderno-aviso" role="alert">${UPLOAD_MESSAGES.varios}</p>`;
  }
  return html`${listaErros}
    <p class="campo__ajuda">${t.semArquivo}</p>`;
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado enviado (Prompt 11), com a
 * confirmação que mostra o resumo e as perdas, como a tela Revisar.
 * @param {object} leve o Caderno enviado sem a cópia do JSON
 * @param {Date} hoje a data da janela, a mesma das outras operações dela
 * @returns {Promise<object|null>} a entrada do Caderno refeito, ou null
 */
async function refazerJsonEnviado(leve, hoje) {
  const idioma = idiomaAtual();
  let resultado;
  try {
    resultado = await rebuildNotebookJson(leve.arquivoOriginal, {
      copiaQuebrada: leve.arquivo === 'quebrado',
      idioma,
      hoje,
    });
  } catch (erro) {
    console.error(erro);
    toast.erro(erro.message);
    return null;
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
  if (!ok) return null;
  toast.sucesso(RECOVERY_TEXTS.sucesso);
  return notebookEntry(caderno, `${leve.nomeArquivo.replace(/\.[^.]+$/, '')}.json`);
}

/**
 * Diálogo "Incrementar ao Caderno" (P5c): a pessoa envia o JSON, o PDF ou o EPUB do
 * Caderno, escolhe a variante da lição e acrescenta o material atual como lição nova. O
 * arquivo é validado antes de qualquer alteração e nunca é alterado.
 * @param {object} material campos de `criarPacote`
 * @param {object} [opcoes]
 * @param {() => Date} [opcoes.hoje]
 * @param {object} [opcoes.leitores] `lerPdf` e `lerEpub`, injetáveis para testes
 * @returns {Promise<object|null>} o Caderno com a lição nova, ou null se cancelado
 */
export function openAppendLesson(material, { hoje = () => new Date(), leitores = {} } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  let estado = emptyOpenNotebooksState();
  let erros = [];
  let resultado = null;
  const { fechado } = openDialog({
    largo: true,
    titulo: t.tituloIncrementar,
    corpo: html`<label class="campo">
        <span class="campo__rotulo">${t.enviar}</span>
        <input
          class="input"
          type="file"
          id="cadernoEnviado"
          accept=".json,.pdf,.epub,application/json,application/pdf,application/epub+zip"
          multiple
        />
        <span class="campo__ajuda">${t.ajudaEnviar}</span>
      </label>
      <div data-situacao-envio aria-live="polite">
        ${htmlSituacaoEnvio(uploadState(estado), erros)}
      </div>
      ${variantSelectHtml(material)}
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>${t.cancelar}</button>
        <button type="button" class="btn btn--primario" data-incrementar-caderno disabled>
          ${t.confirmarIncrementar}
        </button>
      </div>`,
    ligar(dialogo, fechar) {
      const entrada = dialogo.querySelector('#cadernoEnviado');
      const area = dialogo.querySelector('[data-situacao-envio]');
      const botao = dialogo.querySelector('[data-incrementar-caderno]');
      const atualizar = () => {
        const envio = uploadState(estado);
        render(area, htmlSituacaoEnvio(envio, erros));
        botao.disabled = envio.situacao !== UPLOAD_STATES.PRONTO;
        return envio;
      };

      entrada.addEventListener('change', async () => {
        const arquivos = Array.from(entrada.files || []);
        entrada.value = '';
        if (!arquivos.length) return;
        area.textContent = translate(t.lendo, idiomaAtual());
        botao.disabled = true;
        ({ estado, erros } = await readUploadedNotebook(arquivos, { estado, ...leitores }));
        atualizar();
      });

      area.addEventListener('click', async (e) => {
        if (e.target.closest('[data-escolher-json]')) {
          entrada.click();
          return;
        }
        const refazer = e.target.closest('[data-refazer-json]');
        if (!refazer) return;
        const envio = uploadState(estado);
        refazer.disabled = true;
        const refeito = await refazerJsonEnviado(envio.leve, hoje());
        refazer.disabled = false;
        if (!refeito) return;
        estado = registerOpenNotebook(estado, refeito);
        erros = [];
        atualizar();
      });

      botao.addEventListener('click', () => {
        const envio = uploadState(estado);
        if (envio.situacao !== UPLOAD_STATES.PRONTO) return;
        const momento = hoje();
        try {
          resultado = appendLessonFromMaterial(envio.aberto.caderno, material, {
            variante: varianteEscolhida(dialogo, material),
            hoje: momento,
          });
        } catch (erro) {
          showNotebookError(dialogo, erro);
          return;
        }
        fechar();
        toast.sucesso(t.licaoAdicionada);
        showNewVersion(resultado, { hoje: momento });
      });
    },
  });
  return fechado.then(() => resultado);
}

/**
 * Lista das lições do Caderno, com a variante (Decisão 22) e as datas de cada uma. Com
 * `editar`, cada lição ganha o seu botão "Editar" (Prompt 13), que leva o `id` da lição e o
 * índice do Caderno na lista da tela Revisar.
 * @param {object} caderno
 * @param {string} [idioma] idioma da interface
 * @param {{editar?: {caderno: number}}} [opcoes]
 */
export function lessonListHtml(caderno, idioma = idiomaAtual(), { editar } = {}) {
  const data = (rotulo, valor) => `${translate(rotulo, idioma)}: ${formatShortDate(valor, idioma)}`;
  return html`<ol class="caderno-licoes" data-lista-licoes data-i18n-ignore>
    ${notebookLessons(caderno, idioma).map((licao) => {
      const rotulo = translate(`Lição ${licao.numero}`, idioma);
      return html`<li>
        <strong>${rotulo}</strong> ·
        ${translate(typeName(licao.modo, { plural: licao.modo !== 'texto', maiuscula: true }), idioma)}
        · ${licao.titulo}
        <span class="texto-suave texto-pequeno"
          >${translate('Idioma', idioma)}: ${licao.nomeIdioma}</span
        >
        <span class="texto-suave texto-pequeno" data-datas-licao
          >${data('Criado em', licao.dataCriacao)} · ${data('Revisar em', licao.dataRevisao)}</span
        >
        ${
          editar
            ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-editar-licao="${licao.id}"
                data-caderno="${editar.caderno}"
                aria-label="${translate('✏️ Editar', idioma).replace(/^\S+\s+/, '')} · ${rotulo}"
              >
                ${translate('✏️ Editar', idioma)}
              </button>`
            : ''
        }
      </li>`;
    })}
  </ol>`;
}

/**
 * Versão nova do Caderno para download (P5g): status do caderno, o aviso de revisões
 * pendentes (quando há lições atrasadas ou para hoje), as lições e o painel de download do
 * Prompt 10, aberto, com o JSON sempre oferecido. Todos os arquivos usam o mesmo momento
 * (nome-base) e a mesma versão (`cadernoParaDownload`, que consome o aviso da cópia
 * quebrada uma vez). O PDF e o EPUB levam o `evento`: a lição nova (padrão) ou a lição
 * editada (Prompt 13).
 * @param {object} caderno Caderno novo (criado, com a lição nova ou com a lição editada)
 * @param {{hoje?: Date, evento?: string, opcoesDownload?: object}} [opcoes]
 *   `opcoesDownload` vai para `baixarDoPainel` (carregadores e `baixar`, injetáveis para
 *   testes)
 */
export function showNewVersion(caderno, { hoje = new Date(), evento, opcoesDownload = {} } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const situacao = newVersionState(caderno, { hoje, ...(evento ? { evento } : {}) });
  const versao = notebookForDownload(caderno);
  return openDialog({
    largo: true,
    titulo: t.pronto,
    corpo: html`<div data-nova-versao>
        <p class="campo__ajuda">
          <strong data-i18n-ignore>${caderno.titulo}</strong> · <span>${t.versao}</span>:
          ${caderno.versaoConteudo} · <span>${t.idioma}</span>:
          <span>${nomeBase(caderno.idioma)}</span>
        </p>
        <p class="campo__ajuda" data-status-novo>
          <strong>${t.status}</strong>: <span>${situacao.status}</span>
        </p>
        ${
          situacao.aviso
            ? html`<p class="caderno-aviso" data-aviso-pendentes role="note">⚠️ ${situacao.aviso}</p>`
            : ''
        }
        <p class="campo__rotulo">${t.licoes}</p>
        ${lessonListHtml(caderno)}
        <p class="campo__ajuda">${t.ajudaDownload}</p>
        ${notebookDownloadHtml('novo', undefined, {
          avisoCopiaQuebrada: pendingBrokenCopyNotice(caderno),
          aberto: true,
        })}
      </div>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--secundario" data-fechar>${t.fechar}</button>
      </div>`,
    ligar(dialogo) {
      const painel = dialogo.querySelector('[data-download-caderno]');
      painel.addEventListener('change', () => updateDownloadPanel(painel));
      painel.addEventListener('click', (e) => {
        const botao = e.target.closest('[data-baixar]');
        if (!botao) return;
        downloadFromPanel(painel, botao, versao, {
          hoje,
          idiomaInterface: idiomaAtual(),
          evento: situacao.evento,
          ...opcoesDownload,
        });
      });
    },
  });
}
