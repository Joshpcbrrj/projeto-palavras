/**
 * Leitura de textos com áudio: o texto é lido frase a frase, com destaque
 * da frase atual, controle de velocidade, repetição e exportação para PDF/MP3.
 *
 * A classe é o ponto de entrada do roteador e guarda o estado da tela; cada parte fica num
 * módulo de `js/screens/text/` (Prompt 2, Decisão 68), que recebe a tela como primeiro
 * parâmetro: `editor.js` (aba Editar), `reader.js` e `playback.js` (aba Ouvir e o estado da
 * leitura), `vocabulary.js` e `cloze.js` (vocabulário com contexto e lacunas) e `export.js`
 * (exportação). Os métodos de mesmo nome aqui só repassam a chamada, e as chamadas entre os
 * módulos passam pela tela (só `reader.js` chama direto o `vocabularyHtml` e o
 * `bindVocabulary` de `vocabulary.js`, que não são métodos da tela). O pacote exportado é montado em `js/study/study-export.js`.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { $, createEventScope, html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { speaker, voices } from '../audio/index.js';
import { splitSpeaker } from '../audio/export/plan.js';
import { TextReader } from '../audio/reader.js';
import { reviewStatus } from '../contracts/package.js';
import { settings } from '../services/settings.js';
import { splitForReading } from '../text/extract.js';
import { backLinkHtml } from '../ui/backLink.js';
import { bindVoiceStatus, reviewBadge } from '../ui/components.js';
import { confirmLeaveUnsaved } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { studiedTextContent } from '../study/lesson-review-flow.js';
import {
  confirmLeaveReview,
  finishLessonReview,
  lessonReviewBannerHtml,
} from '../ui/lessonReview.js';
import { editorHtml, bindEditor } from './text/editor.js';
import { readerHtml, bindReader } from './text/reader.js';
import { onReaderChange, updateTextVisibility, onReadingFinish } from './text/playback.js';
import {
  getReaderTextSelection,
  updateVocabularySelection,
  captureSelectedWord,
  updateCaptures,
  highlightVocabulary,
} from './text/vocabulary.js';
import {
  openCloze,
  openSentenceCloze,
  prepareCloze,
  listenCloze,
  checkCloze,
  revealCloze,
  closeCloze,
} from './text/cloze.js';
import { exportHtml, bindExport } from './text/export.js';

export class TextScreen {
  /**
   * @param {{material?: object, retomada?: object}} [params] material do tipo texto vindo
   *   da revisão e, opcionalmente, o estado de um progresso salvo (`js/study/progress.js`).
   *   Com `lessonReview` (Prompt 22), a tela revisa uma lição do Caderno: só a leitura, com as
   *   marcações "Revisar" dos trechos, sem editar o texto nem exportar. Com `draft`, a tela volta
   *   do visualizador de arquivos com o editor preenchido. Com `unsaved`, o material ainda não está em
   *   nenhum arquivo, e sair pergunta antes.
   */
  constructor(params = {}) {
    const material = params.material || params.draft?.material || null;
    this.lessonReview = (material && params.lessonReview) || null;
    const studyPreferences = material?.preferenciasEstudo || {};
    this.material = material;
    this.titulo = material?.titulo || '';
    this.texto = material?.texto || '';
    this.idioma = material?.idioma || settings.get('idiomaOrigem');
    this.idiomaDestino = material?.idiomaDestino || settings.get('idiomaDestino');
    this.alignedTranslations = material?.traducaoAlinhada || [];
    this.alignedTranslationText = this.alignedTranslations.join('\n');
    this.modo = material ? 'ouvir' : 'editar';
    this.fonte = material?.fonte || null;
    this.nivel = material?.nivel;
    this.marcacoesTexto = new Set(material?.marcacoesTexto || []);
    // O "Texto com tradução" estudado antes de salvar: sair pergunta (Decisão 125).
    this.pendingChanges = Boolean(params.unsaved);
    this.beforeLeave = (event) => {
      if (!this.pendingChanges) return;
      event.preventDefault();
      event.returnValue = '';
    };
    // Tradução que veio no PDF reaberto (reaproveitada enquanto o texto não mudar).
    this.savedTranslation = material?.traducao
      ? { texto: material.texto, traducao: material.traducao }
      : null;
    this.dialogo = false;
    this.dialogueVoices = new Map();
    const captures = params.resumeState?.palavrasCapturadas || [];
    this.palavrasCapturadas = captures.map((capture) => capture.palavra);
    this.capturedContexts = captures.map((capture) => capture.contexto);
    // Trecho em que a leitura parou, aplicado quando o leitor é montado.
    this.initialPassage = params.resumeState?.trechoAtual ?? null;
    this.vocabularySelection = null;
    this.captureStatus = 'Selecione uma palavra ou expressão para guardar seu contexto.';
    if (params.draft) this.restoreDraft(params.draft);
    this.velocidade = studyPreferences.velocidade ?? settings.get('velocidadeFala');
    this.ladderSpeeds = studyPreferences.ladderSpeeds || [0.7, 1, 1.3];
    this.events = createEventScope();
    this.voiceSelect = null;
    this.reader = new TextReader(speaker, { onChange: (info) => this.onReaderChange(info) });
    this.reader.velocidade = this.velocidade;
    this.reader.pauseBetweenPassagesMs = studyPreferences.pauseBetweenSentencesMs ?? 0;
    this.reader.repeatPassage = studyPreferences.repetirFrase ?? false;
    this.shadowingMode = studyPreferences.modo === 'shadowing';
    this.reader.shadowingPause = this.shadowingMode;
    this.reader.preparar = (passage) => this.prepareSegment(passage);
    this.textRevealed = false;
    this.shadowingIndex = 0;
    this.loopAIndex = null;
    this.loopSelection = null;
    this.clozeSession = null;
    this.hiddenClozeIndex = null;
  }

  /** A volta do visualizador de arquivos: o editor como estava, ou com o texto do arquivo. */
  restoreDraft(draft) {
    this.titulo = draft.titulo;
    this.texto = draft.texto;
    this.idioma = draft.idioma;
    this.idiomaDestino = draft.idiomaDestino ?? this.idiomaDestino;
    this.alignedTranslationText = draft.alignedTranslationText ?? '';
    this.alignedTranslations = this.getAlignedTranslation() || [];
    this.marcacoesTexto = new Set(draft.marcacoesTexto);
    this.pendingChanges = draft.pending;
    this.modo = 'editar';
    this.fonte = draft.fonte ?? null;
    this.nivel = draft.nivel;
    this.savedTranslation = draft.savedTranslation ?? null;
    this.palavrasCapturadas = draft.palavrasCapturadas ?? [];
    this.capturedContexts = draft.capturedContexts ?? [];
  }

  /** Em diálogos ("Anna: ..."), não lê o nome e usa uma voz diferente para cada pessoa. */
  prepareSegment(passage) {
    const speech = this.dialogo ? splitSpeaker(passage.texto) : null;
    if (!speech) return { texto: passage.texto };
    const key = speech.speaker.toLowerCase();
    if (!this.dialogueVoices.has(key)) this.dialogueVoices.set(key, this.dialogueVoices.size % 2);
    const main = voices.choose(this.idioma);
    const second = voices.list(this.idioma).find((v) => v !== main) || main;
    const voice = this.dialogueVoices.get(key) === 1 ? second : main;
    return { texto: speech.speech, voice: voice || undefined };
  }

  build(root) {
    this.root = root;
    window.addEventListener('beforeunload', this.beforeLeave);
    this.draw();
  }

  unmount() {
    window.removeEventListener('beforeunload', this.beforeLeave);
    this.reader.destroy();
    speaker.cancel();
    this.events.clear();
    this.voiceSelect?.destroy();
    this.voiceStatus?.destroy();
  }

  /** Chamada pelo roteador antes de sair por um link ou pelo botão "voltar". */
  canLeave() {
    if (!this.pendingChanges) return true;
    return this.lessonReview ? confirmLeaveReview() : confirmLeaveUnsaved();
  }

  /** "Concluir revisão": para a leitura e pergunta o resultado da lição (Prompt 22). */
  async finishReview() {
    this.reader.parar();
    const content = studiedTextContent(this.lessonReview.content, this.marcacoesTexto);
    if (await finishLessonReview(this.lessonReview, content)) this.pendingChanges = false;
  }

  setPendingChanges(pending) {
    this.pendingChanges = Boolean(pending);
    const notice = $('#textChangesNotice', this.root);
    if (notice) notice.hidden = !this.pendingChanges;
  }

  draw() {
    this.events.clear();
    this.voiceSelect?.destroy();
    this.voiceStatus?.destroy();

    render(
      this.root,
      html`
        <section class="screen">
          ${backLinkHtml(ROUTES.TEXT, DEFAULT_UI_LANGUAGE)}
          <header class="create__header">
            <h1 class="create__title">Idiomas · Textos</h1>
            ${
              this.lessonReview
                ? ''
                : html`<p class="create__subtitle">
                    Digite, cole ou abra um texto. Depois ouça e pratique.
                  </p>`
            }
          </header>
          <div class="card" ${this.lessonReview && !this.fonte ? html`hidden` : ''}>
            ${
              this.fonte
                ? html`<p class="card__note text-small">Fonte: <a href="${this.fonte.url}" target="_blank" rel="noopener">${this.fonte.nome} — ${this.fonte.titulo}</a> (${this.fonte.licenca})</p>`
                : ''
            }
            ${
              this.material?.revisao
                ? html`<p class="card__note">
                  📄 ${this.material.titulo} · ${reviewBadge(reviewStatus(this.material.revisao))}
                </p>`
                : ''
            }
            ${this.lessonReview ? '' : this.tabsHtml()}
          </div>
          ${this.lessonReview ? lessonReviewBannerHtml(this.lessonReview) : ''}
          ${this.modo === 'editar' ? this.editorHtml() : this.readerHtml()}
          ${this.lessonReview ? '' : this.exportHtml()}
        </section>
      `
    );

    $('#tabEdit', this.root)?.addEventListener('click', () => this.changeMode('editar'));
    $('#tabListen', this.root)?.addEventListener('click', () => this.changeMode('ouvir'));
    $('[data-finish-review]', this.root)?.addEventListener('click', () => this.finishReview());
    if (this.modo === 'editar') this.bindEditor();
    else this.bindReader();
    if (!this.lessonReview) this.bindExport();
    this.voiceStatus = bindVoiceStatus(this.root, () => this.idioma);
  }

  /** Abas "Editar" e "Ouvir" (escondidas na revisão da lição, que não muda o texto). */
  tabsHtml() {
    return html`<div class="tabs" role="tablist">
              <button
                role="tab"
                class="tabs__tab"
                id="tabEdit"
                aria-selected="${this.modo === 'editar'}"
              >
                ✏️ Editar
              </button>
              <button
                role="tab"
                class="tabs__tab"
                id="tabListen"
                aria-selected="${this.modo === 'ouvir'}"
              >
                🎧 Ouvir
              </button>
            </div>`;
  }

  changeMode(mode) {
    if (mode === this.modo) return;
    if (mode === 'ouvir' && !this.texto.trim()) {
      toast.aviso('Digite ou cole um texto antes de ouvir.');
      $('#textContent', this.root)?.focus();
      return;
    }
    this.reader.parar();
    // A tradução, o teste de voz e a lacuna falam sem passar pelo leitor.
    speaker.cancel();
    this.modo = mode;
    this.draw();
  }

  getAlignedTranslation(total = splitForReading(this.texto, { idioma: this.idioma }).length) {
    if (!this.alignedTranslationText.trim()) return undefined;
    const lines = this.alignedTranslationText
      .trimEnd()
      .split(/\r?\n/)
      .map((line) => line.trim());
    if (lines.length !== total || !lines.every(Boolean)) return undefined;
    return lines;
  }

  // ------------------------------------------------------------ Editor (text/editor.js)

  editorHtml() {
    return editorHtml(this);
  }

  bindEditor() {
    return bindEditor(this);
  }

  // ------------------- Leitor (text/reader.js, playback.js, vocabulary.js e cloze.js)

  readerHtml() {
    return readerHtml(this);
  }

  bindReader() {
    return bindReader(this);
  }

  getReaderTextSelection() {
    return getReaderTextSelection(this);
  }

  updateVocabularySelection() {
    return updateVocabularySelection(this);
  }

  captureSelectedWord() {
    return captureSelectedWord(this);
  }

  updateCaptures() {
    return updateCaptures(this);
  }

  highlightVocabulary() {
    return highlightVocabulary(this);
  }

  openCloze(index) {
    return openCloze(this, index);
  }

  openSentenceCloze(index) {
    return openSentenceCloze(this, index);
  }

  prepareCloze(sentence, answer, hiddenIndex) {
    return prepareCloze(this, sentence, answer, hiddenIndex);
  }

  listenCloze() {
    return listenCloze(this);
  }

  checkCloze() {
    return checkCloze(this);
  }

  revealCloze() {
    return revealCloze(this);
  }

  closeCloze() {
    return closeCloze(this);
  }

  onReaderChange(options) {
    return onReaderChange(this, options);
  }

  updateTextVisibility() {
    return updateTextVisibility(this);
  }

  onReadingFinish() {
    return onReadingFinish(this);
  }

  // ---------------------------------------------------------- Exportar (text/export.js)

  exportHtml() {
    return exportHtml(this);
  }

  bindExport() {
    return bindExport(this);
  }
}
