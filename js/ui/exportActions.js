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

const inPortuguese = (language) => String(language || '').startsWith('pt');

/** As opções de exportação, na mesma ordem em todas as telas. */
export function exportButtons(pdfId) {
  return html`
    <div class="acoes acoes--exportacao" role="group" aria-label="Opções de exportação">
      <button type="button" class="btn btn--primario" id="btnKit">
        📦 Exportar kit (PDF + MP3)
      </button>
      <button type="button" class="btn btn--secundario" id="${pdfId}">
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
export function translationToggle(language) {
  return html`<div class="area-traducao" ${inPortuguese(language) ? html`hidden` : ''}>
    ${toggle({
      id: 'incluirTraducao',
      label: 'Incluir a tradução no final do PDF',
      help: 'Uma página extra com o texto traduzido para o português. Depende do tradutor nativo estar disponível neste navegador.',
      marked: settings.get('incluirTraducao'),
    })}
  </div>`;
}

/** Salva a preferência quando a opção muda. */
export function bindTranslationToggle(root) {
  root.querySelector('#incluirTraducao')?.addEventListener('change', (e) => {
    settings.set('incluirTraducao', e.target.checked);
  });
}

/** Mostra ou oculta a opção quando o idioma do material muda. */
export function updateTranslationToggle(root, language) {
  const area = root.querySelector('.area-traducao');
  if (area) area.hidden = inPortuguese(language);
}

function notify(result, format = 'PDF') {
  if (result.aviso) toast.aviso(result.aviso);
  toast.sucesso(`${format} gerado: ${result.nome}`);
}

/**
 * Gera o PDF mostrando o progresso no botão.
 * @param {HTMLButtonElement} botao
 * @param {object} dados campos de createPackage
 * @param {object} [opcoes] repassadas a exportMaterialPdf (ex.: `conhecidas`)
 * @returns {Promise<object|null>} resultado de exportMaterialPdf, ou null se falhar
 */
export async function exportPdfFromButton(button, data, options = {}) {
  const label = button.innerHTML;
  button.disabled = true;
  const show = (step) =>
    render(button, html`<span class="carregando" aria-hidden="true"></span> ${step}`);
  show('Gerando PDF…');
  try {
    const result = await exportMaterialPdf(data, { ...options, onStep: show });
    notify(result);
    return result;
  } catch (error) {
    console.error(error);
    toast.erro(`Não foi possível gerar o PDF. ${error.message || ''}`);
    return null;
  } finally {
    button.disabled = false;
    button.innerHTML = label;
  }
}

/**
 * Gera o EPUB mostrando o progresso no botão, no mesmo padrão do PDF.
 * @param {HTMLButtonElement} botao
 * @param {object} dados campos de createPackage
 * @param {object} [opcoes] repassadas a exportMaterialEpub (ex.: `conhecidas`)
 * @returns {Promise<object|null>} resultado de exportMaterialEpub, ou null se falhar
 */
export async function exportEpubFromButton(button, data, options = {}) {
  const label = button.innerHTML;
  button.disabled = true;
  const show = (step) =>
    render(button, html`<span class="carregando" aria-hidden="true"></span> ${step}`);
  show('Gerando EPUB…');
  try {
    const result = await exportMaterialEpub(data, { ...options, onStep: show });
    notify(result, 'EPUB');
    return result;
  } catch (error) {
    console.error(error);
    toast.erro(`Não foi possível gerar o EPUB. ${error.message || ''}`);
    return null;
  } finally {
    button.disabled = false;
    button.innerHTML = label;
  }
}

function openKitFormat(data, { formato: format, exportFile, onGenerate, known }) {
  const baseName = kitBaseName(data);
  const extension = format.toLowerCase();
  openMp3Export(data, {
    kit: {
      baseName,
      formato: format,
      async generateFile(onStep) {
        const result = await exportFile(data, {
          fileName: `${baseName}.${extension}`,
          known,
          onStep,
        });
        notify(result, format);
        onGenerate?.(result);
        return result;
      },
    },
  });
}

/**
 * Abre o diálogo do kit de estudo: baixa o PDF e depois gera o MP3, com o mesmo nome.
 * @param {object} dados campos de createPackage
 * @param {object} [opcoes]
 * @param {(resultado: object) => void} [opcoes.aoGerarPdf]
 * @param {Map<string, string>} [opcoes.conhecidas] traduções já existentes, por item
 */
export function openKit(data, { onGeneratePdf, known } = {}) {
  openKitFormat(data, {
    formato: 'PDF',
    exportFile: exportMaterialPdf,
    onGenerate: onGeneratePdf,
    known,
  });
}

/**
 * Abre o diálogo do kit de estudo em EPUB: baixa o EPUB e depois gera o MP3, com o mesmo nome.
 * @param {object} dados campos de createPackage
 * @param {object} [opcoes]
 * @param {(resultado: object) => void} [opcoes.aoGerarEpub]
 * @param {Map<string, string>} [opcoes.conhecidas] traduções já existentes, por item
 */
export function openEpubKit(data, { onGenerateEpub, known } = {}) {
  openKitFormat(data, {
    formato: 'EPUB',
    exportFile: exportMaterialEpub,
    onGenerate: onGenerateEpub,
    known,
  });
}

/**
 * Baixa o progresso da sessão em JSON (`docs/FORMATO-PROGRESSO.md`).
 * @param {object} dados campos de createPackage (os mesmos do PDF e do EPUB)
 * @param {object} [sessao] estado da sessão
 * @returns {object|null} o progresso salvo, ou null se falhar
 */
export function saveProgress(data, session) {
  try {
    const progress = createProgress({ data, sessao: session });
    const name = progressFileName(progress.material);
    downloadFile(
      new Blob([serializeProgress(progress)], { type: 'application/json;charset=utf-8' }),
      name
    );
    toast.sucesso(`Progresso salvo: ${name}`);
    return progress;
  } catch (error) {
    console.error(error);
    toast.erro(`Não foi possível salvar o progresso. ${error.message || ''}`);
    return null;
  }
}
