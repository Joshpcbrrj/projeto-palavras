/**
 * Cartão "Exportar para estudar depois" da tela Texto: PDF, EPUB, kits, MP3, Caderno,
 * "Salvar marcador" (o progresso salvo, Decisão 77) e os atalhos para estudar as palavras ou as frases do texto.
 */

import { TYPES } from '../../config.js';
import { $, html } from '../../core/dom.js';
import { ROUTES, navigate } from '../../core/nav.js';
import { settings } from '../../services/settings.js';
import { extractSentences, extractWords } from '../../text/extract.js';
import { reviewSelect } from '../../ui/components.js';
import {
  openKit,
  openEpubKit,
  translationToggle,
  exportButtons,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
  saveProgress,
} from '../../ui/exportActions.js';
import { openMp3Export } from '../../ui/mp3Dialog.js';
import { notebookButtonsHtml, bindNotebookButtons } from '../../ui/notebookActions.js';
import { toast } from '../../ui/toast.js';
import { textExportPackage } from '../../study/study-export.js';

export function exportHtml(screen) {
  return html`
    <div class="card">
      <h3 class="section__title">Exportar para estudar depois</h3>
      <p
        class="field__help field__help--notice"
        id="textChangesNotice"
        role="status"
        ${screen.pendingChanges ? '' : html`hidden`}
      >
        Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem
        exportar, elas serão perdidas.
      </p>
      <p class="text-soft">
        Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
        textos entre visitas.
      </p>
      <div class="grid-2 grid-2--compact">
        ${reviewSelect({
          id: 'textReview',
          suggestedStep: screen.material?.revisao?.etapa ?? 0,
        })}
      </div>
      ${translationToggle(screen.idioma)}
      ${exportButtons('btnExportText')}
      ${notebookButtonsHtml()}
      <p class="field__help">
        O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
      </p>
      <div class="separator"></div>
      <p class="text-soft">Transforme este texto em flashcards:</p>
      <div class="actions">
        <button type="button" class="btn btn--secondary" id="btnStudyWords">
          📖 Estudar as palavras
        </button>
        <button type="button" class="btn btn--secondary" id="btnStudySentences">
          💬 Estudar as frases
        </button>
      </div>
    </div>
  `;
}

export function bindExport(screen) {
  const r = screen.root;
  const requireText = () => {
    if (screen.texto.trim()) return true;
    toast.aviso('Digite ou cole um texto primeiro.');
    return false;
  };

  bindTranslationToggle(r);
  // Tradução já feita para este mesmo texto (PDF reaberto ou exportado agora): reaproveita.
  const rememberTranslation = (result) => {
    if (!result?.pacote) return;
    if (result.pacote.traducao) {
      screen.savedTranslation = { texto: result.pacote.texto, traducao: result.pacote.traducao };
    }
    screen.alignedTranslations = result.pacote.traducaoAlinhada || [];
    screen.alignedTranslationText = screen.alignedTranslations.join('\n');
    screen.material = result.pacote;
    screen.setPendingChanges(false);
  };

  const exportData = () =>
    textExportPackage(screen, {
      days: Number($('#textReview', r).value),
      alignedTranslation: screen.getAlignedTranslation(),
      interfaceLanguage: settings.get('idiomaInterface'),
    });

  $('#btnSaveProgress', r).addEventListener('click', () => {
    if (!requireText()) return;
    const saved = saveProgress(exportData(), {
      // O leitor só corresponde ao texto atual no modo de leitura.
      ...(screen.modo === 'ouvir' && screen.reader.total
        ? { trechoAtual: screen.reader.indice }
        : {}),
      ...(screen.palavrasCapturadas.length
        ? {
            palavrasCapturadas: screen.palavrasCapturadas.map((word, i) => ({
              palavra: word,
              contexto: (screen.capturedContexts[i] || '').slice(0, 500),
            })),
          }
        : {}),
    });
    if (!saved) return;
    screen.material = saved.material;
    screen.setPendingChanges(false);
  });
  $('#btnExportMp3', r).addEventListener('click', () => {
    if (requireText()) openMp3Export(exportData());
  });
  // Caderno (P5a e P5c): o texto atual vira uma lição.
  bindNotebookButtons(r, () => (requireText() ? exportData() : null));
  $('#btnKit', r).addEventListener('click', () => {
    if (requireText()) openKit(exportData(), { onGeneratePdf: rememberTranslation });
  });
  $('#btnKitEpub', r).addEventListener('click', () => {
    if (requireText()) openEpubKit(exportData(), { onGenerateEpub: rememberTranslation });
  });
  $('#btnExportEpub', r).addEventListener('click', async (e) => {
    if (requireText())
      rememberTranslation(await exportEpubFromButton(e.currentTarget, exportData()));
  });
  $('#btnExportText', r).addEventListener('click', async (e) => {
    if (requireText())
      rememberTranslation(await exportPdfFromButton(e.currentTarget, exportData()));
  });

  const study = (type) => {
    if (!requireText()) return;
    const options = { idioma: screen.idioma };
    const items =
      type === TYPES.SENTENCES
        ? extractSentences(screen.texto, options)
        : extractWords(screen.texto, {
            ...options,
            ignorarComuns: settings.get('ignorarComuns'),
          });
    if (!items.length) {
      toast.aviso(`Nenhuma ${type === TYPES.SENTENCES ? 'frase' : 'palavra'} encontrada no texto.`);
      return;
    }
    navigate(type === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
      itens: items,
      idioma: screen.idioma,
      texto: screen.texto,
    });
  };
  $('#btnStudyWords', r).addEventListener('click', () => study(TYPES.WORDS));
  $('#btnStudySentences', r).addEventListener('click', () => study(TYPES.SENTENCES));
}
