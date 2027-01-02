/**
 * Estudo com flashcards (palavras ou frases), em quatro etapas:
 * 1. texto de origem → 2. configuração → 3. estudo → 4. resultado/exportação.
 *
 * Também recebe itens prontos vindos da tela "Revisar arquivo" ou "Texto".
 *
 * A classe é o ponto de entrada do roteador e guarda o estado da tela; cada passo fica num
 * módulo de `js/screens/study/` (Prompt 2, Decisão 68), que recebe a tela como primeiro
 * parâmetro: `source.js` (Material), `settings.js` (Configurar), `session.js`, `listening.js`,
 * `quiz.js` e `dictation.js` (Estudar), `result.js` e `export.js` (Resultado), e `round.js` (a
 * rodada "Repetir só o que faltou"). Os métodos de mesmo nome aqui só repassam a chamada, e as
 * chamadas entre os módulos passam pela tela (menos o `bindExport` de `export.js` e a rodada de
 * `round.js`, que `result.js` chama direto). A lógica sem DOM fica em `js/study/`
 * (`quiz-options.js`, `dictation-compare.js`, `practice-round.js`, `study-export.js`).
 */

import { DEFAULT_UI_LANGUAGE, TYPES, typeName } from '../config.js';
import { createEventScope, html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { speaker } from '../audio/index.js';
import { settings } from '../services/settings.js';
import { SESSION_STATES } from '../study/session.js';
import { sessionProgress } from '../study/study-result.js';
import { extractSentences, extractWords } from '../text/extract.js';
import { backLinkHtml } from '../ui/backLink.js';
import { bindVoiceStatus, steps } from '../ui/components.js';
import { confirmLeaveUnsaved } from '../ui/dialog.js';
import {
  confirmLeaveReview,
  finishLessonReview,
  lessonReviewBannerHtml,
} from '../ui/lessonReview.js';
import { studiedListContent } from '../study/lesson-review-flow.js';
import { hasQuizMeanings, quizOptions } from '../study/quiz-options.js';
import { textHtml, bindText } from './study/source.js';
import { settingsHtml, materialOriginHtml, bindSettings } from './study/settings.js';
import {
  startSession,
  studyHtml,
  bindStudy,
  showItem,
  showCardInstruction,
  advanceStudy,
  updateState,
  endSession,
  updateReview,
} from './study/session.js';
import {
  pronounce,
  listenActiveSentence,
  markListening,
  listeningMarkedItems,
} from './study/listening.js';
import { quizQuestion, renderQuizOptions, answerQuiz } from './study/quiz.js';
import { checkDictation, revealDictation, showDictationComparison } from './study/dictation.js';
import { resultHtml, favoriteButtonHtml, itemDetailsHtml, bindResult } from './study/result.js';
import { exportCardHtml } from './study/export.js';
import { bindRoundResult, roundResultHtml } from './study/round.js';

const STEPS = ['Material', 'Configurar', 'Estudar', 'Resultado'];

export class StudyScreen {
  /**
   * @param {'palavras'|'frases'} type
   * @param {object} [params]
   * @param {string[]} [params.itens] itens prontos para estudar
   * @param {object} [params.material] pacote de origem (para manter id e revisão)
   * @param {string} [params.texto] texto para preencher a primeira etapa
   * @param {{texto: string, idioma: string}} [params.draft] a volta do visualizador de arquivos: o
   *   texto e o idioma da primeira etapa
   * @param {Map<string, string>} [params.conhecidas] traduções já existentes (PDFs combinados)
   * @param {object} [params.retomada] sessão de um progresso salvo (`js/study/progress.js`)
   * @param {object} [params.lessonReview] revisão de uma lição do Caderno (Prompt 22): a tela
   *   ganha a faixa "Revisando a Lição N" e esconde as ações que não fazem sentido nela
   */
  constructor(type, params = {}) {
    this.tipo = type;
    this.lessonReview = params.lessonReview || null;
    this.material = params.material || null;
    const studyPreferences = this.material?.preferenciasEstudo || {};
    this.known = params.known || new Map();
    this.texto = params.texto || params.draft?.texto || '';
    this.activeListening =
      type === TYPES.SENTENCES &&
      (Boolean(params.activeListening) ||
        ['escuta-ativa', 'shadowing'].includes(studyPreferences.modo));
    this.shadowingListening = this.activeListening && studyPreferences.modo === 'shadowing';
    this.dictationMode = type === TYPES.SENTENCES && studyPreferences.modo === 'ditado';
    this.quizMode = type === TYPES.WORDS && studyPreferences.modo === 'quiz';
    this.quizDirection = studyPreferences.quizDirection || 'palavra-significado';
    this.dictationSolved = false;
    this.quizSolved = false;
    this.quizOptions = [];
    this.marcacoesEscuta = new Map();
    // Quiz e ditado: a primeira resposta de cada índice da sessão, certa ou não, só na memória.
    this.answers = new Map();
    // Rodada "Repetir só o que faltou": a sessão original guardada, ou null fora dela.
    this.round = null;
    this.restoredFields = null;
    this.listeningReadyToReveal = false;
    this.listeningRevealed = false;
    this.pendingChanges = false;
    this.beforeLeave = (event) => {
      if (!this.pendingChanges) return;
      event.preventDefault();
      event.returnValue = '';
    };
    this.listeningControl = null;
    this.availableItems = params.itens?.length ? [...params.itens] : [];
    this.etapa = this.availableItems.length ? 1 : 0;

    const prefs = settings.carregar();
    this.config = {
      idioma: this.material?.idioma || params.idioma || params.draft?.idioma || prefs.idiomaOrigem,
      audioAutomatico: studyPreferences.audioAutomatico ?? prefs.audioAutomatico,
      repeticoes: studyPreferences.repeticoes ?? prefs.repeticoes,
      repetitionPauseMs: studyPreferences.repetitionPauseMs ?? 450,
      velocidade: studyPreferences.velocidade ?? prefs.velocidadeFala,
      tempo: studyPreferences.pauseBetweenItemsSeconds ?? settings.getPause(type),
      amount: 0,
      embaralhar: prefs.embaralhar,
    };
    this.titulo = this.material?.titulo || '';
    // Sessão interrompida de um progresso salvo: pode continuar do item em que parou.
    this.resumeState =
      params.resumeState?.itens?.length && !params.resumeState.concluida
        ? params.resumeState
        : null;
    this.sessao = null;
    this.voiceNoticeShown = false;
    this.events = createEventScope();
    this.voiceSelect = null;
    const itemsWithContexts = Array.isArray(params.itens) ? params.itens : [];
    const contexts =
      Array.isArray(params.contextos) && params.contextos.length === itemsWithContexts.length
        ? params.contextos
        : [];
    this.contextsByItem = new Map(
      itemsWithContexts.flatMap((item, index) => (contexts[index] ? [[item, contexts[index]]] : []))
    );
    const metadataItems = itemsWithContexts.length ? itemsWithContexts : this.material?.itens || [];
    const attachMetadata = (values) =>
      new Map(
        metadataItems.flatMap((item, index) => (values[index] ? [[item, values[index]]] : []))
      );
    this.meaningsByItem = attachMetadata(params.significados || this.material?.significados || []);
    this.notesByItem = attachMetadata(params.notas || this.material?.notas || []);
    this.progressByItem = attachMetadata(params.progresso || this.material?.progresso || []);
    this.favoritesByItem = new Set(
      (this.material?.itens || []).filter((item, index) => this.material.favoritos?.[index])
    );
  }

  /** O endereço desta tela. */
  get route() {
    return this.tipo === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS;
  }

  get nome() {
    return typeName(this.tipo);
  }

  get singularName() {
    return typeName(this.tipo, { plural: false });
  }

  quizAvailable() {
    return this.tipo === TYPES.WORDS && hasQuizMeanings(this.availableItems, this.meaningsByItem);
  }

  createQuizOptions(item) {
    return quizOptions({
      item,
      items: this.availableItems,
      meanings: this.meaningsByItem,
      direction: this.quizDirection,
    });
  }

  extract(text) {
    const options = { idioma: this.config.idioma };
    return this.tipo === TYPES.SENTENCES
      ? extractSentences(text, options)
      : extractWords(text, { ...options, ignorarComuns: false });
  }

  build(root) {
    this.root = root;
    this.closed = false;
    window.addEventListener('beforeunload', this.beforeLeave);
    this.draw();
  }

  unmount() {
    this.closed = true;
    window.removeEventListener('beforeunload', this.beforeLeave);
    this.listeningControl?.abort();
    this.sessao?.end();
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

  /**
   * Progresso por item na revisão da lição: o anterior mais as marcações da sessão atual.
   * "Estudar de novo" guarda as marcações da sessão anterior antes de começar outra. Durante a
   * rodada do que faltou, vale a sessão original.
   */
  reviewProgress() {
    if (!this.sessao) return this.progressByItem;
    const { sessao: session, marcacoesEscuta: marks } = this.round?.original ?? this;
    return sessionProgress({
      anterior: this.progressByItem,
      marks,
      lessonItems: session.itens,
      dias: this.lessonReview.itemDays,
    });
  }

  /** "Concluir revisão": pausa o estudo e pergunta o resultado da lição (Prompt 22). */
  async finishReview() {
    if (this.sessao?.state === SESSION_STATES.RUNNING) this.sessao.pause();
    this.listeningControl?.abort();
    speaker.cancel();
    const content = studiedListContent(this.lessonReview.content, this.reviewProgress());
    if (await finishLessonReview(this.lessonReview, content)) this.pendingChanges = false;
  }

  /**
   * O aviso de alterações nasce visível no estudo e no resultado (a sessão começa marcando
   * alterações) e depois segue esta marcação. A rodada do que faltou não altera nada.
   */
  setPendingChanges(pending) {
    if (!this.round) this.updatePendingChanges(pending);
  }

  updatePendingChanges(pending) {
    this.pendingChanges = Boolean(pending);
    this.root?.querySelectorAll('#studyChangesNotice').forEach((notice) => {
      notice.hidden = !this.pendingChanges;
    });
  }

  /**
   * O resultado de uma sessão ainda vale quando um arquivo termina de ser gerado: na tela ou
   * guardado durante a rodada do que faltou.
   */
  isResultCurrent(session) {
    if (this.closed) return false;
    if (this.round) return this.round.original.sessao === session;
    return this.sessao === session && this.etapa === 3;
  }

  draw() {
    this.events.clear();
    this.voiceSelect?.destroy();
    this.voiceSelect = null;
    this.voiceStatus?.destroy();
    this.voiceStatus = null;

    const content = [this.textHtml, this.settingsHtml, this.studyHtml, this.resultHtml][
      this.etapa
    ].call(this);
    const subtitle =
      this.tipo === TYPES.SENTENCES
        ? 'Pratique frases completas ouvindo a pronúncia de cada uma.'
        : 'Pratique palavras em flashcards com pronúncia.';
    render(
      this.root,
      html`
        <section class="screen ${this.etapa === 1 ? 'screen--steady' : ''}">
          ${backLinkHtml(this.route, DEFAULT_UI_LANGUAGE)}
          <header class="create__header">
            <h1 class="create__title">
              ${this.tipo === TYPES.SENTENCES ? 'Idiomas · Frases' : 'Idiomas · Palavras'}
            </h1>
            ${this.lessonReview ? '' : html`<p class="create__subtitle">${subtitle}</p>`}
          </header>
          <div class="card">${steps(STEPS, this.etapa)}</div>
          ${this.lessonReview ? lessonReviewBannerHtml(this.lessonReview) : ''} ${content}
        </section>
      `
    );
    [this.bindText, this.bindSettings, this.bindStudy, this.bindResult][this.etapa].call(this);
    this.root
      .querySelector('[data-finish-review]')
      ?.addEventListener('click', () => this.finishReview());
    // Aviso de voz do idioma do material, na configuração e durante o estudo.
    if (this.root.querySelector('[data-voice-status]')) {
      this.voiceStatus = bindVoiceStatus(this.root, () => this.config.idioma);
    }
  }

  goTo(step) {
    this.etapa = step;
    this.draw();
  }

  // ------------------------------------------------- Etapa 1: texto (study/source.js)

  textHtml() {
    return textHtml(this);
  }

  bindText() {
    return bindText(this);
  }

  // ------------------------------------------ Etapa 2: configuração (study/settings.js)

  settingsHtml() {
    return settingsHtml(this);
  }

  materialOriginHtml() {
    return materialOriginHtml(this);
  }

  bindSettings() {
    return bindSettings(this);
  }

  // ------------- Etapa 3: estudo (study/session.js, listening.js, quiz.js e dictation.js)

  /**
   * @param {string[]} [items] lista pronta (estudar de novo ou continuar)
   * @param {object} [resumeState] estado salvo: continua do item em que parou
   */
  startSession(items, resumeState) {
    return startSession(this, items, resumeState);
  }

  pronounce(item, signal) {
    return pronounce(this, item, signal);
  }

  listenActiveSentence() {
    return listenActiveSentence(this);
  }

  markListening(mark) {
    return markListening(this, mark);
  }

  listeningMarkedItems(mark) {
    return listeningMarkedItems(this, mark);
  }

  studyHtml() {
    return studyHtml(this);
  }

  bindStudy() {
    return bindStudy(this);
  }

  showItem(item, index, total) {
    return showItem(this, item, index, total);
  }

  /** Instrução do app dentro do cartão, que o tradutor automático não alcança. */
  showCardInstruction(instruction, language) {
    return showCardInstruction(this, instruction, language);
  }

  /** Guarda se a resposta do quiz ou do ditado estava certa. Vale a primeira de cada item. */
  recordAnswer(correct) {
    const { indice: index } = this.sessao;
    if (!this.answers.has(index)) this.answers.set(index, correct);
  }

  quizQuestion(item) {
    return quizQuestion(this, item);
  }

  renderQuizOptions() {
    return renderQuizOptions(this);
  }

  answerQuiz(index) {
    return answerQuiz(this, index);
  }

  checkDictation() {
    return checkDictation(this);
  }

  revealDictation() {
    return revealDictation(this);
  }

  showDictationComparison(answer, revealed) {
    return showDictationComparison(this, answer, revealed);
  }

  advanceStudy() {
    return advanceStudy(this);
  }

  updateState(state) {
    return updateState(this, state);
  }

  endSession() {
    return endSession(this);
  }

  updateReview() {
    return updateReview(this);
  }

  // ------------------------------- Etapa 4: resultado (study/result.js e export.js)

  resultHtml() {
    return this.round ? roundResultHtml(this) : resultHtml(this);
  }

  /** Botão de favorito de um item da lista do resultado. */
  favoriteButtonHtml(item, i) {
    return favoriteButtonHtml(this, item, i);
  }

  /** Significado e nota de um item da lista do resultado. */
  itemDetailsHtml(item, i) {
    return itemDetailsHtml(this, item, i);
  }

  /** "Guardar este estudo", no resultado (escondido na revisão da lição). */
  exportCardHtml(options) {
    return exportCardHtml(this, options);
  }

  bindResult() {
    return this.round ? bindRoundResult(this) : bindResult(this);
  }
}
