/**
 * Cartão "Exportar para estudar depois" do resultado da tela de estudo: PDF, EPUB, kits,
 * MP3, TSV para o Anki, Caderno e "Salvar marcador" (o progresso salvo, Decisão 77).
 */

import { $, html, downloadFile } from '../../core/dom.js';
import { studyExportPackage } from '../../study/study-export.js';
import { toggle, reviewSelect, segmentedValue } from '../../ui/components.js';
import {
  translationToggle,
  exportButtons,
  openKit,
  openEpubKit,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
  saveProgress,
} from '../../ui/exportActions.js';
import { notebookButtonsHtml, bindNotebookButtons } from '../../ui/notebookActions.js';
import { slug } from '../../core/utils.js';
import { settings } from '../../services/settings.js';
import { SESSION_STATES } from '../../study/session.js';
import { savedListeningMarks } from '../../study/study-result.js';
import { knownTranslations } from '../../services/export.js';
import { generateAnkiTsv } from '../../services/tsv.js';
import { openMp3Export } from '../../ui/mp3Dialog.js';

/** Cartão "Exportar para estudar depois" do resultado (escondido na revisão da lição). */
export function exportCardHtml(screen, { understood, review, seen, suggestedStep, defaultTitle }) {
  return html`
    <div class="card">
      <h3 class="section__title">📄 Exportar para estudar depois</h3>
      <p class="text-soft">
        Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
        materiais entre visitas.
      </p>
      <div class="grid-2 grid-2--compact">
        <div class="field">
          <label class="field__label" for="pdfTitle">Título</label>
          <input id="pdfTitle" class="input" maxlength="120" value="${defaultTitle}" />
        </div>
        ${reviewSelect({ id: 'pdfReview', suggestedStep })}
      </div>
      <div class="field">
        <span class="field__label">Incluir no PDF</span>
        <div class="segmented">
          ${
            screen.activeListening
              ? html`
                <label class="segmented__option"
                  ><input
                    type="radio"
                    name="pdfItens"
                    value="revisar"
                    ${review.length ? html`checked` : html`disabled`}
                  /><span>Para revisar (${review.length})</span></label
                >
                <label class="segmented__option"
                  ><input
                    type="radio"
                    name="pdfItens"
                    value="entendi"
                    ${!review.length && understood.length ? html`checked` : ''}
                    ${understood.length ? '' : html`disabled`}
                  /><span>Entendi (${understood.length})</span></label
                >
                <label class="segmented__option"
                  ><input type="radio" name="pdfItens" value="vistos" /><span
                    >Estudadas (${seen.length})</span
                  ></label
                >
              `
              : html`<label class="segmented__option"
                  ><input type="radio" name="pdfItens" value="vistos" checked /><span
                    >Estudadas (${seen.length})</span
                  ></label
                >`
          }
          <label class="segmented__option"
            ><input
              type="radio"
              name="pdfItens"
              value="todos"
              ${screen.activeListening && !review.length && !understood.length ? html`checked` : ''}
            /><span>Todas (${screen.availableItems.length})</span></label
          >
        </div>
      </div>
      ${toggle({
        id: 'pdfIncludeFavorites',
        label: 'Incluir seção “Minhas palavras importantes” no PDF',
        help: 'Marque palavras ou frases importantes na lista de estudo.',
        marked: Boolean(screen.material?.incluirFavoritos),
      })}
      ${translationToggle(screen.config.idioma)}
      ${exportButtons('btnExport')}
      ${notebookButtonsHtml()}
      <button type="button" class="btn btn--ghost" id="btnExportTsv">
        📋 Exportar TSV para Anki
      </button>
      <p class="field__help">
        O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
      </p>
    </div>
  `;
}

/**
 * Liga o cartão de exportação (fora da revisão da lição). Os itens vistos e as marcações da
 * escuta são os mesmos do resultado.
 */
export function bindExport(screen, { seen, understood, review }) {
  const r = screen.root;
  bindTranslationToggle(r);
  // Traduções que já existem (do PDF reaberto ou de um PDF gerado agora): não traduz de novo.
  const known = () => new Map([...screen.known, ...knownTranslations(screen.material)]);

  // Dados do material conforme as opções do cartão de exportação.
  const exportData = (forcedSelection) =>
    studyExportPackage(screen, {
      days: Number($('#pdfReview', r).value),
      selection: forcedSelection || segmentedValue(r, 'pdfItens'),
      title: $('#pdfTitle', r).value,
      includeFavorites: Boolean($('#pdfIncludeFavorites', r)?.checked),
      interfaceLanguage: settings.get('idiomaInterface'),
      seen,
      understood,
      review,
    });
  const session = screen.sessao;
  const button = $('#btnExport', r);
  const onGeneratePdf = (result) => {
    if (!result || screen.sessao !== session || !r.contains(button)) return;
    screen.material = result.pacote;
    screen.titulo = result.pacote.titulo;
    screen.setPendingChanges(result.pacote.itens.length < screen.availableItems.length);
  };

  $('#btnExportMp3', r).addEventListener('click', () => openMp3Export(exportData()));
  // Caderno (P5a e P5c): o material atual inteiro, com o progresso de cada item, como o
  // "Salvar marcador"; a seleção de itens do cartão vale só para o PDF e o EPUB.
  bindNotebookButtons(r, () => exportData('todos'));
  $('#btnSaveProgress', r).addEventListener('click', () => {
    // O progresso leva todos os itens do material e o estado da sessão.
    const s = screen.sessao;
    const listeningMarks = savedListeningMarks(screen.marcacoesEscuta);
    const saved = saveProgress(exportData('todos'), {
      itens: s.itens,
      indiceAtual: s.indice,
      vistos: [...s.vistos],
      segundosAtivos: Math.round(s.segundosAtivos),
      concluida: s.state === SESSION_STATES.FINISHED,
      ...(screen.activeListening && listeningMarks.length
        ? { marcacoesEscuta: listeningMarks }
        : {}),
    });
    if (!saved) return;
    screen.material = saved.material;
    screen.titulo = saved.material.titulo;
    screen.setPendingChanges(false);
  });
  $('#btnExportTsv', r).addEventListener('click', () => {
    const data = exportData();
    const file = generateAnkiTsv({
      itens: data.itens,
      traducao: data.itens.map((item) => known().get(item) || ''),
      contextos: data.contextos || [],
    });
    const name = `anki_${slug(data.titulo, 30)}.tsv`;
    downloadFile(new Blob([file], { type: 'text/tab-separated-values;charset=utf-8' }), name);
  });
  $('#btnKit', r).addEventListener('click', () =>
    openKit(exportData(), { onGeneratePdf, known: known() })
  );
  $('#btnKitEpub', r).addEventListener('click', () =>
    openEpubKit(exportData(), { onGenerateEpub: onGeneratePdf, known: known() })
  );
  $('#btnExportEpub', r).addEventListener('click', async (e) => {
    onGeneratePdf(await exportEpubFromButton(e.currentTarget, exportData(), { known: known() }));
  });
  button.addEventListener('click', async (e) => {
    onGeneratePdf(await exportPdfFromButton(e.currentTarget, exportData(), { known: known() }));
  });
}
