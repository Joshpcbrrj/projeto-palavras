/**
 * Criar, converter e incrementar um Caderno (fases P5a, P5b, P5c, P5g e P7): os botões da
 * área de exportação, os diálogos de cada ação e a versão nova para download.
 *
 * A lógica fica em `js/study/caderno-material.js` (criar, converter, incrementar e idioma) e
 * em `js/services/caderno-enviado.js` (ler o Caderno enviado); o download usa o painel do
 * Prompt 10 (`cadernoDownload.js`), com a versão montada por `cadernoParaDownload`.
 */

import { IDIOMAS, IDIOMAS_BASE, IDIOMA_INTERFACE_PADRAO, idiomaBase, nomeTipo } from '../config.js';
import { html, render } from '../core/dom.js';
import { formatarDataCurta } from '../core/utils.js';
import { cadernoParaDownload } from '../services/caderno-arquivos.js';
import {
  SITUACOES_ENVIO,
  MENSAGENS_ENVIO,
  lerCadernoEnviado,
  situacaoEnvio,
} from '../services/caderno-enviado.js';
import {
  TEXTOS_RECUPERACAO,
  formatarTexto,
  refazerJsonDoCaderno,
} from '../services/caderno-recuperar.js';
import { traduzir } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { entradaCaderno } from '../pdf/importer.js';
import { ErroCaderno, MENSAGENS_CADERNO, avisoCopiaQuebradaPendente } from '../study/caderno.js';
import {
  converterEmCaderno,
  criarCadernoDoMaterial,
  incrementarComMaterial,
  licoesDoCaderno,
  mensagemErroCaderno,
  situacaoNovaVersao,
  varianteDaLicao,
  variantesEscolhiveis,
} from '../study/caderno-material.js';
import { estadoCadernosVazio, registrarCadernoAberto } from '../study/cadernos-abertos.js';
import { atualizarPainelDownload, baixarDoPainel, htmlDownloadCaderno } from './cadernoDownload.js';
import { confirmar } from './dialog.js';
import { toast } from './toast.js';

/** Textos fixos das ações do Caderno (traduzidos pelo catálogo, nos 8 idiomas). */
export const TEXTOS_CRIAR_CADERNO = Object.freeze({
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

const idiomaAtual = () => settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;
const nomeBase = (base) => IDIOMAS_BASE[base]?.nome || base;

/** Botões do Caderno na área de exportação, junto das opções PDF e EPUB. */
export function htmlBotoesCaderno() {
  const t = TEXTOS_CRIAR_CADERNO;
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
export function ligarBotoesCaderno(raiz, obterMaterial) {
  raiz.querySelector('#btnCriarCaderno')?.addEventListener('click', () => {
    const material = obterMaterial();
    if (material) abrirCriarCaderno(material);
  });
  raiz.querySelector('#btnIncrementarCaderno')?.addEventListener('click', () => {
    const material = obterMaterial();
    if (material) abrirIncrementarCaderno(material);
  });
}

/**
 * Diálogo modal com conteúdo próprio. Os botões com `data-fechar` fecham; `ligar` recebe o
 * diálogo e a função de fechar, para os outros botões.
 * @returns {{dialogo: HTMLDialogElement, fechado: Promise<void>, fechar: Function}}
 */
export function mostrarDialogo({ titulo, corpo, ligar }) {
  const dialogo = document.createElement('dialog');
  dialogo.className = 'dialogo dialogo--largo';
  dialogo.setAttribute('aria-labelledby', 'dialogoCadernoTitulo');
  render(
    dialogo,
    html`<div class="dialogo__conteudo">
      <h2 id="dialogoCadernoTitulo" class="dialogo__titulo">${titulo}</h2>
      ${corpo}
    </div>`
  );
  document.body.appendChild(dialogo);
  let resolver;
  const fechado = new Promise((resolve) => (resolver = resolve));
  const fechar = () => {
    if (!dialogo.isConnected) return;
    if (typeof dialogo.close === 'function' && dialogo.open) dialogo.close();
    dialogo.remove();
    resolver();
  };
  dialogo.addEventListener('cancel', (e) => {
    e.preventDefault();
    fechar();
  });
  dialogo.addEventListener('click', (e) => {
    if (e.target.closest('[data-fechar]')) fechar();
  });
  if (typeof dialogo.showModal === 'function') dialogo.showModal();
  else dialogo.setAttribute('open', '');
  ligar?.(dialogo, fechar);
  dialogo.querySelector('input, select, .btn--primario')?.focus();
  return { dialogo, fechado, fechar };
}

/** Seletor da variante da lição, só nos idiomas com mais de uma variante. */
export function htmlSeletorVariante(material) {
  const opcoes = variantesEscolhiveis(material.idioma);
  if (!opcoes.length) return '';
  const t = TEXTOS_CRIAR_CADERNO;
  return html`<label class="campo">
    <span class="campo__rotulo">${t.variante}</span>
    <select class="input" id="cadernoVariante">
      ${opcoes.map(
        (codigo) =>
          html`<option value="${codigo}" ${codigo === material.idioma ? html`selected` : ''}>
            ${IDIOMAS[codigo].nome}
          </option>`
      )}
    </select>
    <span class="campo__ajuda">${t.ajudaVariante}</span>
  </label>`;
}

/** Variante escolhida no diálogo (ou a do material, sem seletor). */
const varianteEscolhida = (dialogo, material) =>
  varianteDaLicao(material, dialogo.querySelector('#cadernoVariante')?.value);

/** Mostra um erro do Caderno no diálogo e num aviso, já no idioma da interface. */
export function mostrarErroCaderno(dialogo, erro) {
  // Recusas previstas (outro idioma, material que não converte) não são falhas do app.
  if (!(erro instanceof ErroCaderno)) console.error(erro);
  const mensagem = mensagemErroCaderno(erro, idiomaAtual());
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
export function abrirCriarCaderno(material, { converter = false, hoje = () => new Date() } = {}) {
  const t = TEXTOS_CRIAR_CADERNO;
  let criado = null;
  const { fechado } = mostrarDialogo({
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
        <span data-idioma-caderno>${nomeBase(idiomaBase(material.idioma))}</span>.
        <span>${t.idiomaFixo}</span>
      </p>
      ${htmlSeletorVariante(material)}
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
            ? converterEmCaderno(material, opcoes)
            : criarCadernoDoMaterial(material, opcoes);
        } catch (erro) {
          mostrarErroCaderno(dialogo, erro);
          return;
        }
        fechar();
        toast.sucesso(t.criado);
        mostrarNovaVersao(criado, { hoje: momento });
      });
    },
  });
  return fechado.then(() => criado);
}

