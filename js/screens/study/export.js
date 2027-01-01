/**
 * "Guardar este estudo", no resultado da tela de estudo: o Caderno, os arquivos (kits, PDF, EPUB, MP3 e
 * TSV para o Anki) e "Salvar marcador" (o progresso salvo, Decisão 77).
 */

import { $, html, downloadFile } from '../../core/dom.js';
import { studyExportPackage } from '../../study/study-export.js';
import { toggle, reviewSelect, segmentedValue } from '../../ui/components.js';
import {
  translationToggle,
  openKit,
  openEpubKit,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
  saveProgress,
} from '../../ui/exportActions.js';
import { bindMoreOptions } from '../../ui/moreOptions.js';
import { bindNotebookButtons } from '../../ui/notebookActions.js';
import { STUDY_OUTPUT_TEXTS, fileOptionsHtml, studyOutputsHtml } from '../../ui/studyOutputs.js';
import { slug } from '../../core/utils.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import { SESSION_STATES } from '../../study/session.js';
import { savedListeningMarks } from '../../study/study-result.js';
import { knownTranslations } from '../../services/export.js';
import { generateAnkiTsv } from '../../services/tsv.js';
import { openMp3Export } from '../../ui/mp3Dialog.js';

/** Escolha dos itens que vão para os arquivos: o valor e o rótulo, com a quantidade. */
const ITEM_CHOICES = Object.freeze([
  { value: 'revisar', label: 'Para revisar' },
  { value: 'entendi', label: 'Entendi' },
  { value: 'vistos', label: 'Estudadas' },
  { value: 'todos', label: 'Todas' },
]);

/** As escolhas que aparecem: as marcações só existem na escuta ativa. */
function itemChoices(screen, { understood, review, seen }) {
  const totals = {
    revisar: review.length,
    entendi: understood.length,
    vistos: seen.length,
    todos: screen.availableItems.length,
  };
  const marked = review.length ? 'revisar' : understood.length ? 'entendi' : 'todos';
  const chosen = screen.activeListening ? marked : 'vistos';
  return ITEM_CHOICES.filter(
    ({ value }) => screen.activeListening || !['revisar', 'entendi'].includes(value)
  ).map(({ value, label }) => ({
    value,
    label,
    total: totals[value],
    checked: value === chosen,
    disabled: ['revisar', 'entendi'].includes(value) && !totals[value],
  }));
}

/** "Guardar este estudo", no resultado (escondido na revisão da lição). */
export function exportCardHtml(screen, { understood, review, seen, suggestedStep, defaultTitle }) {
  const t = STUDY_OUTPUT_TEXTS;
  return studyOutputsHtml({
    noticeId: 'studyChangesNotice',
    fields: html`<div class="field">
        <label class="field__label" for="pdfTitle">Título</label>
        <input id="pdfTitle" class="input" maxlength="120" value="${defaultTitle}" />
      </div>
      ${reviewSelect({ id: 'pdfReview', suggestedStep, help: t.revisao })}`,
    notebookHelp: t.levaItens,
    fileOptions: fileOptionsHtml(html`<fieldset class="field">
        <legend class="field__label">Itens</legend>
        <div class="segmented">
          ${itemChoices(screen, { understood, review, seen }).map(
            ({ value, label, total, checked, disabled }) =>
              html`<label class="segmented__option"
                ><input
                  type="radio"
                  name="pdfItens"
                  value="${value}"
                  ${checked ? html`checked` : ''}
                  ${disabled ? html`disabled` : ''}
                /><span>${label} (${total})</span></label
              >`
          )}
        </div>
      </fieldset>
      ${toggle({
        id: 'pdfIncludeFavorites',
        label: 'Incluir seção “Minhas palavras importantes”',
        help: 'Marque palavras ou frases importantes na lista de estudo.',
        marked: Boolean(screen.material?.incluirFavoritos),
      })}
      ${translationToggle(screen.config.idioma)}`),
    pdfId: 'btnExport',
    anki: true,
  });
}

/** O resumo de "Opções dos arquivos", com os valores de agora. */
function fileOptionsSummary(screen, lists, language) {
  const t = STUDY_OUTPUT_TEXTS;
  const r = screen.root;
  const answer = (selector) => translate($(selector, r).checked ? t.sim : t.nao, language);
  const chosen = segmentedValue(r, 'pdfItens');
  const { label, total } = itemChoices(screen, lists).find(({ value }) => value === chosen);
  return [
    { rotulo: t.itens, valor: `${translate(label, language)}: ${total}` },
    { rotulo: t.importantes, valor: answer('#pdfIncludeFavorites') },
    ...($('.translation-area', r).hidden
      ? []
      : [{ rotulo: t.traducao, valor: answer('#includeTranslation') }]),
  ];
}

/**
 * Liga o cartão de exportação (fora da revisão da lição). Os itens vistos e as marcações da
 * escuta são os mesmos do resultado.
 */
export function bindExport(screen, { seen, understood, review }) {
  const r = screen.root;
  bindTranslationToggle(r);
  const options = bindMoreOptions($('[data-study-outputs]', r), (language) =>
    fileOptionsSummary(screen, { seen, understood, review }, language)
  );
  screen.events.on(document, 'idioma-interface-alterado', (e) => options.refresh(e.detail.idioma));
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
  bindNotebookButtons(r, () => exportData('todos'), {
    onSaved: () => {
      if (screen.sessao === session && r.contains(button)) screen.setPendingChanges(false);
    },
  });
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
