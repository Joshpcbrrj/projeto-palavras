/**
 * Revisão de arquivos: abre PDFs (novos e antigos), TXT e JSON e, numa área própria,
 * arquivos EPUB; detecta o tipo de cada um e permite retomar o estudo, ouvir o texto
 * ou combinar listas.
 */

import { IDIOMAS, IDIOMAS_BASE, IDIOMA_INTERFACE_PADRAO, TIPOS, nomeTipo } from '../config.js';
import { $, baixarArquivo, html, render } from '../core/dom.js';
import { ROTAS, navegar } from '../core/nav.js';
import { formatarDataBR, formatarDataExtenso, slug, unicos } from '../core/utils.js';
import { montarCalendario } from '../study/caderno-conteudo.js';
import { traduzir } from '../services/i18n.js';
import { statusRevisao } from '../pdf/format.js';
import { ORIGENS, ehArquivoDeAudio, lerArquivo } from '../pdf/importer.js';
import {
  FORMATO_CADERNO,
  MENSAGENS_CADERNO,
  avisoCopiaQuebradaPendente,
} from '../study/caderno.js';
import { compararVersoes, registrarCadernoAberto } from '../study/cadernos-abertos.js';
import { TEXTOS_ARQUIVOS_CADERNO } from '../study/caderno-conteudo.js';
import { ARQUIVOS_CADERNO, entradaCaderno } from '../pdf/importer.js';
import {
  TEXTOS_RECUPERACAO,
  formatarTexto,
  refazerJsonDoCaderno,
} from '../services/caderno-recuperar.js';
import {
  FORMATOS_CADERNO,
  JEITOS_GUARDAR,
  avisoFaltouNoZip,
  baixarZipCaderno,
  cadernoParaDownload,
} from '../services/caderno-arquivos.js';
import {
  atualizarPainelDownload,
  baixarDoPainel,
  htmlDownloadCaderno,
} from '../ui/cadernoDownload.js';
import {
  mensagemRevisoesHoje,
  recordeSequencia,
  sequenciaAtual,
  situacaoRevisoes,
  statusCaderno,
} from '../study/caderno-estudo.js';
import { ehArquivoEpub, lerArquivoEpub } from '../epub/importer.js';
import { settings } from '../services/settings.js';
import { contarPalavras, extrairFrases, extrairPalavras } from '../text/extract.js';
import { cabecalhoTela, estadoVazio, seloRevisao } from '../ui/components.js';
import { confirmar } from '../ui/dialog.js';
import { traducoesConhecidas } from '../services/export.js';
import { exportarEpubComBotao, exportarPdfComBotao } from '../ui/exportActions.js';
import { toast } from '../ui/toast.js';
import { TEXTOS_CRIAR_CADERNO, abrirCriarCaderno, htmlListaLicoes } from '../ui/cadernoAcoes.js';
import { TEXTOS_EDITAR_LICAO, abrirEditarLicao } from '../ui/cadernoEditar.js';
import { materialConvertivel } from '../study/caderno-material.js';
import { gerarTsvAnki } from '../services/tsv.js';

/** Textos e leitores de cada área de arquivos: PDF e outros formatos, e EPUB. */
const FORMATOS = {
  PDF: {
    ler: lerArquivo,
    audio: 'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.`,
  },
  EPUB: {
    ler: lerArquivoEpub,
    audio: 'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.`,
  },
};

const ICONES = { [TIPOS.PALAVRAS]: '📖', [TIPOS.FRASES]: '💬', [TIPOS.TEXTO]: '🎧' };

// Os arquivos abertos continuam disponíveis ao voltar para esta tela durante a visita.
let materiaisAbertos = [];
// Cadernos de Estudos abertos (JSON, PDF ou EPUB), separados dos materiais avulsos.
let cadernosAbertos = [];
// Cadernos leves (PDF ou EPUB sem a cópia dos dados) aguardando o JSON do mesmo Caderno.
let cadernosLeves = [];
// Primeiro download de cada Caderno nesta visita: o momento (todos os arquivos baixados
// depois usam o mesmo nome-base) e o Caderno dessa versão, com um aviso de cópia quebrada
// descontado (Prompt 11). `origem` é o Caderno aberto de onde ele saiu.
let momentosDownload = new Map();

/** Lembrete fixo (P10): o JSON é o arquivo principal do Caderno. */
export const LEMBRETE_CADERNO =
  'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.';
/**
 * Aviso dos arquivos avulsos da versão 3 (Decisões 24 e 51): deixam de abrir no app na
 * 4.0.0. Os Cadernos são convertidos, então o aviso não fala deles.
 */
export const AVISO_ARQUIVOS_VERSAO_3 =
  'Aviso: a partir da versão 4.0.0, os PDFs, EPUBs e JSONs de progresso avulsos desta versão deixam de abrir no app. O PDF e o EPUB continuam legíveis em qualquer leitor. Para guardar o progresso, transforme o material num Caderno: os Cadernos serão convertidos.';
const AVISO_COMPLETO_ABERTO = 'Você abriu um Caderno completo.';
/** Selo do Caderno com a cópia do JSON quebrada, aguardando o JSON (Prompt 11). */
export const SELO_COPIA_QUEBRADA = 'Cópia do JSON quebrada';

/** Há um Caderno em uso nesta tela (JSON ou arquivo do Caderno aberto). */
const temCadernoEmUso = () => cadernosAbertos.length > 0 || cadernosLeves.length > 0;

