/**
 * Revisão de arquivos: abre PDFs (novos e antigos), TXT e JSON e, numa área própria,
 * arquivos EPUB; detecta o tipo de cada um e permite retomar o estudo, ouvir o texto
 * ou combinar listas.
 */

import { LANGUAGES, TYPES, typeName } from '../config.js';
import { $, downloadFile, html, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { formatDateBR, slug } from '../core/utils.js';
import { reviewStatus } from '../pdf/format.js';
import { NOTEBOOK_FILES, ORIGINS, isAudioFile, readFile } from '../pdf/importer.js';
import { NOTEBOOK_FORMAT } from '../study/notebook.js';
import {
  combinedContexts,
  todayQueue,
  combinableGroups,
  combinedItems,
  weakItems,
  dueItems,
  groupMaterials,
  combinedMetadata,
  studyParams,
} from '../study/open-materials.js';
import {
  updateNotebooksLanguage,
  notifyOpenNotebooks,
  notebookClick,
  notebooksCardHtml,
  clearNotebooks,
  notebookChange,
  registerNotebookFile,
  hasNotebookInUse,
} from '../ui/openNotebooks.js';
import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { settings } from '../services/settings.js';
import { countWords, extractSentences, extractWords } from '../text/extract.js';
import { screenHeader, emptyState, reviewBadge } from '../ui/components.js';
import { confirmDialog } from '../ui/dialog.js';
import { knownTranslations } from '../services/export.js';
import { exportEpubFromButton, exportPdfFromButton } from '../ui/exportActions.js';
import { toast } from '../ui/toast.js';
import { CREATE_NOTEBOOK_TEXTS, openCreateNotebook } from '../ui/notebookActions.js';
import { isConvertibleMaterial } from '../study/notebook-material.js';
import { generateAnkiTsv } from '../services/tsv.js';

/** Textos e leitores de cada área de arquivos: PDF e outros formatos, e EPUB. */
const FORMATOS = {
  PDF: {
    ler: readFile,
    audio: 'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.`,
  },
  EPUB: {
    ler: readEpubFile,
    audio: 'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.`,
  },
};

const ICONES = { [TYPES.PALAVRAS]: '📖', [TYPES.FRASES]: '💬', [TYPES.TEXTO]: '🎧' };

// Os arquivos abertos continuam disponíveis ao voltar para esta tela durante a visita. Os
// Cadernos abertos ficam no card próprio (`ui/openNotebooks.js`).
let materiaisAbertos = [];

/** Lembrete fixo (P10): o JSON é o arquivo principal do Caderno. */
export const NOTEBOOK_REMINDER =
  'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.';
/**
 * Aviso dos arquivos avulsos da versão 3 (Decisões 24 e 51): deixam de abrir no app na
 * 4.0.0. Os Cadernos são convertidos, então o aviso não fala deles.
 */
export const VERSION_3_FILES_NOTICE =
  'Aviso: a partir da versão 4.0.0, os PDFs, EPUBs e JSONs de progresso avulsos desta versão deixam de abrir no app. O PDF e o EPUB continuam legíveis em qualquer leitor. Para guardar o progresso, transforme o material num Caderno: os Cadernos serão convertidos.';
/** Há um arquivo avulso do app aberto (PDF, EPUB ou JSON de progresso), e não texto livre. */
const temAvulsoDoApp = () =>
  materiaisAbertos.some((m) => m.origem === ORIGINS.PACOTE || m.origem === ORIGINS.LEGADO);

export class ReviewScreen {
  montar(raiz) {
    this.raiz = raiz;
    this.aoMudarIdioma = () => updateNotebooksLanguage(this.raiz);
    document.addEventListener('idioma-interface-alterado', this.aoMudarIdioma);
    this.desenhar();
  }

  desmontar() {
    document.removeEventListener('idioma-interface-alterado', this.aoMudarIdioma);
  }

  desenhar() {
    render(
      this.raiz,
      html`
        <section class="tela">
          <div id="lembreteCaderno">${this.htmlLembrete()}</div>
          <div class="cartao">
            ${screenHeader({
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
      hasNotebookInUse()
        ? html`<p class="lembrete-caderno" role="note">📓 ${NOTEBOOK_REMINDER}</p>`
        : ''
    }${
      temAvulsoDoApp()
        ? html`<p class="aviso-versao-3" role="note" data-aviso-versao-3>
          ⚠️ ${VERSION_3_FILES_NOTICE}
        </p>`
        : ''
    }`;
  }

  htmlMateriais() {
    if (!materiaisAbertos.length && !hasNotebookInUse()) {
      return html`<div class="cartao">
        ${emptyState({
          icone: '🗂️',
          titulo: 'Nenhum arquivo aberto',
          texto:
            'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.',
        })}
      </div>`;
    }

    return html`${notebooksCardHtml()}${materiaisAbertos.length ? this.htmlListaMateriais() : ''}`;
  }

  htmlListaMateriais() {
    // Só combina arquivos do mesmo tipo e do mesmo idioma (a pronúncia depende do idioma).
    const combinaveis = combinableGroups(materiaisAbertos);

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
              🔗 Combinar ${typeName(c.tipo)} · ${LANGUAGES[c.idioma]?.bandeira || ''}
              ${LANGUAGES[c.idioma]?.nome || c.idioma}
            </h3>
            <p>
              <strong>${c.itens.length}</strong> ${typeName(c.tipo)} únicas em ${c.arquivos}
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
    const fila = todayQueue(materiaisAbertos);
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
                data-acao="${material.tipo === TYPES.TEXTO ? 'ouvir' : 'estudar'}"
              >${material.tipo === TYPES.TEXTO ? 'Ouvir' : 'Estudar'}</button>
            </li>`
          )}
        </ul>
      </div>
    `;
  }

  htmlMaterial(m, i) {
    const revisao = m.revisao;
    const idioma = LANGUAGES[m.idioma];
    const quantidade =
      m.tipo === TYPES.TEXTO
        ? `${countWords(m.texto)} palavras`
        : `${m.itens.length} ${typeName(m.tipo)}`;
    const origem = {
      [ORIGINS.LEGADO]: html`<span
        class="selo selo--neutro"
        title="Gerado por uma versão anterior do app"
        >formato antigo</span
      >`,
      [ORIGINS.TEXTO_LIVRE]: html`<span class="selo selo--neutro">texto simples</span>`,
    }[m.origem];
    const fracos = weakItems(m);
    const vencidos = dueItems(m);

    return html`
      <li class="material">
        <div class="material__icone" aria-hidden="true">${ICONES[m.tipo]}</div>
        <div class="material__info">
          <p class="material__titulo">${m.titulo}</p>
          <p class="material__meta">
            ${quantidade} · ${idioma?.bandeira || ''} ${idioma?.nome || m.idioma} · ${m.nomeArquivo}
          </p>
          <p class="material__selos">
            ${revisao ? reviewBadge(reviewStatus(revisao)) : ''} ${origem || ''}
          </p>
        </div>
        <div class="material__acoes">
          ${
            m.tipo === TYPES.TEXTO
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
            m.tipo !== TYPES.TEXTO && fracos.length
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="fracas"
                data-i="${i}"
              >Revisar fracas (${fracos.length})</button>`
              : ''
          }
          ${
            m.tipo !== TYPES.TEXTO && vencidos.length
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="vencidas"
                data-i="${i}"
              >Revisar vencidas (${vencidos.length})</button>`
              : ''
          }
          ${
            isConvertibleMaterial(m)
              ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-acao="converter"
                data-i="${i}"
              >${CREATE_NOTEBOOK_TEXTS.converter}</button>`
              : ''
          }
          ${
            m.tipo !== TYPES.TEXTO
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
            m.tipo === TYPES.TEXTO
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

    areaMateriais.onchange = (e) => notebookChange(e.target);

    areaMateriais.onclick = (e) => {
      const botao = e.target.closest('button');
      if (!botao) return;

      if (botao.id === 'btnLimparLista') {
        materiaisAbertos = [];
        this.atualizarLista();
        return;
      }
      if (notebookClick(botao, () => this.atualizarLista())) return;
      const { combinar, combinarPdf, combinarEpub, idioma } = botao.dataset;
      if (combinar) return this.estudarCombinado(combinar, idioma);
      if (combinarPdf) return this.exportarCombinado(botao, combinarPdf, idioma, 'PDF');
      if (combinarEpub) return this.exportarCombinado(botao, combinarEpub, idioma, 'EPUB');

      // Um botão de uma lista já redesenhada não tem mais o seu material.
      const material = materiaisAbertos[Number(botao.dataset.i ?? botao.dataset.filaI)];
      if (!material) return;
      const opcoes = { idioma: material.idioma };

      switch (botao.dataset.acao) {
        case 'estudar':
          this.navegarEstudo(material, material.itens);
          break;
        case 'fracas':
          this.navegarEstudo(material, weakItems(material));
          break;
        case 'vencidas':
          this.navegarEstudo(material, dueItems(material));
          break;
        case 'tsv':
          this.exportarTsv(material);
          break;
        case 'converter':
          // P5b: o material avulso vira a primeira lição de um Caderno novo, com o progresso.
          openCreateNotebook(material, { converter: true });
          break;
        case 'ouvir':
          navigate(ROUTES.TEXTO, { material });
          break;
        case 'palavras':
        case 'frases': {
          const itens =
            botao.dataset.acao === 'frases'
              ? extractSentences(material.texto, opcoes)
              : extractWords(material.texto, {
                  ...opcoes,
                  ignorarComuns: settings.get('ignorarComuns'),
                });
          if (!itens.length) return toast.aviso('Nada encontrado neste texto.');
          navigate(botao.dataset.acao === 'frases' ? ROUTES.FRASES : ROUTES.PALAVRAS, {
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

  navegarEstudo(material, itens) {
    navigate(
      material.tipo === TYPES.FRASES ? ROUTES.FRASES : ROUTES.PALAVRAS,
      studyParams(material, itens)
    );
  }

  exportarTsv(material) {
    const arquivo = generateAnkiTsv({
      itens: material.itens,
      traducao: material.traducao || [],
      contextos: material.contextos || [],
    });
    downloadFile(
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
    const arquivos = selecionados.filter((a) => !isAudioFile(a));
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
        if (formato === 'PDF' && isEpubFile(arquivo)) {
          throw new Error(
            `"${arquivo.name}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.`
          );
        }
        const materiais = await ler(arquivo);
        for (const material of materiais) {
          abertos++;
          if (material.formato === NOTEBOOK_FORMAT) {
            if (material.arquivo === NOTEBOOK_FILES.COMPLETO) abriuCompleto = true;
            if (material.arquivo === NOTEBOOK_FILES.QUEBRADO) abriuQuebrado = true;
            registerNotebookFile(material, arquivo);
            continue;
          }
          const existente = materiaisAbertos.findIndex((m) => m.id === material.id);
          if (existente !== -1) materiaisAbertos.splice(existente, 1, material);
          else materiaisAbertos.push(material);
        }
      } catch (erro) {
        console.error(erro);
        erros.push(erro.message || `Falha ao ler ${arquivo.name}.`);
      }
    }

    status.textContent = '';
    this.atualizarLista();
    if (abertos) toast.sucesso(abertos === 1 ? 'Arquivo aberto.' : `${abertos} arquivos abertos.`);
    notifyOpenNotebooks({ abriuCompleto, abriuQuebrado });
    erros.forEach((mensagem) => toast.erro(mensagem));
  }

  estudarCombinado(tipo, idioma) {
    const itens = combinedItems(materiaisAbertos, tipo, idioma);
    navigate(tipo === TYPES.FRASES ? ROUTES.FRASES : ROUTES.PALAVRAS, {
      itens,
      contextos: combinedContexts(materiaisAbertos, tipo, idioma, itens),
      ...combinedMetadata(materiaisAbertos, tipo, idioma, itens),
      idioma,
      // As traduções dos PDFs originais são reaproveitadas no PDF combinado.
      conhecidas: knownTranslations(...groupMaterials(materiaisAbertos, tipo, idioma)),
    });
  }

  async exportarCombinado(botao, tipo, idioma, formato = 'PDF') {
    const lista = groupMaterials(materiaisAbertos, tipo, idioma);
    const itens = combinedItems(materiaisAbertos, tipo, idioma);
    const ok = await confirmDialog({
      titulo: `Exportar ${formato} combinado`,
      mensagem: `Gerar um único ${formato} com ${itens.length} ${typeName(tipo)} de ${lista.length} arquivos?`,
      confirmar: `Gerar ${formato}`,
    });
    if (!ok) return;
    const exportar = formato === 'EPUB' ? exportEpubFromButton : exportPdfFromButton;
    await exportar(
      botao,
      {
        tipo,
        titulo: `${typeName(tipo, { maiuscula: true })} combinadas (${formatDateBR(new Date())})`,
        idioma,
        itens,
        contextos: combinedContexts(materiaisAbertos, tipo, idioma, itens),
        ...combinedMetadata(materiaisAbertos, tipo, idioma, itens),
        idiomaInterface: settings.get('idiomaInterface'),
      },
      { conhecidas: knownTranslations(...lista) }
    );
  }
}

/** Somente para testes. */
export function _clearOpenMaterials() {
  materiaisAbertos = [];
  clearNotebooks();
}