/** Texto da situação do envio no diálogo de incrementar. */
function htmlSituacaoEnvio(envio, erros) {
  const t = TEXTOS_CRIAR_CADERNO;
  const listaErros = erros.length
    ? html`<ul class="caderno-aviso" role="alert">
        ${erros.map((erro) => html`<li>${erro}</li>`)}
      </ul>`
    : '';
  if (envio.situacao === SITUACOES_ENVIO.PRONTO) {
    const { caderno } = envio.aberto;
    return html`${listaErros}
      <p class="campo__ajuda" data-caderno-enviado>
        <strong data-i18n-ignore>${caderno.titulo}</strong> ·
        <span>${t.licoes}</span>: ${caderno.sessoes.length} · <span>${t.versao}</span>:
        ${caderno.versaoConteudo} · <span>${t.idioma}</span>:
        <span>${nomeBase(caderno.idioma)}</span>
      </p>
      ${
        avisoCopiaQuebradaPendente(caderno)
          ? html`<p class="caderno-aviso" role="note">⚠️ ${MENSAGENS_CADERNO.avisoCopiaQuebrada}</p>`
          : ''
      }
      ${envio.completo ? html`<p class="caderno-aviso" data-aviso-completo role="note">${t.completoSemJson}</p>` : ''}`;
  }
  if (envio.situacao === SITUACOES_ENVIO.AGUARDANDO) {
    return html`${listaErros}
      <p class="caderno-aviso" data-aguardando-json role="note">
        ${envio.quebrado ? MENSAGENS_CADERNO.copiaQuebrada : MENSAGENS_CADERNO.dependeDoJson}
      </p>
      <div class="acoes">
        <button type="button" class="btn btn--secundario btn--pequeno" data-escolher-json>
          ${t.escolherJson}
        </button>
        <button type="button" class="btn btn--secundario btn--pequeno" data-refazer-json>
          ${TEXTOS_RECUPERACAO.botao}
        </button>
      </div>`;
  }
  if (envio.situacao === SITUACOES_ENVIO.VARIOS) {
    return html`${listaErros}
      <p class="caderno-aviso" role="alert">${MENSAGENS_ENVIO.varios}</p>`;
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
    resultado = await refazerJsonDoCaderno(leve.arquivoOriginal, {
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
  const ok = await confirmar({
    titulo: TEXTOS_RECUPERACAO.titulo,
    mensagem: formatarTexto(TEXTOS_RECUPERACAO.resumo, resumo, idioma),
    detalhes: html`<div data-i18n-ignore data-perdas-recuperacao>
      <p>${traduzir(TEXTOS_RECUPERACAO.perdas, idioma)}</p>
      <ul>
        ${perdas.map((perda) => html`<li>${perda}</li>`)}
      </ul>
    </div>`,
    confirmar: TEXTOS_RECUPERACAO.confirmar,
  });
  if (!ok) return null;
  toast.sucesso(TEXTOS_RECUPERACAO.sucesso);
  return entradaCaderno(caderno, `${leve.nomeArquivo.replace(/\.[^.]+$/, '')}.json`);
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
export function abrirIncrementarCaderno(material, { hoje = () => new Date(), leitores = {} } = {}) {
  const t = TEXTOS_CRIAR_CADERNO;
  let estado = estadoCadernosVazio();
  let erros = [];
  let resultado = null;
  const { fechado } = mostrarDialogo({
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
        ${htmlSituacaoEnvio(situacaoEnvio(estado), erros)}
      </div>
      ${htmlSeletorVariante(material)}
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
        const envio = situacaoEnvio(estado);
        render(area, htmlSituacaoEnvio(envio, erros));
        botao.disabled = envio.situacao !== SITUACOES_ENVIO.PRONTO;
        return envio;
      };

      entrada.addEventListener('change', async () => {
        const arquivos = Array.from(entrada.files || []);
        entrada.value = '';
        if (!arquivos.length) return;
        area.textContent = traduzir(t.lendo, idiomaAtual());
        botao.disabled = true;
        ({ estado, erros } = await lerCadernoEnviado(arquivos, { estado, ...leitores }));
        atualizar();
      });

      area.addEventListener('click', async (e) => {
        if (e.target.closest('[data-escolher-json]')) {
          entrada.click();
          return;
        }
        const refazer = e.target.closest('[data-refazer-json]');
        if (!refazer) return;
        const envio = situacaoEnvio(estado);
        refazer.disabled = true;
        const refeito = await refazerJsonEnviado(envio.leve, hoje());
        refazer.disabled = false;
        if (!refeito) return;
        estado = registrarCadernoAberto(estado, refeito);
        erros = [];
        atualizar();
      });

      botao.addEventListener('click', () => {
        const envio = situacaoEnvio(estado);
        if (envio.situacao !== SITUACOES_ENVIO.PRONTO) return;
        const momento = hoje();
        try {
          resultado = incrementarComMaterial(envio.aberto.caderno, material, {
            variante: varianteEscolhida(dialogo, material),
            hoje: momento,
          });
        } catch (erro) {
          mostrarErroCaderno(dialogo, erro);
          return;
        }
        fechar();
        toast.sucesso(t.licaoAdicionada);
        mostrarNovaVersao(resultado, { hoje: momento });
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
export function htmlListaLicoes(caderno, idioma = idiomaAtual(), { editar } = {}) {
  const data = (rotulo, valor) =>
    `${traduzir(rotulo, idioma)}: ${formatarDataCurta(valor, idioma)}`;
  return html`<ol class="caderno-licoes" data-lista-licoes data-i18n-ignore>
    ${licoesDoCaderno(caderno, idioma).map((licao) => {
      const rotulo = traduzir(`Lição ${licao.numero}`, idioma);
      return html`<li>
        <strong>${rotulo}</strong> ·
        ${traduzir(nomeTipo(licao.modo, { plural: licao.modo !== 'texto', maiuscula: true }), idioma)}
        · ${licao.titulo}
        <span class="texto-suave texto-pequeno"
          >${traduzir('Idioma', idioma)}: ${licao.nomeIdioma}</span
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
                aria-label="${traduzir('✏️ Editar', idioma).replace(/^\S+\s+/, '')} · ${rotulo}"
              >
                ${traduzir('✏️ Editar', idioma)}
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
export function mostrarNovaVersao(
  caderno,
  { hoje = new Date(), evento, opcoesDownload = {} } = {}
) {
  const t = TEXTOS_CRIAR_CADERNO;
  const situacao = situacaoNovaVersao(caderno, { hoje, ...(evento ? { evento } : {}) });
  const versao = cadernoParaDownload(caderno);
  return mostrarDialogo({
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
        ${htmlListaLicoes(caderno)}
        <p class="campo__ajuda">${t.ajudaDownload}</p>
        ${htmlDownloadCaderno('novo', undefined, {
          avisoCopiaQuebrada: avisoCopiaQuebradaPendente(caderno),
          aberto: true,
        })}
      </div>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--secundario" data-fechar>${t.fechar}</button>
      </div>`,
    ligar(dialogo) {
      const painel = dialogo.querySelector('[data-download-caderno]');
      painel.addEventListener('change', () => atualizarPainelDownload(painel));
      painel.addEventListener('click', (e) => {
        const botao = e.target.closest('[data-baixar]');
        if (!botao) return;
        baixarDoPainel(painel, botao, versao, {
          hoje,
          idiomaInterface: idiomaAtual(),
          evento: situacao.evento,
          ...opcoesDownload,
        });
      });
    },
  });
}