/** Há um arquivo avulso do app aberto (PDF, EPUB ou JSON de progresso), e não texto livre. */
const temAvulsoDoApp = () =>
  materiaisAbertos.some((m) => m.origem === ORIGENS.PACOTE || m.origem === ORIGENS.LEGADO);

/** Formato do arquivo do Caderno pelo nome (para oferecer o leve no mesmo formato). */
const formatoDoArquivo = (nome) =>
  /\.epub$/i.test(nome) ? FORMATOS_CADERNO.EPUB : FORMATOS_CADERNO.PDF;

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */
const idiomaAtual = () => settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;

/**
 * Calendário de estudo de um Caderno aberto (P9c), calculado com a data de hoje: as
 * mesmas semanas do PDF e do EPUB, com o rótulo completo de cada dia para leitores de
 * tela. Os textos já saem no idioma da interface (`data-i18n-ignore`) e o bloco é
 * redesenhado quando o idioma muda.
 */
export function htmlCalendarioCaderno(caderno, { hoje = new Date(), idioma = idiomaAtual() } = {}) {
  const calendario = montarCalendario(caderno, { hoje, idiomaInterface: idioma });
  const { proximaRevisao } = situacaoRevisoes(caderno, { hoje });
  const proxima = proximaRevisao
    ? formatarDataExtenso(proximaRevisao, idioma)
    : traduzir('Nenhuma revisão futura', idioma);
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
      <strong>${traduzir('Próxima revisão', idioma)}:</strong> ${proxima}
    </p>`;
}

export class ReviewScreen {
  montar(raiz) {
    this.raiz = raiz;
    this.aoMudarIdioma = () => this.atualizarCalendarios();
    document.addEventListener('idioma-interface-alterado', this.aoMudarIdioma);
    this.desenhar();
  }

  desmontar() {
    document.removeEventListener('idioma-interface-alterado', this.aoMudarIdioma);
  }

  /**
   * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
   * interface (datas e rótulos formatados ao desenhar).
   */
  atualizarCalendarios() {
    // Os blocos são redesenhados junto com a lista, então cada índice tem o seu Caderno.
    for (const bloco of this.raiz.querySelectorAll('[data-calendario-caderno]')) {
      const { caderno } = cadernosAbertos[Number(bloco.dataset.calendarioCaderno)];
      render(bloco, htmlCalendarioCaderno(caderno));
    }
    for (const bloco of this.raiz.querySelectorAll('[data-lista-caderno]')) {
      const indice = Number(bloco.dataset.listaCaderno);
      const { caderno } = cadernosAbertos[indice];
      render(bloco, htmlListaLicoes(caderno, undefined, { editar: { caderno: indice } }));
    }
  }

  desenhar() {
    render(
      this.raiz,
      html`
        <section class="tela">
          <div id="lembreteCaderno">${this.htmlLembrete()}</div>
          <div class="cartao">
            ${cabecalhoTela({
              icone: '📂',
              titulo: 'Abrir arquivo para estudar ou revisar',
              subtitulo:
                'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.',
            })}
            <label class="area-arquivos" id="areaArquivos" tabindex="0">
              <input
                type="file"
                id="entradaArquivos"
                accept=".pdf,.txt,.md,.srt,.vtt,.json,application/pdf,text/plain,text/vtt,application/json"
                multiple
                hidden
              />
              <span class="area-arquivos__icone" aria-hidden="true">📥</span>
              <span class="area-arquivos__titulo"
                >Arraste os arquivos aqui ou clique para escolher</span
              >
              <span class="area-arquivos__ajuda"
                >PDF, TXT, MD ou JSON · vários arquivos de uma vez</span
              >
            </label>
            <label class="area-arquivos" id="areaEpub" tabindex="0">
              <input
                type="file"
                id="entradaEpub"
                accept=".epub,application/epub+zip"
                multiple
                hidden
              />
              <span class="area-arquivos__icone" aria-hidden="true">📚</span>
              <span class="area-arquivos__titulo"
                >Arraste arquivos EPUB aqui ou clique para escolher</span
              >
              <span class="area-arquivos__ajuda"
                >EPUB do app ou de outras fontes · vários arquivos de uma vez</span
              >
            </label>
            <p class="campo__ajuda" id="statusArquivos" aria-live="polite"></p>
          </div>
          <div id="areaMateriais">${this.htmlMateriais()}</div>
        </section>
      `
    );
    this.ligar();
  }

  /**
   * Topo da tela: o lembrete, só quando um Caderno está em uso, e o aviso da versão 3, só
   * quando um arquivo avulso do app está aberto.
   */
  htmlLembrete() {
    return html`${
      temCadernoEmUso()
        ? html`<p class="lembrete-caderno" role="note">📓 ${LEMBRETE_CADERNO}</p>`
        : ''
    }${
      temAvulsoDoApp()
        ? html`<p class="aviso-versao-3" role="note" data-aviso-versao-3>
          ⚠️ ${AVISO_ARQUIVOS_VERSAO_3}
        </p>`
        : ''
    }`;
  }

  /**
   * Avisos de um Caderno aberto (P10): o Caderno completo repete o aviso de baixar separados
   * e oferece o JSON e o Caderno leve; arquivos do mesmo id com versões diferentes dizem
   * qual é o mais recente.
   */
  htmlAvisosCaderno(aberto, indice) {
    const versoes = compararVersoes(aberto);
    const completo = aberto.arquivo === ARQUIVOS_CADERNO.COMPLETO;
    return html`${
      avisoCopiaQuebradaPendente(aberto.caderno)
        ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
          ⚠️ ${MENSAGENS_CADERNO.avisoCopiaQuebrada}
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
          <p>${AVISO_COMPLETO_ABERTO} ${TEXTOS_ARQUIVOS_CADERNO.separados}</p>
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

  htmlMateriais() {
    if (!materiaisAbertos.length && !cadernosAbertos.length && !cadernosLeves.length) {
      return html`<div class="cartao">
        ${estadoVazio({
          icone: '🗂️',
          titulo: 'Nenhum arquivo aberto',
          texto:
            'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.',
        })}
      </div>`;
    }

    return html`${this.htmlCadernos()}${materiaisAbertos.length ? this.htmlListaMateriais() : ''}`;
  }

  /**
   * Cadernos abertos: informações, revisões de hoje, sequência e calendário de estudo ao
   * vivo, calculados com a data de hoje e não com a data em que o arquivo foi gerado
   * (consultar e revisar vêm na fase P6).
   */
  htmlCadernos() {
    const total = cadernosAbertos.length + cadernosLeves.length;
    if (!total) return '';
    const hoje = new Date();
    const dias = (rotulo, n) => (n === 1 ? `${rotulo}: 1 dia` : `${rotulo}: ${n} dias`);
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
          ${cadernosAbertos.map((aberto, indice) => {
            const { caderno, nomeArquivo } = aberto;
            const proxima = caderno.sessoes.map((s) => s.dataRevisao).sort()[0];
            const sessoes = caderno.sessoes.length;
            return html`<li class="material material--caderno">
              <div class="material__icone" aria-hidden="true">📓</div>
              <div class="material__info">
                <p class="material__titulo">${caderno.titulo}</p>
                <p class="material__meta">
                  <span>${sessoes === 1 ? '1 lição' : `${sessoes} lições`}</span> ·
                  <span>Versão ${caderno.versaoConteudo}</span> ·
                  <span>${IDIOMAS_BASE[caderno.idioma].nome}</span> ·
                  <span data-i18n-ignore>${nomeArquivo}</span>
                </p>
                <p class="material__selos">
                  <span class="selo selo--neutro">Caderno de Estudos</span>
                  ${seloRevisao(statusRevisao({ revisarEm: proxima }))}
                  ${
                    caderno.recuperadoEm
                      ? html`<span class="selo selo--aviso" data-selo-recuperado
                        >${TEXTOS_RECUPERACAO.selo}</span
                      >`
                      : ''
                  }
                  ${
                    aberto.editado
                      ? html`<span class="selo selo--aviso" data-selo-editado
                        >${TEXTOS_EDITAR_LICAO.seloEditado}</span
                      >`
                      : ''
                  }
                </p>
                <div class="material__painel" data-painel-caderno>
                  <p class="material__revisoes">
                    <strong>${mensagemRevisoesHoje(caderno, { hoje })}</strong>
                  </p>
                  <p class="material__meta">
                    <span class="material__item"
                      >${dias('Sequência atual', sequenciaAtual(caderno, { hoje }))}</span
                    >
                    ·
                    <span class="material__item">${dias('Recorde', recordeSequencia(caderno))}</span>
                  </p>
                  <p class="material__meta">${statusCaderno(caderno, { hoje })}</p>
                  <div
                    class="calendario-estudo"
                    data-calendario-caderno="${indice}"
                    data-i18n-ignore
                  >
                    ${htmlCalendarioCaderno(caderno, { hoje })}
                  </div>
                </div>
                <details
                  class="caderno-licoes__painel"
                  data-licoes-caderno
                  ${aberto.editado ? html`open` : ''}
                >
                  <summary>${TEXTOS_CRIAR_CADERNO.licoes} (${sessoes})</summary>
                  <div data-lista-caderno="${indice}">
                    ${htmlListaLicoes(caderno, undefined, { editar: { caderno: indice } })}
                  </div>
                </details>
                ${this.htmlAvisosCaderno(aberto, indice)}
                ${htmlDownloadCaderno(indice, undefined, {
                  avisoCopiaQuebrada: avisoCopiaQuebradaPendente(aberto.caderno),
                })}
              </div>
            </li>`;
          })}
          ${cadernosLeves.map((leve, indice) =>
            leve.arquivo === ARQUIVOS_CADERNO.QUEBRADO
              ? this.htmlCadernoQuebrado(leve, indice)
              : this.htmlCadernoLeve(leve, indice)
          )}
        </ul>
      </div>
    `;
  }

  /**
   * Botão "Refazer o JSON a partir das lições" (Prompt 11): no Caderno quebrado e no leve
   * sozinho, quando a pessoa não tem o JSON.
   */
  htmlBotaoRecuperar(indice) {
    return html`<div class="material__acoes">
      <button type="button" class="btn btn--secundario btn--pequeno" data-recuperar-caderno="${indice}">
        ${TEXTOS_RECUPERACAO.botao}
      </button>
    </div>`;
  }

  /** Caderno leve aberto sem o JSON: depende do JSON, então a tela pede o arquivo. */
  htmlCadernoLeve({ nomeArquivo, identificacao }, indice) {
    return html`<li class="material material--caderno" data-caderno-leve>
      <div class="material__icone" aria-hidden="true">📓</div>
      <div class="material__info">
        <p class="material__titulo" data-i18n-ignore>${nomeArquivo}</p>
        <p class="material__meta">
          <span>Versão ${identificacao.versaoConteudo}</span> ·
          <span data-i18n-ignore>${identificacao.id}</span>
        </p>
        <p class="material__selos">
          <span class="selo selo--aviso">Aguardando o JSON</span>
        </p>
        <p class="material__revisoes"><strong>${MENSAGENS_CADERNO.dependeDoJson}</strong></p>
        ${this.htmlBotaoRecuperar(indice)}
      </div>
    </li>`;
  }

  /**
   * Caderno com a cópia do JSON quebrada, sem o JSON (Prompt 11): pede o JSON separado ou
   * outro Caderno íntegro do mesmo id.
   */
  htmlCadernoQuebrado({ nomeArquivo, identificacao }, indice) {
    return html`<li class="material material--caderno" data-caderno-quebrado>
      <div class="material__icone" aria-hidden="true">📓</div>
      <div class="material__info">
        <p class="material__titulo" data-i18n-ignore>${nomeArquivo}</p>
        <p class="material__meta">
          <span>Versão ${identificacao.versaoConteudo}</span> ·
          <span data-i18n-ignore>${identificacao.id}</span>
        </p>
        <p class="material__selos">
          <span class="selo selo--aviso">${SELO_COPIA_QUEBRADA}</span>
        </p>
        <p class="material__revisoes"><strong>${MENSAGENS_CADERNO.copiaQuebrada}</strong></p>
        ${this.htmlBotaoRecuperar(indice)}
      </div>
    </li>`;
  }

  htmlListaMateriais() {
    // Só combina arquivos do mesmo tipo e do mesmo idioma (a pronúncia depende do idioma).
    const grupos = new Map();
    for (const m of materiaisAbertos) {
      if (m.tipo === TIPOS.TEXTO) continue;
      const chave = `${m.tipo}|${m.idioma}`;
      if (!grupos.has(chave)) grupos.set(chave, { tipo: m.tipo, idioma: m.idioma, arquivos: 0 });
      grupos.get(chave).arquivos++;
    }
    const combinaveis = [...grupos.values()]
      .filter((c) => c.arquivos > 1)
      .map((c) => ({ ...c, itens: this.itensCombinados(c.tipo, c.idioma) }));

    return html`
      <div class="cartao">
        <div class="secao__cabecalho">
          <h3 class="secao__titulo">Arquivos abertos (${materiaisAbertos.length})</h3>
          <div class="acoes">
            <button type="button" class="btn btn--fantasma btn--pequeno" id="btnLimparLista">
              ✕ Limpar lista
            </button>
          </div>
        </div>
        <ul class="materiais">
          ${materiaisAbertos.map((m, i) => this.htmlMaterial(m, i))}
        </ul>
      </div>
      ${combinaveis.map(
        (c) => html`
          <div class="cartao cartao--info">
            <h3 class="secao__titulo">
              🔗 Combinar ${nomeTipo(c.tipo)} · ${IDIOMAS[c.idioma]?.bandeira || ''}
              ${IDIOMAS[c.idioma]?.nome || c.idioma}
            </h3>
            <p>
              <strong>${c.itens.length}</strong> ${nomeTipo(c.tipo)} únicas em ${c.arquivos}
              arquivos.
            </p>
            <div class="acoes">
              <button
                type="button"
                class="btn btn--primario"
                data-combinar="${c.tipo}"
                data-idioma="${c.idioma}"
              >
                ▶ Estudar todas
              </button>
              <button
                type="button"
                class="btn btn--secundario"
                data-combinar-pdf="${c.tipo}"
                data-idioma="${c.idioma}"
              >
                📄 Exportar PDF combinado
              </button>
              <button
                type="button"
                class="btn btn--secundario"
                data-combinar-epub="${c.tipo}"
                data-idioma="${c.idioma}"
              >
                📚 Exportar EPUB combinado
              </button>
            </div>
          </div>
        `
      )}
      ${this.htmlFilaHoje()}
    `;
  }

  htmlFilaHoje() {
    const fila = materiaisAbertos
      .map((material, indice) => {
        const datasItens = (material.progresso || [])
          .filter(Boolean)
          .map((item) => item.revisarEm)
          .filter(Boolean);
        const datas = [material.revisao?.revisarEm, ...datasItens].filter(Boolean);
        const data = datas.sort()[0];
        const status = data ? statusRevisao({ revisarEm: data }) : null;
        return { material, indice, data, status };
      })
      .filter((item) => item.status && ['hoje', 'atrasada'].includes(item.status.situacao))
      .sort((a, b) => a.data.localeCompare(b.data));
    if (!fila.length) return '';
    return html`
      <div class="cartao cartao--info" aria-labelledby="filaHojeTitulo">
        <h3 class="secao__titulo" id="filaHojeTitulo">📅 Para hoje nesta visita</h3>
        <p>Fila temporária calculada somente a partir dos arquivos abertos agora.</p>
        <ul class="lista-itens">
          ${fila.map(
            ({ material, indice, status }) => html`<li class="lista-itens__item">
              <span class="lista-itens__texto">${material.titulo}</span>
              <span class="selo selo--aviso">${status.texto}</span>
              <button
                type="button"
                class="btn btn--primario btn--pequeno"
                data-fila-i="${indice}"
                data-acao="${material.tipo === TIPOS.TEXTO ? 'ouvir' : 'estudar'}"
              >${material.tipo === TIPOS.TEXTO ? 'Ouvir' : 'Estudar'}</button>
            </li>`
          )}
        </ul>
      </div>
    `;
  }

  htmlMaterial(m, i) {
    const revisao = m.revisao;
    const idioma = IDIOMAS[m.idioma];
    const quantidade =
      m.tipo === TIPOS.TEXTO
        ? `${contarPalavras(m.texto)} palavras`
        : `${m.itens.length} ${nomeTipo(m.tipo)}`;
    const origem = {
      [ORIGENS.LEGADO]: html`<span
        class="selo selo--neutro"
        title="Gerado por uma versão anterior do app"
        >formato antigo</span
      >`,
      [ORIGENS.TEXTO_LIVRE]: html`<span class="selo selo--neutro">texto simples</span>`,
    }[m.origem];
    const itensFracos =
      m.itens?.filter((_, indice) => m.progresso?.[indice]?.nivel === 'fraca') || [];
    const itensVencidos =
      m.itens?.filter((_, indice) => {
        const data = m.progresso?.[indice]?.revisarEm;
        return data && ['hoje', 'atrasada'].includes(statusRevisao({ revisarEm: data }).situacao);
      }) || [];

    return html`
      <li class="material">
        <div class="material__icone" aria-hidden="true">${ICONES[m.tipo]}</div>
        <div class="material__info">
          <p class="material__titulo">${m.titulo}</p>
          <p class="material__meta">
            ${quantidade} · ${idioma?.bandeira || ''} ${idioma?.nome || m.idioma} · ${m.nomeArquivo}
          </p>
          <p class="material__selos">
            ${revisao ? seloRevisao(statusRevisao(revisao)) : ''} ${origem || ''}
          </p>
        </div>
        <div class="material__acoes">
          ${
            m.tipo === TIPOS.TEXTO
              ? html`
                <button
                  type="button"
                  class="btn btn--primario btn--pequeno"
                  data-acao="ouvir"
                  data-i="${i}"
                >
                  🎧 Ouvir
                </button>
                <button
                  type="button"
                  class="btn btn--secundario btn--pequeno"
                  data-acao="palavras"
                  data-i="${i}"
                >
                  📖 Palavras
                </button>
                <button
                  type="button"
                  class="btn btn--secundario btn--pequeno"
                  data-acao="frases"
                  data-i="${i}"
                >
                  💬 Frases
                </button>
              `
              : html`<button
                type="button"
                class="btn btn--primario btn--pequeno"
                data-acao="estudar"
                data-i="${i}"
              >
                ▶ Estudar
              </button>`
          }
          ${
            m.tipo !== TIPOS.TEXTO && itensFracos.length
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="fracas"
                data-i="${i}"
              >Revisar fracas (${itensFracos.length})</button>`
              : ''
          }
          ${
            m.tipo !== TIPOS.TEXTO && itensVencidos.length
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="vencidas"
                data-i="${i}"
              >Revisar vencidas (${itensVencidos.length})</button>`
              : ''
          }
          ${
            materialConvertivel(m)
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="converter"
                data-i="${i}"
              >${TEXTOS_CRIAR_CADERNO.converter}</button>`
              : ''
          }
          ${
            m.tipo !== TIPOS.TEXTO
              ? html`<button
                type="button"
                class="btn btn--fantasma btn--pequeno"
                data-acao="tsv"
                data-i="${i}"
              >Exportar TSV</button>`
              : ''
          }
          <button
            type="button"
            class="btn btn--fantasma btn--pequeno"
            data-acao="ver"
            data-i="${i}"
            aria-expanded="false"
          >
            👁 Ver
          </button>
          <button
            type="button"
            class="btn btn--fantasma btn--icone btn--pequeno"
            data-acao="remover"
            data-i="${i}"
            aria-label="Remover ${m.titulo} da lista"
          >
            ✕
          </button>
        </div>
        <div class="material__previa" id="previa${i}" hidden>
          ${
            m.tipo === TIPOS.TEXTO
              ? html`<p class="material__texto">${m.texto}</p>`
              : html`<ol class="material__itens">
                ${m.itens.map(
                  (item, indice) => html`<li>
                    <span data-i18n-ignore>${item}</span>
                    ${
                      m.contextos?.[indice]
                        ? html`<p class="texto-suave texto-pequeno">
                          Contexto: ${m.contextos[indice]}
                        </p>`
                        : ''
                    }
                    ${m.significados?.[indice] ? html`<p>Significado: ${m.significados[indice]}</p>` : ''}
                    ${m.notas?.[indice] ? html`<p>Nota: ${m.notas[indice]}</p>` : ''}
                    ${
                      m.progresso?.[indice]
                        ? html`<p class="texto-suave texto-pequeno">
                          Revisado: ${m.progresso[indice].revisadoEm || '—'} · Revisar:
                          ${m.progresso[indice].revisarEm || '—'} · Nível:
                          ${m.progresso[indice].nivel || '—'}
                        </p>`
                        : ''
                    }
                  </li>`
                )}
              </ol>`
          }
        </div>
      </li>
    `;
  }

  ligar() {
    const r = this.raiz;
    this.ligarArea($('#areaArquivos', r), $('#entradaArquivos', r), 'PDF');
    this.ligarArea($('#areaEpub', r), $('#entradaEpub', r), 'EPUB');
    this.ligarMateriais();
  }

  /** Seleção por clique, teclado ou arrastar e soltar numa área de arquivos. */
  ligarArea(area, entrada, formato) {
    entrada.addEventListener('change', () => {
      this.abrir(Array.from(entrada.files || []), formato);
      entrada.value = '';
    });
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        entrada.click();
      }
    });
    ['dragenter', 'dragover'].forEach((ev) =>
      area.addEventListener(ev, (e) => {
        e.preventDefault();
        area.classList.add('area-arquivos--ativa');
      })
    );
    ['dragleave', 'drop'].forEach((ev) =>
      area.addEventListener(ev, () => area.classList.remove('area-arquivos--ativa'))
    );
    area.addEventListener('drop', (e) => {
      e.preventDefault();
      this.abrir(Array.from(e.dataTransfer?.files || []), formato);
    });
  }

  ligarMateriais() {
    const r = this.raiz;
    const areaMateriais = $('#areaMateriais', r);

    // Painel de download do Caderno: o aviso e os botões seguem a escolha.
    areaMateriais.onchange = (e) => {
      const painel = e.target.closest('[data-download-caderno]');
      if (painel) atualizarPainelDownload(painel);
    };

    areaMateriais.onclick = (e) => {
      const botao = e.target.closest('button');
      if (!botao) return;

      if (botao.id === 'btnLimparLista') {
        materiaisAbertos = [];
        this.atualizarLista();
        return;
      }
      if (botao.id === 'btnLimparCadernos') {
        cadernosAbertos = [];
        cadernosLeves = [];
        momentosDownload = new Map();
        this.atualizarLista();
        return;
      }
      const painelDownload = botao.closest('[data-download-caderno]');
      if (painelDownload && botao.dataset.baixar) {
        const aberto = cadernosAbertos[Number(painelDownload.dataset.downloadCaderno)];
        if (aberto) {
          const { caderno, opcoes } = this.versaoDownload(aberto);
          baixarDoPainel(painelDownload, botao, caderno, opcoes);
        }
        return;
      }
      if (botao.dataset.editarLicao !== undefined) {
        // P5d e P5e: a lição editada vira uma versão nova; o Caderno da lista passa a ser ela,
        // para as próximas edições partirem dela. O arquivo enviado não muda.
        const indice = Number(botao.dataset.caderno);
        const aberto = cadernosAbertos[indice];
        abrirEditarLicao(aberto.caderno, botao.dataset.editarLicao, {
          aoSalvar: (caderno) => {
            cadernosAbertos[indice] = { ...aberto, caderno, editado: true };
            this.atualizarLista();
          },
        });
        return;
      }
      if (botao.dataset.recuperarCaderno !== undefined) {
        return this.refazerJson(botao, cadernosLeves[Number(botao.dataset.recuperarCaderno)]);
      }
      if (botao.dataset.baixarSeparados !== undefined) {
        return this.baixarSeparados(botao, cadernosAbertos[Number(botao.dataset.baixarSeparados)]);
      }
      const { combinar, combinarPdf, combinarEpub, idioma } = botao.dataset;
      if (combinar) return this.estudarCombinado(combinar, idioma);
      if (combinarPdf) return this.exportarCombinado(botao, combinarPdf, idioma, 'PDF');
      if (combinarEpub) return this.exportarCombinado(botao, combinarEpub, idioma, 'EPUB');

      const indiceMaterial = Number(botao.dataset.i ?? botao.dataset.filaI);
      const material = materiaisAbertos[indiceMaterial];
      if (!material) return;
      const comRevisao = material;
      const opcoes = { idioma: material.idioma };

      switch (botao.dataset.acao) {
        case 'estudar':
          this.navegarEstudo(material, material.itens);
          break;
        case 'fracas':
          this.navegarEstudo(
            material,
            material.itens.filter((_, indice) => material.progresso?.[indice]?.nivel === 'fraca')
          );
          break;
        case 'vencidas':
          this.navegarEstudo(
            material,
            material.itens.filter((_, indice) => {
              const data = material.progresso?.[indice]?.revisarEm;
              return (
                data && ['hoje', 'atrasada'].includes(statusRevisao({ revisarEm: data }).situacao)
              );
            })
          );
          break;
        case 'tsv':
          this.exportarTsv(material);
          break;
        case 'converter':
          // P5b: o material avulso vira a primeira lição de um Caderno novo, com o progresso.
          abrirCriarCaderno(material, { converter: true });
          break;
        case 'ouvir':
          navegar(ROTAS.TEXTO, { material: comRevisao });
          break;
        case 'palavras':
        case 'frases': {
          const itens =
            botao.dataset.acao === 'frases'
              ? extrairFrases(material.texto, opcoes)
              : extrairPalavras(material.texto, {
                  ...opcoes,
                  ignorarComuns: settings.get('ignorarComuns'),
                });
          if (!itens.length) return toast.aviso('Nada encontrado neste texto.');
          navegar(botao.dataset.acao === 'frases' ? ROTAS.FRASES : ROTAS.PALAVRAS, {
            itens,
            idioma: material.idioma,
          });
          break;
        }
        case 'ver': {
          const previa = $(`#previa${botao.dataset.i}`, r);
          previa.hidden = !previa.hidden;
          botao.setAttribute('aria-expanded', String(!previa.hidden));
          break;
        }
        case 'remover':
          materiaisAbertos.splice(Number(botao.dataset.i), 1);
          this.atualizarLista();
          break;
      }
    };
  }

  /**
   * Versão para download de um Caderno aberto: o mesmo momento (nome-base) a cada arquivo e o
   * mesmo Caderno, com um aviso de cópia quebrada descontado uma vez por versão. Se o Caderno
   * aberto mudar (outro arquivo do mesmo id), a versão é preparada de novo.
   */
  versaoDownload(aberto) {
    let versao = momentosDownload.get(aberto.id);
    if (!versao || versao.origem !== aberto.caderno) {
      versao = {
        hoje: versao?.hoje || new Date(),
        origem: aberto.caderno,
        caderno: cadernoParaDownload(aberto.caderno),
      };
      momentosDownload.set(aberto.id, versao);
    }
    return {
      caderno: versao.caderno,
      opcoes: { hoje: versao.hoje, idiomaInterface: settings.get('idiomaInterface') },
    };
  }

  /** Passa para o jeito separado: o JSON e o Caderno leve no formato do arquivo aberto. */
  async baixarSeparados(botao, aberto) {
    if (!aberto) return;
    botao.disabled = true;
    try {
      const escolha = {
        jeito: JEITOS_GUARDAR.SEPARADOS,
        formatos: [formatoDoArquivo(aberto.nomeArquivo)],
      };
      const { caderno, opcoes } = this.versaoDownload(aberto);
      const resultado = await baixarZipCaderno(caderno, escolha, opcoes);
      resultado.avisos.forEach((aviso) => toast.aviso(aviso));
      toast.sucesso(`Arquivo baixado: ${resultado.nome}`);
      resultado.faltaram.forEach(({ arquivo }) => toast.erro(avisoFaltouNoZip(arquivo)));
    } catch (erro) {
      console.error(erro);
      toast.erro(erro.message || 'Não foi possível baixar os arquivos do Caderno.');
    } finally {
      botao.disabled = false;
    }
  }

  navegarEstudo(material, itens) {
    const indices = itens.map((item) => material.itens.indexOf(item));
    navegar(material.tipo === TIPOS.FRASES ? ROTAS.FRASES : ROTAS.PALAVRAS, {
      itens,
      contextos: indices.map((indice) => material.contextos?.[indice] || ''),
      significados: indices.map((indice) => material.significados?.[indice] || ''),
      notas: indices.map((indice) => material.notas?.[indice] || ''),
      progresso: indices.map((indice) => material.progresso?.[indice] || null),
      material,
    });
  }

  exportarTsv(material) {
    const arquivo = gerarTsvAnki({
      itens: material.itens,
      traducao: material.traducao || [],
      contextos: material.contextos || [],
    });
    baixarArquivo(
      new Blob([arquivo], { type: 'text/tab-separated-values;charset=utf-8' }),
      `anki_${slug(material.titulo, 30)}.tsv`
    );
  }

  atualizarLista() {
    render($('#lembreteCaderno', this.raiz), this.htmlLembrete());
    render($('#areaMateriais', this.raiz), this.htmlMateriais());
  }

  /**
   * Abre os arquivos escolhidos numa das áreas.
   * @param {File[]} selecionados
   * @param {'PDF'|'EPUB'} [formato] área de origem: define o leitor usado
   */
  async abrir(selecionados, formato = 'PDF') {
    const { ler, audio, audios: textoAudios } = FORMATOS[formato];
    // O MP3 do kit costuma estar na mesma pasta do PDF/EPUB: é ignorado, pois o arquivo
    // já guarda todo o conteúdo e a data de revisão.
    const arquivos = selecionados.filter((a) => !ehArquivoDeAudio(a));
    const audios = selecionados.length - arquivos.length;
    if (audios) toast.info(audios === 1 ? audio : textoAudios(audios));
    if (!arquivos.length) return;
    const status = $('#statusArquivos', this.raiz);
    const erros = [];
    let abertos = 0;
    let abriuCompleto = false;
    let abriuQuebrado = false;

    for (const [n, arquivo] of arquivos.entries()) {
      status.textContent = `Lendo ${arquivo.name} (${n + 1} de ${arquivos.length})…`;
      try {
        if (formato === 'PDF' && ehArquivoEpub(arquivo)) {
          throw new Error(
            `"${arquivo.name}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.`
          );
        }
        const materiais = await ler(arquivo);
        for (const material of materiais) {
          if (material.formato === FORMATO_CADERNO) {
            if (material.arquivo === ARQUIVOS_CADERNO.COMPLETO) abriuCompleto = true;
            if (material.arquivo === ARQUIVOS_CADERNO.QUEBRADO) abriuQuebrado = true;
            // Sem os dados, o arquivo fica guardado nesta visita para refazer o JSON a
            // partir das lições, se a pessoa pedir (Prompt 11).
            ({ cadernos: cadernosAbertos, leves: cadernosLeves } = registrarCadernoAberto(
              { cadernos: cadernosAbertos, leves: cadernosLeves },
              material.caderno ? material : { ...material, arquivoOriginal: arquivo }
            ));
            abertos++;
            continue;
          }
          const existente = materiaisAbertos.findIndex((m) => m.id === material.id);
          if (existente !== -1) materiaisAbertos.splice(existente, 1, material);
          else materiaisAbertos.push(material);
          abertos++;
        }
      } catch (erro) {
        console.error(erro);
        erros.push(erro.message || `Falha ao ler ${arquivo.name}.`);
      }
    }

    status.textContent = '';
    this.atualizarLista();
    if (abertos) toast.sucesso(abertos === 1 ? 'Arquivo aberto.' : `${abertos} arquivos abertos.`);
    // Cópia do JSON quebrada: avisa na hora, mesmo que o JSON tenha vindo junto (Prompt 11).
    if (abriuQuebrado) toast.aviso(MENSAGENS_CADERNO.copiaQuebrada);
    // Caderno leve sem o JSON correspondente, depois de abrir todos os arquivos escolhidos.
    if (cadernosLeves.some((l) => l.arquivo === ARQUIVOS_CADERNO.LEVE)) {
      toast.aviso(MENSAGENS_CADERNO.dependeDoJson);
    }
    // Caderno completo aberto: repete o aviso de baixar o Caderno e o JSON separados.
    if (abriuCompleto) toast.aviso(`${AVISO_COMPLETO_ABERTO} ${TEXTOS_ARQUIVOS_CADERNO.separados}`);
    erros.forEach((mensagem) => toast.erro(mensagem));
  }

  /**
   * Refaz o JSON a partir das lições do Caderno leve ou quebrado (Prompt 11): mostra o que
   * foi recuperado e a lista exata das perdas e, com a confirmação, abre o Caderno refeito.
   * Só o arquivo com a cópia quebrada ganha o registro da quebra (`copiaQuebradaEm`).
   */
  async refazerJson(botao, leve) {
    if (!leve?.arquivoOriginal) return;
    const idioma = idiomaAtual();
    botao.disabled = true;
    let resultado;
    try {
      resultado = await refazerJsonDoCaderno(leve.arquivoOriginal, {
        copiaQuebrada: leve.arquivo === ARQUIVOS_CADERNO.QUEBRADO,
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
    if (!ok) return;
    const nome = `${leve.nomeArquivo.replace(/\.[^.]+$/, '')}.json`;
    ({ cadernos: cadernosAbertos, leves: cadernosLeves } = registrarCadernoAberto(
      { cadernos: cadernosAbertos, leves: cadernosLeves },
      entradaCaderno(caderno, nome)
    ));
    this.atualizarLista();
    toast.sucesso(TEXTOS_RECUPERACAO.sucesso);
  }

  arquivosDoGrupo(tipo, idioma) {
    return materiaisAbertos.filter((m) => m.tipo === tipo && m.idioma === idioma);
  }

  itensCombinados(tipo, idioma) {
    return unicos(this.arquivosDoGrupo(tipo, idioma).flatMap((m) => m.itens));
  }

  contextosCombinados(tipo, idioma, itens = this.itensCombinados(tipo, idioma)) {
    if (tipo !== TIPOS.PALAVRAS) return undefined;
    const porItem = new Map();
    for (const material of this.arquivosDoGrupo(tipo, idioma)) {
      material.itens.forEach((item, indice) => {
        if (material.contextos?.[indice] && !porItem.has(item)) {
          porItem.set(item, material.contextos[indice]);
        }
      });
    }
    return itens.map((item) => porItem.get(item) || '');
  }

  metadadosCombinados(tipo, idioma, itens = this.itensCombinados(tipo, idioma)) {
    const campos = ['significados', 'notas', 'progresso'];
    const mapas = Object.fromEntries(campos.map((campo) => [campo, new Map()]));
    for (const material of this.arquivosDoGrupo(tipo, idioma)) {
      material.itens.forEach((item, indice) => {
        for (const campo of campos) {
          const valor = material[campo]?.[indice];
          if (!valor) continue;
          const atual = mapas[campo].get(item);
          const prioridade = (registro) =>
            `${registro?.nivel === 'fraca' ? '0' : '1'}|${registro?.revisarEm || '9999-99-99'}`;
          if (!atual || (campo === 'progresso' && prioridade(valor) < prioridade(atual))) {
            mapas[campo].set(item, valor);
          }
        }
      });
    }
    return Object.fromEntries(
      campos.map((campo) => [
        campo,
        itens.map((item) => mapas[campo].get(item) || (campo === 'progresso' ? null : '')),
      ])
    );
  }

  estudarCombinado(tipo, idioma) {
    const itens = this.itensCombinados(tipo, idioma);
    navegar(tipo === TIPOS.FRASES ? ROTAS.FRASES : ROTAS.PALAVRAS, {
      itens,
      contextos: this.contextosCombinados(tipo, idioma, itens),
      ...this.metadadosCombinados(tipo, idioma, itens),
      idioma,
      // As traduções dos PDFs originais são reaproveitadas no PDF combinado.
      conhecidas: traducoesConhecidas(...this.arquivosDoGrupo(tipo, idioma)),
    });
  }

  async exportarCombinado(botao, tipo, idioma, formato = 'PDF') {
    const lista = this.arquivosDoGrupo(tipo, idioma);
    const itens = this.itensCombinados(tipo, idioma);
    const ok = await confirmar({
      titulo: `Exportar ${formato} combinado`,
      mensagem: `Gerar um único ${formato} com ${itens.length} ${nomeTipo(tipo)} de ${lista.length} arquivos?`,
      confirmar: `Gerar ${formato}`,
    });
    if (!ok) return;
    const exportar = formato === 'EPUB' ? exportarEpubComBotao : exportarPdfComBotao;
    await exportar(
      botao,
      {
        tipo,
        titulo: `${nomeTipo(tipo, { maiuscula: true })} combinadas (${formatarDataBR(new Date())})`,
        idioma,
        itens,
        contextos: this.contextosCombinados(tipo, idioma, itens),
        ...this.metadadosCombinados(tipo, idioma, itens),
        idiomaInterface: settings.get('idiomaInterface'),
      },
      { conhecidas: traducoesConhecidas(...lista) }
    );
  }
}

/** Somente para testes. */
export function _limparMateriaisAbertos() {
  materiaisAbertos = [];
  cadernosAbertos = [];
  cadernosLeves = [];
  momentosDownload = new Map();
}
