/**
 * Ações de exportação usadas pelas telas: PDF, EPUB, MP3, kits de estudo
 * (PDF + MP3 e EPUB + MP3) e o progresso da sessão em JSON.
 */

import { downloadFile, html, render } from '../core/dom.js';
import { exportMaterialPdf, kitBaseName } from '../services/export.js';
import { exportMaterialEpub } from '../services/export-epub.js';
import { settings } from '../services/settings.js';
import { createProgress, progressFileName, serializeProgress } from '../study/progress.js';
import { toggle } from './components.js';
import { openMp3Export } from './mp3Dialog.js';
import { toast } from './toast.js';

const emPortugues = (idioma) => String(idioma || '').startsWith('pt');

/** As opções de exportação, na mesma ordem em todas as telas. */
export function exportButtons(idPdf) {
  return html`
    <div class="acoes acoes--exportacao" role="group" aria-label="Opções de exportação">
      <button type="button" class="btn btn--primario" id="btnKit">
        📦 Exportar kit (PDF + MP3)
      </button>
      <button type="button" class="btn btn--secundario" id="${idPdf}">
        📄 Exportar apenas PDF
      </button>
      <button type="button" class="btn btn--secundario" id="btnKitEpub">
        📦 Exportar kit (EPUB + MP3)
      </button>
      <button type="button" class="btn btn--secundario" id="btnExportarEpub">
        📚 Exportar EPUB
      </button>
      <button type="button" class="btn btn--secundario" id="btnExportarMp3">
        🎵 Exportar apenas áudio MP3
      </button>
      <button type="button" class="btn btn--secundario" id="btnSalvarProgresso">
        💾 Salvar progresso (JSON)
      </button>
    </div>
  `;
}

/** Opção "Incluir tradução no final" (oculta para material em português). */
export function translationToggle(idioma) {
  return html`<div class="area-traducao" ${emPortugues(idioma) ? html`hidden` : ''}>
    ${toggle({
      id: 'incluirTraducao',
      rotulo: 'Incluir a tradução no final do PDF',
      ajuda:
        'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.',
      marcado: settings.get('incluirTraducao'),
    })}
  </div>`;
}

/** Salva a preferência quando a opção muda. */
export function bindTranslationToggle(raiz) {
  raiz.querySelector('#incluirTraducao')?.addEventListener('change', (e) => {
    settings.set('incluirTraducao', e.target.checked);
  });
}

/** Mostra ou oculta a opção quando o idioma do material muda. */
export function updateTranslationToggle(raiz, idioma) {
  const area = raiz.querySelector('.area-traducao');
  if (area) area.hidden = emPortugues(idioma);
}

function avisar(resultado, formato = 'PDF') {
  if (resultado.aviso) toast.aviso(resultado.aviso);
  toast.sucesso(`${formato} gerado: ${resultado.nome}`);
}

/**
 * Gera o PDF mostrando o progresso no botão.
 * @param {HTMLButtonElement} botao
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] repassadas a exportarMaterialPdf (ex.: `conhecidas`)
 * @returns {Promise<object|null>} resultado de exportarMaterialPdf, ou null se falhar
 */
export async function exportPdfFromButton(botao, dados, opcoes = {}) {
  const rotulo = botao.innerHTML;
  botao.disabled = true;
  const mostrar = (etapa) =>
    render(botao, html`<span class="carregando" aria-hidden="true"></span> ${etapa}`);
  mostrar('Gerando PDF…');
  try {
    const resultado = await exportMaterialPdf(dados, { ...opcoes, aoEtapa: mostrar });
    avisar(resultado);
    return resultado;
  } catch (erro) {
    console.error(erro);
    toast.erro(`Não foi possível gerar o PDF. ${erro.message || ''}`);
    return null;
  } finally {
    botao.disabled = false;
    botao.innerHTML = rotulo;
  }
}

/**
 * Gera o EPUB mostrando o progresso no botão, no mesmo padrão do PDF.
 * @param {HTMLButtonElement} botao
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] repassadas a exportarMaterialEpub (ex.: `conhecidas`)
 * @returns {Promise<object|null>} resultado de exportarMaterialEpub, ou null se falhar
 */
export async function exportEpubFromButton(botao, dados, opcoes = {}) {
  const rotulo = botao.innerHTML;
  botao.disabled = true;
  const mostrar = (etapa) =>
    render(botao, html`<span class="carregando" aria-hidden="true"></span> ${etapa}`);
  mostrar('Gerando EPUB…');
  try {
    const resultado = await exportMaterialEpub(dados, { ...opcoes, aoEtapa: mostrar });
    avisar(resultado, 'EPUB');
    return resultado;
  } catch (erro) {
    console.error(erro);
    toast.erro(`Não foi possível gerar o EPUB. ${erro.message || ''}`);
    return null;
  } finally {
    botao.disabled = false;
    botao.innerHTML = rotulo;
  }
}

function abrirKitFormato(dados, { formato, exportar, aoGerar, conhecidas }) {
  const nomeBase = kitBaseName(dados);
  const extensao = formato.toLowerCase();
  openMp3Export(dados, {
    kit: {
      nomeBase,
      formato,
      async gerarArquivo(aoEtapa) {
        const resultado = await exportar(dados, {
          nomeArquivo: `${nomeBase}.${extensao}`,
          conhecidas,
          aoEtapa,
        });
        avisar(resultado, formato);
        aoGerar?.(resultado);
        return resultado;
      },
    },
  });
}

/**
 * Abre o diálogo do kit de estudo: baixa o PDF e depois gera o MP3, com o mesmo nome.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes]
 * @param {(resultado: object) => void} [opcoes.aoGerarPdf]
 * @param {Map<string, string>} [opcoes.conhecidas] traduções já existentes, por item
 */
export function openKit(dados, { aoGerarPdf, conhecidas } = {}) {
  abrirKitFormato(dados, {
    formato: 'PDF',
    exportar: exportMaterialPdf,
    aoGerar: aoGerarPdf,
    conhecidas,
  });
}

/**
 * Abre o diálogo do kit de estudo em EPUB: baixa o EPUB e depois gera o MP3, com o mesmo nome.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes]
 * @param {(resultado: object) => void} [opcoes.aoGerarEpub]
 * @param {Map<string, string>} [opcoes.conhecidas] traduções já existentes, por item
 */
export function openEpubKit(dados, { aoGerarEpub, conhecidas } = {}) {
  abrirKitFormato(dados, {
    formato: 'EPUB',
    exportar: exportMaterialEpub,
    aoGerar: aoGerarEpub,
    conhecidas,
  });
}

/**
 * Baixa o progresso da sessão em JSON (`docs/FORMATO-PROGRESSO.md`).
 * @param {object} dados campos de criarPacote (os mesmos do PDF e do EPUB)
 * @param {object} [sessao] estado da sessão
 * @returns {object|null} o progresso salvo, ou null se falhar
 */
export function saveProgress(dados, sessao) {
  try {
    const progresso = createProgress({ dados, sessao });
    const nome = progressFileName(progresso.material);
    downloadFile(
      new Blob([serializeProgress(progresso)], { type: 'application/json;charset=utf-8' }),
      nome
    );
    toast.sucesso(`Progresso salvo: ${nome}`);
    return progresso;
  } catch (erro) {
    console.error(erro);
    toast.erro(`Não foi possível salvar o progresso. ${erro.message || ''}`);
    return null;
  }
}
