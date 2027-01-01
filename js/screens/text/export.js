/**
 * "Praticar este texto" (as palavras ou as frases dele) e "Guardar este estudo", na tela Texto: o
 * Caderno, os arquivos (kits, PDF, EPUB e MP3) e "Salvar marcador" (o progresso salvo, Decisão 77).
 */

import { TYPES } from '../../config.js';
import { $, html } from '../../core/dom.js';
import { ROUTES, navigate } from '../../core/nav.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import { extractSentences, extractWords } from '../../text/extract.js';
import { reviewSelect } from '../../ui/components.js';
import {
  openKit,
  openEpubKit,
  translationToggle,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
  saveProgress,
} from '../../ui/exportActions.js';
import { openMp3Export } from '../../ui/mp3Dialog.js';
import { bindMoreOptions } from '../../ui/moreOptions.js';
import { bindNotebookButtons } from '../../ui/notebookActions.js';
import { STUDY_OUTPUT_TEXTS, fileOptionsHtml, studyOutputsHtml } from '../../ui/studyOutputs.js';
import { toast } from '../../ui/toast.js';
import { textExportPackage } from '../../study/study-export.js';

export function exportHtml(screen) {
  const t = STUDY_OUTPUT_TEXTS;
  return html`
    <section class="card" aria-labelledby="practiceTitle">
      <h2 class="section__title" id="practiceTitle">Praticar este texto</h2>
      <div class="actions">
        <button type="button" class="btn btn--secondary" id="btnStudyWords">
          📖 Estudar as palavras
        </button>
        <button type="button" class="btn btn--secondary" id="btnStudySentences">
          💬 Estudar as frases
        </button>
      </div>
    </section>
    ${studyOutputsHtml({
      noticeId: 'textChangesNotice',
      pending: screen.pendingChanges,
      fields: reviewSelect({
        id: 'textReview',
        suggestedStep: screen.material?.revisao?.etapa ?? 0,
        help: t.revisao,
      }),
      notebookHelp: t.levaTexto,
      // Com o material em português, não há tradução nem outra opção: a parte recolhida some.
      fileOptions: translationToggle(screen.idioma, fileOptionsHtml),
      pdfId: 'btnExportText',
    })}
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
  const section = $('[data-study-outputs]', r);
  const t = STUDY_OUTPUT_TEXTS;
  const options = bindMoreOptions(section, (language) => [
    {
      rotulo: t.traducao,
      valor: translate($('#includeTranslation', r).checked ? t.sim : t.nao, language),
    },
  ]);
  screen.events.on(document, 'idioma-interface-alterado', (e) => options.refresh(e.detail.idioma));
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
  bindNotebookButtons(r, () => (requireText() ? exportData() : null), {
    onSaved: ({ texto }) => {
      if (screen.texto === texto && r.contains(section)) screen.setPendingChanges(false);
    },
  });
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
