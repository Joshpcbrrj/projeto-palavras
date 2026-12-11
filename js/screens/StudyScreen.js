/**
 * Estudo com flashcards (palavras ou frases), em quatro etapas:
 * 1. texto de origem → 2. configuração → 3. estudo → 4. resultado/exportação.
 *
 * Também recebe itens prontos vindos da tela "Revisar arquivo" ou "Texto".
 */

import { LANGUAGES, LIMITS, MAX_PAUSE, MIN_PAUSE, TYPES, typeName } from '../config.js';
import { $, downloadFile, createEventScope, html, readFileText, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { sample, shuffle, wait, formatDateBR, formatDuration, clamp, slug } from '../core/utils.js';
import { speaker } from '../audio/index.js';
import { createReview, nextReview, reviewStatus, defaultTitle } from '../pdf/format.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { SESSION_STATES, StudySession } from '../study/session.js';
import {
  LISTENING_MARKS,
  markedItems,
  selectionItems,
  savedListeningMarks,
  studyMode,
  sessionProgress,
  itemsProgress,
  listeningMarkValue,
} from '../study/study-result.js';
import { extractSentences, extractWords } from '../text/extract.js';
import { extractSubtitleText } from '../text/subtitles.js';
import {
  toggle,
  screenHeader,
  bindVoiceSelect,
  bindSpeed,
  speedControl,
  steps,
  segmented,
  languageSelect,
  reviewSelect,
  voiceSelect,
  reviewBadge,
  segmentedValue,
} from '../ui/components.js';
import { knownTranslations } from '../services/export.js';
import { generateAnkiTsv } from '../services/tsv.js';
import {
  openKit,
  openEpubKit,
  translationToggle,
  exportButtons,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
  saveProgress,
} from '../ui/exportActions.js';
import { openMp3Export } from '../ui/mp3Dialog.js';
import { notebookButtonsHtml, bindNotebookButtons } from '../ui/notebookActions.js';
import { confirmLeaveUnsaved } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';

const STEPS = ['Material', 'Configurar', 'Estudar', 'Resultado'];

const EXAMPLES = {
  [TYPES.WORDS]: 'apple\nbridge\ncurious\nmorning\njourney',
  [TYPES.SENTENCES]:
    'Good morning! How are you today? I would like a cup of coffee, please. Where is the train station? Thank you very much for your help.',
};

export class StudyScreen {
  /**
   * @param {'palavras'|'frases'} tipo
   * @param {object} [parametros]
   * @param {string[]} [parametros.itens] itens prontos para estudar
   * @param {object} [parametros.material] pacote de origem (para manter id e revisão)
   * @param {string} [parametros.texto] texto para preencher a primeira etapa
   * @param {Map<string, string>} [parametros.conhecidas] traduções já existentes (PDFs combinados)
   * @param {object} [parametros.retomada] sessão de um progresso salvo (`js/study/progress.js`)
   */
  constructor(type, params = {}) {
    this.tipo = type;
    this.material = params.material || null;
    const studyPreferences = this.material?.preferenciasEstudo || {};
    this.known = params.known || new Map();
    this.texto = params.texto || '';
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
      idioma: this.material?.idioma || params.idioma || prefs.idiomaOrigem,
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

  get nome() {
    return typeName(this.tipo);
  }

  get singularName() {
    return typeName(this.tipo, { plural: false });
  }

  quizAvailable() {
    return (
      this.tipo === TYPES.WORDS &&
      new Set(
        this.availableItems.map((item) => this.meaningsByItem.get(item)?.trim()).filter(Boolean)
      ).size >= 2
    );
  }

  createQuizOptions(item) {
    const records = this.availableItems
      .map((word) => ({ palavra: word, significado: this.meaningsByItem.get(word)?.trim() }))
      .filter((registration) => registration.significado);
    const correctMeaning = this.meaningsByItem.get(item)?.trim();
    if (!correctMeaning) return [];

    const correct =
      this.quizDirection === 'palavra-significado'
        ? [{ value: correctMeaning, label: correctMeaning, correta: true }]
        : [{ value: item, label: item, correta: true }];
    const distractors =
      this.quizDirection === 'palavra-significado'
        ? [
            ...new Set(
              records
                .map((registration) => registration.significado)
                .filter((meaning) => meaning !== correctMeaning)
            ),
          ].map((meaning) => ({ value: meaning, label: meaning, correta: false }))
        : records
            .filter((registration) => registration.significado !== correctMeaning)
            .map((registration) => ({
              value: registration.palavra,
              label: registration.palavra,
              correta: false,
            }));

    return shuffle([...correct, ...distractors]).slice(0, 4);
  }

  extract(text) {
    const options = { idioma: this.config.idioma };
    return this.tipo === TYPES.SENTENCES
      ? extractSentences(text, options)
      : extractWords(text, { ...options, ignorarComuns: false });
  }

  build(root) {
    this.root = root;
    window.addEventListener('beforeunload', this.beforeLeave);
    this.draw();
  }

  unmount() {
    window.removeEventListener('beforeunload', this.beforeLeave);
    this.listeningControl?.abort();
    this.sessao?.end();
    speaker.cancel();
    this.events.clear();
    this.voiceSelect?.destroy();
  }

  /** Chamada pelo roteador antes de sair por um link ou pelo botão "voltar". */
  canLeave() {
    return this.pendingChanges ? confirmLeaveUnsaved() : true;
  }

  /**
   * O aviso de alterações nasce visível no estudo e no resultado (a sessão começa marcando
   * alterações) e depois segue esta marcação.
   */
  setPendingChanges(pending) {
    this.pendingChanges = Boolean(pending);
    this.root?.querySelectorAll('#avisoAlteracoesEstudo').forEach((notice) => {
      notice.hidden = !this.pendingChanges;
    });
  }

  draw() {
    this.events.clear();
    this.voiceSelect?.destroy();
    this.voiceSelect = null;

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
        <section class="tela">
          <div class="cartao">
            ${screenHeader({
              icon: this.tipo === TYPES.SENTENCES ? '💬' : '📖',
              titulo: `Estudar ${this.nome}`,
              subtitle,
            })}
            ${steps(STEPS, this.etapa)}
          </div>
          ${content}
        </section>
      `
    );
    [this.bindText, this.bindSettings, this.bindStudy, this.bindResult][this.etapa].call(this);
  }

  goTo(step) {
    this.etapa = step;
    this.draw();
  }

  // ---------------------------------------------------------------- Etapa 1: texto

  textHtml() {
    return html`
      <div class="cartao">
        <div class="campo">
          <label class="campo__rotulo" for="textoEntrada">
            ${this.tipo === TYPES.WORDS ? 'Cole suas palavras soltas' : 'Cole um texto com frases'}
          </label>
          <textarea
            id="textoEntrada"
            class="input input--area"
            rows="10"
            placeholder="${
              this.tipo === TYPES.SENTENCES
                ? 'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.'
                : 'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.'
            }"
          >
${this.texto}</textarea
          >
          <p class="campo__ajuda" id="contagemItens" aria-live="polite"></p>
        </div>
        <div class="acoes acoes--entre">
          <div class="acoes">
            <label class="btn btn--fantasma">
              📎 Abrir arquivo .txt
              <input
                type="file"
                id="arquivoTexto"
                accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
                hidden
              />
            </label>
            <button type="button" class="btn btn--fantasma" id="btnExemplo">✨ Usar exemplo</button>
          </div>
          <button type="button" class="btn btn--primario btn--grande" id="btnContinuar" disabled>
            Continuar →
          </button>
        </div>
        <p class="texto-suave texto-pequeno">
          Tem um PDF exportado pelo app? Use <a href="#/${ROUTES.REVISAR}">Revisar arquivo</a> para
          retomar o estudo.
        </p>
      </div>
    `;
  }

  bindText() {
    const area = $('#textoEntrada', this.root);
    const count = $('#contagemItens', this.root);
    const resume = $('#btnContinuar', this.root);

    const update = () => {
      this.texto = area.value;
      const total = this.extract(this.texto).length;
      resume.disabled = total === 0;
      count.textContent = this.texto.trim()
        ? total
          ? `${total} ${total === 1 ? this.singularName : this.nome} encontrada(s), sem repetições.`
          : `Nenhuma ${this.singularName} encontrada.`
        : '';
    };
    let wait;
    area.addEventListener('input', () => {
      clearTimeout(wait);
      wait = setTimeout(update, 150);
    });
    update();
    area.focus();

    $('#btnExemplo', this.root).addEventListener('click', () => {
      area.value = EXAMPLES[this.tipo];
      this.config.idioma = 'en-US';
      update();
    });

    $('#arquivoTexto', this.root).addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const content = await readFileText(file);
      try {
        area.value = /\.(?:srt|vtt)$/i.test(file.name) ? extractSubtitleText(content) : content;
      } catch (error) {
        toast.erro(error.message);
        return;
      }
      update();
    });

    resume.addEventListener('click', () => {
      this.availableItems = this.extract(this.texto);
      if (!this.availableItems.length) return;
      this.config.amount = 0;
      this.goTo(1);
    });
  }

  // ---------------------------------------------------------- Etapa 2: configuração

  settingsHtml() {
    const total = this.availableItems.length;
    const fallback = Math.min(total, LIMITS[this.tipo]);
    if (!this.config.amount || this.config.amount > total) this.config.amount = fallback;
    const c = this.config;

    return html`
      ${this.material ? this.materialOriginHtml() : ''}
      <div class="cartao">
        <div class="grade-2 grade-2--compacta">
          ${languageSelect({ id: 'cfgIdioma', value: c.idioma })}
          <div class="campo">
            <label class="campo__rotulo" for="cfgQuantidade"
              >Quantidade: <strong id="cfgQuantidadeValor">${c.amount}</strong> de
              ${total}</label
            >
            <input
              type="range"
              id="cfgQuantidade"
              class="faixa"
              min="1"
              max="${total}"
              step="1"
              value="${c.amount}"
              ${total === 1 ? html`disabled` : ''}
            />
          </div>
        </div>
        <div class="resumo-sessao" id="resumoSessao"></div>
        ${
          this.tipo === TYPES.SENTENCES
            ? html`<div class="campo">
              ${toggle({
                id: 'cfgEscutaAtiva',
                label: 'Escuta ativa',
                help: 'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.',
                marked: this.activeListening,
              })}
              ${
                this.activeListening
                  ? toggle({
                      id: 'cfgShadowing',
                      label: 'Modo shadowing',
                      help: 'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.',
                      marked: this.shadowingListening,
                    })
                  : ''
              }
              ${toggle({
                id: 'cfgDitado',
                label: 'Modo ditado',
                help: 'Ouça a frase, digite o que entendeu e compare com o original.',
                marked: this.dictationMode,
              })}
            </div>`
            : ''
        }
        ${
          this.tipo === TYPES.WORDS
            ? html`<div class="campo">
              ${toggle({
                id: 'cfgQuiz',
                label: 'Quiz de reconhecimento',
                help: this.quizAvailable()
                  ? 'Use os significados do arquivo; serão exibidas até quatro opções.'
                  : 'Para usar o quiz, adicione significados a pelo menos duas palavras.',
                marked: this.quizMode,
              })}
              ${
                this.quizMode
                  ? segmented({
                      nome: 'cfgDirecaoQuiz',
                      label: 'Direção do quiz',
                      value: this.quizDirection,
                      options: [
                        { value: 'palavra-significado', label: 'Palavra → significado' },
                        { value: 'significado-palavra', label: 'Significado → palavra' },
                      ],
                    })
                  : ''
              }
            </div>`
            : ''
        }
        <details class="mais-opcoes">
          <summary class="mais-opcoes__titulo">
            ⚙️ Mais opções
            <span class="texto-suave texto-pequeno">voz, repetição, velocidade, pausa e ordem</span>
          </summary>
          <div class="grade-2">
        <div>
          <h3 class="secao__titulo">🔊 Áudio</h3>
          ${voiceSelect({ id: 'cfgVoz' })}
          ${toggle({
            id: 'cfgAudio',
            label: `Falar cada ${this.singularName} automaticamente`,
            help: 'Você também pode ouvir a qualquer momento pelo botão 🔊.',
            marked: c.audioAutomatico,
          })}
          ${segmented({
            nome: 'cfgRepeticoes',
            label: 'Repetir a pronúncia',
            value: c.repeticoes,
            options: [
              { value: 1, label: '1×' },
              { value: 2, label: '2×' },
              { value: 3, label: '3×' },
            ],
          })}
          ${segmented({
            nome: 'cfgPausaRepeticao',
            label: 'Pausa entre repetições',
            value: c.repetitionPauseMs,
            options: [
              { value: 0, label: '0 s' },
              { value: 450, label: '0,45 s' },
              { value: 1000, label: '1 s' },
              { value: 2000, label: '2 s' },
            ],
          })}
          ${speedControl({ id: 'cfgVelocidade', value: c.velocidade })}
        </div>

        <div>
          <h3 class="secao__titulo">⏱️ Sessão</h3>
          <div class="campo">
            <label class="campo__rotulo" for="cfgTempo">Pausa entre ${this.nome} (segundos)</label>
            <div class="campo__linha">
              <input
                type="number"
                id="cfgTempo"
                class="input input--curto"
                min="${MIN_PAUSE}"
                max="${MAX_PAUSE}"
                step="0.5"
                value="${c.tempo}"
                inputmode="decimal"
              />
              <div class="chips">
                ${[1, 2, 3, 5].map(
                  (s) => html`<button type="button" class="chip" data-tempo="${s}">${s}s</button>`
                )}
              </div>
            </div>
            <p class="campo__ajuda">
              Com o áudio ligado, a pausa começa depois que a pronúncia termina.
            </p>
          </div>
          ${toggle({
            id: 'cfgEmbaralhar',
            label: 'Ordem aleatória',
            help: 'Embaralhar ajuda a memorizar sem depender da sequência.',
            marked: c.embaralhar,
          })}
        </div>
          </div>
        </details>
      </div>

      <div class="cartao acoes acoes--entre">
        <button type="button" class="btn btn--fantasma" id="btnVoltarTexto">
          ← ${this.material ? 'Voltar' : 'Editar texto'}
        </button>
        ${
          this.resumeState
            ? html`<button type="button" class="btn btn--primario btn--grande" id="btnRetomar">
                ▶ Continuar de onde parou (${this.resumeState.indiceAtual + 1} de
                ${this.resumeState.itens.length})
              </button>`
            : ''
        }
        <button type="button" class="btn btn--sucesso btn--grande" id="btnIniciar">
          ▶ Iniciar estudo
        </button>
      </div>
    `;
  }

  materialOriginHtml() {
    const status = reviewStatus(this.material.revisao);
    return html`
      <div class="cartao cartao--info">
        <p>
          <strong>📄 ${this.material.titulo}</strong> — ${this.availableItems.length} ${this.nome}
        </p>
        ${this.material.revisao ? html`<p>${reviewBadge(status)}</p>` : ''}
      </div>
    `;
  }

  bindSettings() {
    const r = this.root;
    const c = this.config;
    const total = this.availableItems.length;

    const summary = () => {
      const secondsPerItem =
        c.tempo +
        (c.audioAutomatico
          ? ((this.tipo === TYPES.SENTENCES ? 2.5 : 1) * c.repeticoes) / c.velocidade +
            (c.repetitionPauseMs * Math.max(0, c.repeticoes - 1)) / 1000
          : 0);
      $('#resumoSessao', r).textContent =
        `≈ ${formatDuration(c.amount * secondsPerItem)} para ${c.amount} ${this.nome}`;
    };

    $('#cfgIdioma', r).addEventListener('change', (e) => {
      c.idioma = e.target.value;
      settings.set('idiomaOrigem', c.idioma);
      this.voiceSelect.update();
    });
    this.voiceSelect = bindVoiceSelect(
      r,
      'cfgVoz',
      () => c.idioma,
      () => c.velocidade
    );

    $('#cfgAudio', r).addEventListener('change', (e) => {
      c.audioAutomatico = e.target.checked;
      settings.set('audioAutomatico', c.audioAutomatico);
      summary();
    });
    if (this.tipo === TYPES.SENTENCES) {
      $('#cfgEscutaAtiva', r).addEventListener('change', (e) => {
        this.activeListening = e.target.checked;
        if (this.activeListening) this.dictationMode = false;
        else this.shadowingListening = false;
        this.draw();
      });
      $('#cfgDitado', r).addEventListener('change', (e) => {
        this.dictationMode = e.target.checked;
        if (this.dictationMode) {
          this.activeListening = false;
          this.shadowingListening = false;
        }
        this.draw();
      });
    }
    if (this.tipo === TYPES.WORDS) {
      $('#cfgQuiz', r).disabled = !this.quizAvailable();
      $('#cfgQuiz', r).addEventListener('change', (e) => {
        this.quizMode = e.target.checked;
        this.draw();
      });
      r.querySelectorAll('input[name="cfgDirecaoQuiz"]').forEach((input) =>
        input.addEventListener('change', () => {
          this.quizDirection = segmentedValue(r, 'cfgDirecaoQuiz');
        })
      );
    }
    if (this.tipo === TYPES.SENTENCES) {
      $('#cfgShadowing', r)?.addEventListener('change', (e) => {
        this.shadowingListening = e.target.checked;
      });
    }
    r.querySelectorAll('input[name="cfgRepeticoes"]').forEach((input) =>
      input.addEventListener('change', () => {
        c.repeticoes = Number(segmentedValue(r, 'cfgRepeticoes'));
        settings.set('repeticoes', c.repeticoes);
        summary();
      })
    );
    r.querySelectorAll('input[name="cfgPausaRepeticao"]').forEach((input) =>
      input.addEventListener('change', () => {
        c.repetitionPauseMs = Number(segmentedValue(r, 'cfgPausaRepeticao')) || 0;
        summary();
      })
    );
    bindSpeed(r, 'cfgVelocidade', (v) => {
      c.velocidade = v;
      settings.set('velocidadeFala', v);
      summary();
    });

    const pause = $('#cfgTempo', r);
    const setPause = (value) => {
      const v = clamp(Number(value), MIN_PAUSE, MAX_PAUSE);
      if (!Number.isFinite(v)) return;
      c.tempo = v;
      pause.value = String(v);
      settings.setPause(this.tipo, v);
      summary();
    };
    pause.addEventListener('change', () => setPause(pause.value || this.config.tempo));
    r.querySelectorAll('[data-tempo]').forEach((chip) =>
      chip.addEventListener('click', () => setPause(chip.dataset.tempo))
    );

    const amount = $('#cfgQuantidade', r);
    amount.addEventListener('input', () => {
      c.amount = clamp(Number(amount.value), 1, total);
      $('#cfgQuantidadeValor', r).textContent = String(c.amount);
      summary();
    });

    $('#cfgEmbaralhar', r).addEventListener('change', (e) => {
      c.embaralhar = e.target.checked;
      settings.set('embaralhar', c.embaralhar);
    });

    $('#btnVoltarTexto', r).addEventListener('click', () => {
      if (this.material) navigate(ROUTES.REVISAR);
      else this.goTo(0);
    });
    $('#btnIniciar', r).addEventListener('click', () => {
      speaker.unlock();
      this.startSession();
    });
    $('#btnRetomar', r)?.addEventListener('click', () => {
      speaker.unlock();
      const resumeState = this.resumeState;
      this.resumeState = null;
      this.startSession(resumeState.itens, resumeState);
    });
    summary();
  }

  // ------------------------------------------------------------- Etapa 3: estudo

  /**
   * @param {string[]} [itens] lista pronta (estudar de novo ou continuar)
   * @param {object} [retomada] estado salvo: continua do item em que parou
   */
  startSession(items, resumeState) {
    const c = this.config;
    this.setPendingChanges(true);
    this.marcacoesEscuta.clear();
    resumeState?.marcacoesEscuta?.forEach(({ indice: index, marcacao: mark }) =>
      this.marcacoesEscuta.set(index, mark)
    );
    let list = items;
    if (!list) {
      list = c.embaralhar
        ? sample(this.availableItems, c.amount)
        : this.availableItems.slice(0, c.amount);
      if (c.embaralhar) list = shuffle(list);
    }
    if (this.quizMode) {
      list = list.filter((item) => this.meaningsByItem.get(item)?.trim());
      if (!list.length) {
        toast.aviso('Nenhuma palavra selecionada tem significado para o quiz.');
        return;
      }
    }
    this.dictationSolved = false;
    this.quizSolved = false;

    this.sessao = new StudySession({
      itens: list,
      intervalMs: c.tempo * 1000,
      speak: (item, signal) =>
        !this.activeListening && c.audioAutomatico
          ? this.pronounce(item, signal)
          : Promise.resolve(),
      onShow: (item, index, total) => this.showItem(item, index, total),
      onStateChange: (state) => this.updateState(state),
      waitForManualAdvance: this.activeListening || this.dictationMode || this.quizMode,
      onFinish: () => {
        this.updateReview();
        this.goTo(3);
      },
    });
    if (resumeState) {
      resumeState.vistos?.forEach((index) => this.sessao.vistos.add(index));
      this.sessao.segundosAtivos = resumeState.segundosAtivos || 0;
    }
    this.goTo(2);
    this.sessao.iniciar(resumeState?.indiceAtual ?? 0);
  }

  async pronounce(item, signal) {
    const c = this.config;
    for (let i = 0; i < c.repeticoes; i++) {
      if (signal?.aborted) return false;
      const spoke = await speaker.speak(item, {
        idioma: c.idioma,
        velocidade: c.velocidade,
        signal,
      });
      if (!spoke) {
        if (!signal?.aborted && !this.voiceNoticeShown) {
          this.voiceNoticeShown = true;
          toast.aviso('Não há uma voz compatível com este idioma neste dispositivo.');
        }
        return false;
      }
      if (i < c.repeticoes - 1 && !(await wait(c.repetitionPauseMs, signal))) return false;
    }
    return true;
  }

  async listenActiveSentence() {
    if (!this.activeListening || !this.sessao) return;
    const button = $('#btnOuvir', this.root);
    button.disabled = true;
    this.listeningControl?.abort();
    const control = new AbortController();
    this.listeningControl = control;
    try {
      speaker.unlock();
      const heard = await this.pronounce(this.sessao.currentItem, control.signal);
      if (!button.isConnected || control.signal.aborted) return;
      this.listeningReadyToReveal = true;
      $('#btnRevelar', this.root).disabled = false;
      $('#escutaAtivaStatus', this.root).textContent = heard
        ? this.shadowingListening
          ? 'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.'
          : 'Áudio concluído. Revele a frase quando quiser.'
        : 'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.';
    } catch (error) {
      if (!control.signal.aborted) {
        toast.erro(`Não foi possível reproduzir a frase: ${error.message}`);
      }
    } finally {
      if (button.isConnected) {
        button.disabled = false;
        if (this.listeningReadyToReveal) {
          button.textContent = `🔁 Ouvir novamente ${LANGUAGES[this.config.idioma]?.flag || ''}`;
        }
      }
      if (this.listeningControl === control) this.listeningControl = null;
    }
  }

  markListening(mark) {
    if (!this.activeListening || !this.listeningRevealed || !this.sessao) return;
    this.marcacoesEscuta.set(this.sessao.indice, listeningMarkValue(mark));
    this.setPendingChanges(true);
    this.sessao.proximo();
  }

  listeningMarkedItems(mark) {
    if (!this.sessao) return [];
    return markedItems(this.sessao.itens, this.marcacoesEscuta, mark);
  }

  studyHtml() {
    const s = this.sessao;
    return html`
      <div class="cartao estudo">
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesEstudo"
          role="status"
        >
          O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair
          para guardá-lo no arquivo.
        </p>
        <div class="estudo__topo">
          <span id="estudoContador" class="estudo__contador"
            >${this.singularName} 1 de ${s.total}</span
          >
          <span id="estudoEstado" class="selo selo--neutro">Preparando…</span>
        </div>
        <div
          class="barra"
          role="progressbar"
          aria-label="Progresso do estudo"
          aria-valuemin="0"
          aria-valuemax="${s.total}"
          id="estudoBarra"
        >
          <div class="barra__preenchimento" id="estudoBarraValor"></div>
        </div>

        <div class="flashcard ${this.tipo === TYPES.SENTENCES ? 'flashcard--frase' : ''}">
          <p class="flashcard__texto" id="flashcardTexto" aria-live="polite"></p>
          ${
            this.tipo === TYPES.WORDS && this.contextsByItem.size
              ? html`<p class="flashcard__contexto" id="flashcardContexto" hidden></p>`
              : ''
          }
          <button type="button" class="btn btn--claro" id="btnOuvir" title="Ouvir (Enter)">
            🔊 Ouvir ${LANGUAGES[this.config.idioma]?.flag || ''}
          </button>
          ${
            this.activeListening
              ? html`
                <button type="button" class="btn btn--claro" id="btnRevelar" disabled>
                  Revelar frase
                </button>
                <div class="escuta-ativa__marcacoes" id="escutaAtivaMarcacoes" hidden>
                  <p id="escutaAtivaStatus" aria-live="polite"></p>
                  <div class="acoes acoes--centro">
                    <button type="button" class="btn btn--sucesso" data-escuta="entendi">
                      Entendi
                    </button>
                    <button type="button" class="btn btn--secundario" data-escuta="revisar">
                      Preciso revisar
                    </button>
                    <button type="button" class="btn btn--fantasma" data-escuta="pular">
                      Continuar sem classificar
                    </button>
                  </div>
                </div>
              `
              : ''
          }
          ${
            this.dictationMode
              ? html`
                <div class="ditado-pratica" id="ditadoPratica">
                  <p>Ouça a frase e digite o que entendeu.</p>
                  <label class="campo__rotulo" for="ditadoResposta">Sua resposta</label>
                  <textarea id="ditadoResposta" class="input input--area" rows="3"></textarea>
                  <div class="acoes acoes--centro">
                    <button type="button" class="btn btn--secundario" id="btnVerificarDitado">
                      Comparar
                    </button>
                    <button type="button" class="btn btn--fantasma" id="btnRevelarDitado">
                      Revelar resposta
                    </button>
                  </div>
                  <div id="ditadoFeedback" aria-live="polite"></div>
                </div>
              `
              : ''
          }
          ${
            this.quizMode
              ? html`
                <div class="quiz-pratica" id="quizPratica">
                  <p id="quizPergunta"></p>
                  <div
                    class="quiz-pratica__opcoes"
                    id="quizOpcoes"
                    role="group"
                    aria-label="Opções de resposta"
                  ></div>
                  <p id="quizFeedback" aria-live="polite"></p>
                </div>
              `
              : ''
          }
        </div>

        <div class="controles" role="group" aria-label="Controles do estudo">
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnAnterior"
            title="Anterior (←)"
            aria-label="Anterior"
          >
            ⏮
          </button>
          <button
            type="button"
            class="btn btn--primario btn--redondo btn--grande"
            id="btnPausar"
            title="Pausar (Espaço)"
            aria-label="Pausar"
          >
            ⏸
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnProximo"
            title="Próximo (→)"
            aria-label="Próximo"
          >
            ⏭
          </button>
          <button
            type="button"
            class="btn btn--perigo-suave btn--redondo"
            id="btnEncerrar"
            title="Encerrar (Esc)"
            aria-label="Encerrar"
          >
            ⏹
          </button>
        </div>

        <div class="estudo__ajustes">
          ${speedControl({ id: 'estVelocidade', value: this.config.velocidade })}
          ${
            this.activeListening
              ? ''
              : toggle({
                  id: 'estAudio',
                  label: 'Áudio automático',
                  marked: this.config.audioAutomatico,
                })
          }
        </div>
        <p class="atalhos" aria-hidden="true">
          <kbd>Espaço</kbd> pausar · <kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Enter</kbd> ouvir ·
          <kbd>Esc</kbd> encerrar
        </p>
      </div>
    `;
  }

  bindStudy() {
    const r = this.root;
    const s = this.sessao;
    $('#btnAnterior', r).addEventListener('click', () => s.anterior());
    $('#btnProximo', r).addEventListener('click', () => this.advanceStudy());
    $('#btnPausar', r).addEventListener('click', () => {
      if (s.state === SESSION_STATES.RUNNING) this.listeningControl?.abort();
      s.alternar();
    });
    $('#btnEncerrar', r).addEventListener('click', () => this.endSession());
    $('#btnOuvir', r).addEventListener('click', () => {
      if (this.activeListening) this.listenActiveSentence();
      else {
        speaker.unlock();
        this.pronounce(s.currentItem);
      }
    });
    if (this.activeListening) {
      $('#btnRevelar', r).addEventListener('click', () => {
        if (!this.listeningReadyToReveal) return;
        this.listeningRevealed = true;
        this.cardInstruction = null;
        $('#flashcardTexto', r).textContent = s.currentItem;
        $('#escutaAtivaMarcacoes', r).hidden = false;
        $('#escutaAtivaMarcacoes [data-escuta="entendi"]', r).focus();
        $('#btnRevelar', r).setAttribute('aria-expanded', 'true');
        $('#escutaAtivaStatus', r).textContent = 'Marque sua compreensão para continuar.';
        $('#btnRevelar', r).disabled = true;
      });
      $('#escutaAtivaMarcacoes', r).addEventListener('click', (e) => {
        const button = e.target.closest('[data-escuta]');
        if (button) this.markListening(button.dataset.escuta);
      });
    }
    if (this.dictationMode) {
      $('#btnVerificarDitado', r).addEventListener('click', () => this.checkDictation());
      $('#btnRevelarDitado', r).addEventListener('click', () => this.revealDictation());
    }
    if (this.quizMode) {
      $('#quizOpcoes', r).addEventListener('click', (e) => {
        const button = e.target.closest('[data-quiz-opcao]');
        if (button) this.answerQuiz(Number(button.dataset.quizOpcao));
      });
    }
    bindSpeed(r, 'estVelocidade', (v) => {
      this.config.velocidade = v;
      settings.set('velocidadeFala', v);
    });
    if (!this.activeListening) {
      $('#estAudio', r).addEventListener('change', (e) => {
        this.config.audioAutomatico = e.target.checked;
        settings.set('audioAutomatico', e.target.checked);
        if (!e.target.checked) speaker.cancel();
      });
    }

    this.events.on(document, 'keydown', (e) => {
      if (e.target.closest?.('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey)
        return;
      const actions = {
        ' ': () => s.alternar(),
        ArrowRight: () => this.advanceStudy(),
        ArrowLeft: () => s.anterior(),
        Enter: () =>
          this.activeListening ? this.listenActiveSentence() : this.pronounce(s.currentItem),
        Escape: () => this.endSession(),
      };
      const action = actions[e.key];
      if (action && !(e.key === 'Enter' && e.target.closest?.('button'))) {
        e.preventDefault();
        action();
      }
    });

    this.events.on(document, 'idioma-interface-alterado', (e) =>
      this.showCardInstruction(this.cardInstruction, e.detail.idioma)
    );

    if (s.vistos.size) this.showItem(s.currentItem, s.indice, s.total);
    this.updateState(s.state);
  }

  showItem(item, index, total) {
    this.listeningControl?.abort();
    const text = $('#flashcardTexto', this.root);
    if (!text) return;
    text.hidden = this.quizMode;
    this.showCardInstruction(this.dictationMode ? 'Ouça a frase e digite o que entendeu.' : null);
    if (!this.cardInstruction) {
      text.textContent =
        this.tipo === TYPES.WORDS ? item.toLocaleUpperCase(this.config.idioma) : item;
    }
    text.dataset.size =
      item.length > 120 ? 'pp' : item.length > 60 ? 'p' : item.length > 14 ? 'm' : 'g';
    text.classList.remove('flashcard__texto--entrada');
    void text.offsetWidth; // reinicia a animação
    text.classList.add('flashcard__texto--entrada');
    const context = $('#flashcardContexto', this.root);
    if (context) {
      context.textContent = this.contextsByItem.get(item) || '';
      context.hidden = !context.textContent;
    }

    $('#estudoContador', this.root).textContent =
      `${this.singularName.replace(/^./, (l) => l.toUpperCase())} ${index + 1} de ${total}`;
    const seen = this.sessao.vistos.size;
    $('#estudoBarraValor', this.root).style.width = `${(seen / total) * 100}%`;
    $('#estudoBarra', this.root).setAttribute('aria-valuenow', String(seen));
    $('#btnAnterior', this.root).disabled = index === 0;
    if (this.activeListening) {
      this.listeningReadyToReveal = false;
      this.listeningRevealed = false;
      $('#btnOuvir', this.root).textContent =
        `🔊 Ouvir ${LANGUAGES[this.config.idioma]?.flag || ''}`;
      this.showCardInstruction('Ouça a frase e tente compreendê-la.');
      $('#btnRevelar', this.root).disabled = true;
      $('#btnRevelar', this.root).setAttribute('aria-expanded', 'false');
      $('#escutaAtivaMarcacoes', this.root).hidden = true;
      $('#escutaAtivaStatus', this.root).textContent = '';
      $('#btnProximo', this.root).disabled = !this.marcacoesEscuta.has(index);
    }
    if (this.dictationMode) {
      this.dictationSolved = false;
      $('#ditadoResposta', this.root).value = '';
      $('#ditadoFeedback', this.root).replaceChildren();
      $('#btnProximo', this.root).disabled = true;
    }
    if (this.quizMode) {
      this.quizSolved = false;
      this.quizOptions = this.createQuizOptions(item);
      $('#quizPergunta', this.root).textContent = this.quizQuestion(item);
      this.renderQuizOptions();
      $('#quizFeedback', this.root).textContent = '';
      $('#btnProximo', this.root).disabled = true;
    }
  }

  /** Instrução do app dentro do cartão, que o tradutor automático não alcança. */
  showCardInstruction(instruction, language) {
    this.cardInstruction = instruction;
    const card = $('#flashcardTexto', this.root);
    if (card && instruction) card.textContent = translate(instruction, language);
  }

  quizQuestion(item) {
    if (this.quizDirection === 'palavra-significado') {
      return `Qual é o significado de ${item.toLocaleUpperCase(this.config.idioma)}?`;
    }
    return `Qual palavra corresponde a “${this.meaningsByItem.get(item)}”?`;
  }

  renderQuizOptions() {
    const options = $('#quizOpcoes', this.root);
    if (!options) return;
    render(
      options,
      html`${this.quizOptions.map(
        (option, index) => html`
          <button type="button" class="btn btn--secundario" data-quiz-opcao="${index}" data-i18n-ignore>
            ${option.label}
          </button>
        `
      )}`
    );
  }

  answerQuiz(index) {
    if (this.quizSolved) return;
    const selected = this.quizOptions[index];
    if (!selected) return;
    this.quizSolved = true;
    this.setPendingChanges(true);
    const buttons = $('#quizOpcoes', this.root).querySelectorAll('[data-quiz-opcao]');
    buttons.forEach((button, i) => {
      button.disabled = true;
      if (this.quizOptions[i].correta) button.classList.add('quiz-pratica__correta');
      else if (i === index) button.classList.add('quiz-pratica__incorreta');
    });
    $('#quizFeedback', this.root).textContent = selected.correta
      ? 'Correto!'
      : `Resposta correta: ${this.quizOptions.find((option) => option.correta).label}`;
    $('#btnProximo', this.root).disabled = false;
  }

  checkDictation() {
    if (this.dictationSolved) return;
    const answer = $('#ditadoResposta', this.root).value.trim();
    if (!answer) {
      toast.aviso('Digite o que você ouviu antes de comparar.');
      return;
    }
    this.dictationSolved = true;
    this.setPendingChanges(true);
    this.showDictationComparison(answer);
    $('#btnProximo', this.root).disabled = false;
  }

  revealDictation() {
    if (this.dictationSolved) return;
    this.dictationSolved = true;
    this.setPendingChanges(true);
    this.showDictationComparison($('#ditadoResposta', this.root).value.trim(), true);
    $('#btnProximo', this.root).disabled = false;
  }

  showDictationComparison(answer, revealed = false) {
    const expected = this.sessao.currentItem;
    const normalize = (word) =>
      word
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLocaleLowerCase(this.config.idioma)
        .replace(/[^\p{L}\p{N}'’-]/gu, '');
    const expectedWords = expected.split(/\s+/u);
    const typedWords = answer ? answer.split(/\s+/u) : [];
    const expectedStates = expectedWords.map((word, index) => {
      if (!typedWords[index]) return 'ausente';
      return normalize(word) === normalize(typedWords[index]) ? 'correta' : 'incorreta';
    });
    const typedStates = typedWords.map((word, index) =>
      expectedStates[index] === 'correta' ? 'correta' : 'incorreta'
    );
    const correct = expectedStates.filter((state) => state === 'correta').length;
    const missing = expectedStates.filter((state) => state === 'ausente').length;
    const incorrect = typedStates.filter((state) => state === 'incorreta').length;
    const result = $('#ditadoFeedback', this.root);
    result.replaceChildren();

    const addLine = (label, words, states) => {
      const line = document.createElement('p');
      line.className = 'ditado-pratica__linha';
      const title = document.createElement('strong');
      title.textContent = `${label}: `;
      line.append(title);
      if (!words.length) {
        line.append(document.createTextNode('—'));
      } else {
        words.forEach((word, index) => {
          if (index) line.append(document.createTextNode(' '));
          const passage = document.createElement('span');
          passage.className = `ditado-pratica__palavra ditado-pratica__palavra--${states[index]}`;
          passage.dataset.i18nIgnore = '';
          passage.textContent = word;
          line.append(passage);
        });
      }
      result.append(line);
    };

    addLine('Original', expectedWords, expectedStates);
    addLine('Sua resposta', typedWords, typedStates);
    const summary = document.createElement('p');
    summary.textContent = revealed
      ? 'Resposta revelada.'
      : `Corretas: ${correct} · Ausentes: ${missing} · Incorretas: ${incorrect}`;
    result.append(summary);
  }

  advanceStudy() {
    if (this.activeListening && !this.marcacoesEscuta.has(this.sessao.indice)) return;
    if (this.dictationMode && !this.dictationSolved) return;
    if (this.quizMode && !this.quizSolved) return;
    this.sessao.proximo();
  }

  updateState(state) {
    const badge = $('#estudoEstado', this.root);
    const pause = $('#btnPausar', this.root);
    if (!badge || !pause) return;
    const running = state === SESSION_STATES.RUNNING;
    badge.textContent = running
      ? 'Estudando'
      : state === SESSION_STATES.PAUSED
        ? 'Pausado'
        : 'Pronto';
    badge.className = `selo ${running ? 'selo--sucesso' : 'selo--aviso'}`;
    pause.textContent = running ? '⏸' : '▶';
    pause.title = running ? 'Pausar (Espaço)' : 'Continuar (Espaço)';
    pause.setAttribute('aria-label', running ? 'Pausar' : 'Continuar');
  }

  endSession() {
    const s = this.sessao;
    if (!s) return;
    this.listeningControl?.abort();
    s.end();
    speaker.cancel();
    this.updateReview();
    this.goTo(3);
  }

  updateReview() {
    const s = this.sessao;
    if (!s) return;
    // Revisar um material conta como uma revisão concluída: agenda a próxima (uma vez por abertura).
    if (this.material && s.state === SESSION_STATES.FINISHED && !this.advancedReview) {
      this.advancedReview = true;
      this.material = { ...this.material, revisao: nextReview(this.material.revisao) };
    }
  }

  // ---------------------------------------------------------- Etapa 4: resultado

  resultHtml() {
    const s = this.sessao;
    const full = s.state === SESSION_STATES.FINISHED;
    const seen = s.seenItems;
    const understood = this.listeningMarkedItems(LISTENING_MARKS.UNDERSTOOD);
    const review = this.listeningMarkedItems(LISTENING_MARKS.REVISAR);
    const suggestedStep = this.material?.revisao?.etapa ?? 0;
    const defaultTitle =
      this.titulo || `${typeName(this.tipo, { uppercase: true })} de ${formatDateBR(new Date())}`;

    return html`
      <div class="cartao resultado">
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesEstudo"
          role="status"
        >
          O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair
          para guardá-lo no arquivo.
        </p>
        <div class="resultado__emoji" aria-hidden="true">${full ? '🎉' : '👏'}</div>
        <h3 class="resultado__titulo">${full ? 'Estudo concluído!' : 'Sessão encerrada'}</h3>
        <div class="estatisticas">
          <div class="estatistica">
            <span class="estatistica__valor">${seen.length}</span
            ><span class="estatistica__rotulo">${this.nome} estudadas</span>
          </div>
          ${
            this.activeListening
              ? html`<p class="texto-centro">
                Entendi: <strong>${understood.length}</strong> · Para revisar:
                <strong>${review.length}</strong>
              </p>`
              : ''
          }
          <div class="estatistica">
            <span class="estatistica__valor">${formatDuration(s.segundosAtivos)}</span
            ><span class="estatistica__rotulo">de estudo</span>
          </div>
          <div class="estatistica">
            <span class="estatistica__valor">${LANGUAGES[this.config.idioma]?.flag || '🌐'}</span
            ><span class="estatistica__rotulo">${LANGUAGES[this.config.idioma]?.nome || ''}</span>
          </div>
        </div>
        ${
          this.material?.revisao && full
            ? html`<p class="texto-centro">
              Baixe um novo PDF para guardar a próxima revisão:
              <strong>${formatDateBR(this.material.revisao.revisarEm)}</strong>
            </p>`
            : ''
        }
      </div>

      <div class="cartao">
        <h3 class="secao__titulo">📄 Exportar para estudar depois</h3>
        <p class="texto-suave">
          Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
          materiais entre visitas.
        </p>
        <div class="grade-2 grade-2--compacta">
          <div class="campo">
            <label class="campo__rotulo" for="pdfTitulo">Título</label>
            <input id="pdfTitulo" class="input" maxlength="120" value="${defaultTitle}" />
          </div>
          ${reviewSelect({ id: 'pdfRevisao', suggestedStep })}
        </div>
        <div class="campo">
          <span class="campo__rotulo">Incluir no PDF</span>
          <div class="segmentado">
            ${
              this.activeListening
                ? html`
                  <label class="segmentado__opcao"
                    ><input
                      type="radio"
                      name="pdfItens"
                      value="revisar"
                      ${review.length ? html`checked` : html`disabled`}
                    /><span>Para revisar (${review.length})</span></label
                  >
                  <label class="segmentado__opcao"
                    ><input
                      type="radio"
                      name="pdfItens"
                      value="entendi"
                      ${!review.length && understood.length ? html`checked` : ''}
                      ${understood.length ? '' : html`disabled`}
                    /><span>Entendi (${understood.length})</span></label
                  >
                  <label class="segmentado__opcao"
                    ><input type="radio" name="pdfItens" value="vistos" /><span
                      >Estudadas (${seen.length})</span
                    ></label
                  >
                `
                : html`<label class="segmentado__opcao"
                    ><input type="radio" name="pdfItens" value="vistos" checked /><span
                      >Estudadas (${seen.length})</span
                    ></label
                  >`
            }
            <label class="segmentado__opcao"
              ><input
                type="radio"
                name="pdfItens"
                value="todos"
                ${this.activeListening && !review.length && !understood.length ? html`checked` : ''}
              /><span>Todas (${this.availableItems.length})</span></label
            >
          </div>
        </div>
        ${toggle({
          id: 'pdfIncluirFavoritos',
          label: 'Incluir seção “Minhas palavras importantes” no PDF',
          help: 'Marque palavras ou frases importantes na lista de estudo.',
          marked: Boolean(this.material?.incluirFavoritos),
        })}
        ${translationToggle(this.config.idioma)}
        ${exportButtons('btnExportar')}
        ${notebookButtonsHtml()}
        <button type="button" class="btn btn--fantasma" id="btnExportarTsv">
          📋 Exportar TSV para Anki
        </button>
        <p class="campo__ajuda">
          O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
        </p>
      </div>

      <div class="cartao">
        <div class="acoes acoes--centro">
          <button type="button" class="btn btn--sucesso" id="btnDeNovo">🔄 Estudar de novo</button>
          <button
            type="button"
            class="btn btn--secundario"
            id="btnLista"
            aria-expanded="false"
            aria-controls="listaItens"
          >
            📋 Ver ${this.nome}
          </button>
          <button type="button" class="btn btn--secundario" id="btnNovo">✨ Novo estudo</button>
          <a class="btn btn--fantasma" href="#/">🏠 Início</a>
        </div>
        <ol class="lista-itens" id="listaItens" hidden>
          ${seen.map(
            (item, i) => html`
              <li class="lista-itens__item">
                <span class="lista-itens__numero">${i + 1}</span>
                <span class="lista-itens__texto">${item}</span>
                <button
                  type="button"
                  class="btn btn--fantasma btn--icone btn--pequeno"
                  data-favorito="${i}"
                  aria-pressed="${this.favoritesByItem.has(item)}"
                  aria-label="${this.favoritesByItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}"
                  title="${this.favoritesByItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}"
                >
                  ${this.favoritesByItem.has(item) ? '★' : '☆'}
                </button>
                <button
                  type="button"
                  class="btn btn--fantasma btn--icone btn--pequeno"
                  data-ouvir="${i}"
                  aria-label="Ouvir ${item}"
                >
                  🔊
                </button>
                <details class="lista-itens__detalhes">
                  <summary>Significado e nota</summary>
                  <label>
                    <span class="campo__rotulo">Significado</span>
                    <input
                      class="input"
                      data-significado="${i}"
                      value="${this.meaningsByItem.get(item) || ''}"
                    />
                  </label>
                  <label>
                    <span class="campo__rotulo">Nota</span>
                    <input
                      class="input"
                      data-nota="${i}"
                      value="${this.notesByItem.get(item) || ''}"
                    />
                  </label>
                </details>
              </li>
            `
          )}
        </ol>
      </div>
    `;
  }

  bindResult() {
    const r = this.root;
    const seen = this.sessao.seenItems;
    const understood = this.listeningMarkedItems(LISTENING_MARKS.UNDERSTOOD);
    const review = this.listeningMarkedItems(LISTENING_MARKS.REVISAR);

    $('#btnDeNovo', r).addEventListener('click', () => {
      speaker.unlock();
      this.startSession(shuffle(this.sessao.itens));
    });
    $('#btnNovo', r).addEventListener('click', () => {
      this.material = null;
      this.known = new Map();
      this.titulo = '';
      this.contextsByItem.clear();
      this.favoritesByItem.clear();
      this.availableItems = [];
      this.goTo(0);
    });

    const listButton = $('#btnLista', r);
    const list = $('#listaItens', r);
    listButton.addEventListener('click', () => {
      list.hidden = !list.hidden;
      listButton.setAttribute('aria-expanded', String(!list.hidden));
      listButton.textContent = `${list.hidden ? '📋 Ver' : '📋 Ocultar'} ${this.nome}`;
    });
    list.addEventListener('click', (e) => {
      const favorite = e.target.closest('[data-favorito]');
      if (favorite) {
        const item = seen[Number(favorite.dataset.favorito)];
        if (!item) return;
        if (this.favoritesByItem.has(item)) this.favoritesByItem.delete(item);
        else this.favoritesByItem.add(item);
        this.setPendingChanges(true);
        const marked = this.favoritesByItem.has(item);
        favorite.setAttribute('aria-pressed', String(marked));
        favorite.setAttribute(
          'aria-label',
          `${marked ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}`
        );
        favorite.title = marked ? 'Remover dos favoritos' : 'Marcar como favorito';
        favorite.textContent = marked ? '★' : '☆';
        return;
      }
      const button = e.target.closest('[data-ouvir]');
      if (button) this.pronounce(seen[Number(button.dataset.ouvir)]);
    });
    list.addEventListener('input', (e) => {
      const input = e.target;
      if (!input.matches('[data-significado], [data-nota]')) return;
      const index = Number(input.dataset.significado ?? input.dataset.nota);
      const item = seen[index];
      if (!item) return;
      const target = input.hasAttribute('data-significado')
        ? this.meaningsByItem
        : this.notesByItem;
      target.set(item, input.value);
      this.setPendingChanges(true);
    });

    bindTranslationToggle(r);
    // Traduções que já existem (do PDF reaberto ou de um PDF gerado agora): não traduz de novo.
    const known = () => new Map([...this.known, ...knownTranslations(this.material)]);

    // Dados do material conforme as opções do cartão de exportação.
    const exportData = (forcedSelection) => {
      const days = Number($('#pdfRevisao', r).value);
      const step = this.material?.revisao?.etapa ?? 0;
      const selection = forcedSelection || segmentedValue(r, 'pdfItens');
      const items = selectionItems(selection, {
        revisar: review,
        understood,
        vistos: seen,
        todos: this.availableItems,
      });
      const contexts = items.map((item) => this.contextsByItem.get(item) || '');
      const progress = itemsProgress(
        items,
        sessionProgress({
          anterior: this.progressByItem,
          marks: this.marcacoesEscuta,
          lessonItems: this.sessao.itens,
          dias: days,
        })
      );
      return {
        tipo: this.tipo,
        titulo: $('#pdfTitulo', r).value.trim() || defaultTitle(this.tipo),
        idioma: this.config.idioma,
        idiomaInterface: settings.get('idiomaInterface'),
        itens: items,
        ...(contexts.some(Boolean) ? { contextos: contexts } : {}),
        significados: items.map((item) => this.meaningsByItem.get(item) || ''),
        notas: items.map((item) => this.notesByItem.get(item) || ''),
        favoritos: items.map((item) => this.favoritesByItem.has(item)),
        preferenciasEstudo: {
          modo: studyMode({
            quiz: this.quizMode,
            ditado: this.dictationMode,
            activeListening: this.activeListening,
            shadowing: this.shadowingListening,
          }),
          repeticoes: this.config.repeticoes,
          repetitionPauseMs: this.config.repetitionPauseMs,
          pauseBetweenItemsSeconds: this.config.tempo,
          velocidade: this.config.velocidade,
          audioAutomatico: this.config.audioAutomatico,
          ...(this.quizMode ? { quizDirection: this.quizDirection } : {}),
        },
        incluirFavoritos:
          Boolean($('#pdfIncluirFavoritos', r)?.checked) &&
          items.some((item) => this.favoritesByItem.has(item)),
        ...(progress ? { progresso: progress } : {}),
        revisao: days
          ? createReview({
              etapa: step,
              intervaloDias: days,
              historico: this.material?.revisao?.historico,
            })
          : null,
        id: this.material?.id,
      };
    };
    const onGeneratePdf = (result) => {
      if (!result) return;
      this.material = result.pacote;
      this.titulo = result.pacote.titulo;
      this.setPendingChanges(result.pacote.itens.length < this.availableItems.length);
    };

    $('#btnExportarMp3', r).addEventListener('click', () => openMp3Export(exportData()));
    // Caderno (P5a e P5c): o material atual inteiro, com o progresso de cada item, como o
    // "Salvar progresso"; a seleção de itens do cartão vale só para o PDF e o EPUB.
    bindNotebookButtons(r, () => exportData('todos'));
    $('#btnSalvarProgresso', r).addEventListener('click', () => {
      // O progresso leva todos os itens do material e o estado da sessão.
      const s = this.sessao;
      const listeningMarks = savedListeningMarks(this.marcacoesEscuta);
      const saved = saveProgress(exportData('todos'), {
        itens: s.itens,
        indiceAtual: s.indice,
        vistos: [...s.vistos],
        segundosAtivos: Math.round(s.segundosAtivos),
        concluida: s.state === SESSION_STATES.FINISHED,
        ...(this.activeListening && listeningMarks.length
          ? { marcacoesEscuta: listeningMarks }
          : {}),
      });
      if (!saved) return;
      this.material = saved.material;
      this.titulo = saved.material.titulo;
      this.setPendingChanges(false);
    });
    $('#btnExportarTsv', r).addEventListener('click', () => {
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
    $('#btnExportarEpub', r).addEventListener('click', async (e) => {
      onGeneratePdf(await exportEpubFromButton(e.currentTarget, exportData(), { known: known() }));
    });
    $('#btnExportar', r).addEventListener('click', async (e) => {
      onGeneratePdf(await exportPdfFromButton(e.currentTarget, exportData(), { known: known() }));
    });
  }
}
