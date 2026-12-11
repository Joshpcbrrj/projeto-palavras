/**
 * Leitura de textos com áudio: o texto é lido frase a frase, com destaque
 * da frase atual, controle de velocidade, repetição e exportação para PDF/MP3.
 */

import { TYPES } from '../config.js';
import { $, createEventScope, html, readFileText, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { formatDateBR, formatDuration } from '../core/utils.js';
import { speaker, voices } from '../audio/index.js';
import { isDialogue, splitSpeaker } from '../audio/export/plan.js';
import { READER_STATES, TextReader } from '../audio/reader.js';
import { createReview, nextReview, reviewStatus, defaultTitle } from '../pdf/format.js';
import { settings } from '../services/settings.js';
import { extractSubtitleText } from '../text/subtitles.js';
import { countWords, splitForReading, extractSentences, extractWords } from '../text/extract.js';
import {
  toggle,
  bindVoiceSelect,
  bindSpeed,
  speedControl,
  segmented,
  languageSelect,
  reviewSelect,
  voiceSelect,
  reviewBadge,
  segmentedValue,
} from '../ui/components.js';
import {
  openKit,
  openEpubKit,
  translationToggle,
  updateTranslationToggle,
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
import { togglePassageMark } from '../study/study-result.js';

export class TextScreen {
  /**
   * @param {{material?: object, retomada?: object}} [parametros] material do tipo texto vindo
   *   da revisão e, opcionalmente, o estado de um progresso salvo (`js/study/progress.js`)
   */
  constructor(params = {}) {
    const material = params.material || null;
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
    this.pendingChanges = false;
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
  }

  /** Chamada pelo roteador antes de sair por um link ou pelo botão "voltar". */
  canLeave() {
    return this.pendingChanges ? confirmLeaveUnsaved() : true;
  }

  setPendingChanges(pending) {
    this.pendingChanges = Boolean(pending);
    const notice = $('#avisoAlteracoesTexto', this.root);
    if (notice) notice.hidden = !this.pendingChanges;
  }

  draw() {
    this.events.clear();
    this.voiceSelect?.destroy();

    render(
      this.root,
      html`
        <section class="tela">
          <header class="criar__cabecalho">
            <p class="criar__etiqueta">Seu material</p>
            <h1 class="criar__titulo">Cole seu texto aqui</h1>
            <p class="criar__subtitulo">
              Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.
            </p>
          </header>
          <div class="cartao">
            ${
              this.fonte
                ? html`<p class="cartao__nota texto-pequeno">Fonte: <a href="${this.fonte.url}" target="_blank" rel="noopener">${this.fonte.nome} — ${this.fonte.titulo}</a> (${this.fonte.licenca})</p>`
                : ''
            }
            ${
              this.material?.revisao
                ? html`<p class="cartao__nota">
                  📄 ${this.material.titulo} · ${reviewBadge(reviewStatus(this.material.revisao))}
                </p>`
                : ''
            }
            <div class="abas" role="tablist">
              <button
                role="tab"
                class="abas__aba"
                id="abaEditar"
                aria-selected="${this.modo === 'editar'}"
              >
                ✏️ Editar
              </button>
              <button
                role="tab"
                class="abas__aba"
                id="abaOuvir"
                aria-selected="${this.modo === 'ouvir'}"
              >
                🎧 Ouvir
              </button>
            </div>
          </div>
          ${this.modo === 'editar' ? this.editorHtml() : this.readerHtml()} ${this.exportHtml()}
        </section>
      `
    );

    $('#abaEditar', this.root).addEventListener('click', () => this.changeMode('editar'));
    $('#abaOuvir', this.root).addEventListener('click', () => this.changeMode('ouvir'));
    if (this.modo === 'editar') this.bindEditor();
    else this.bindReader();
    this.bindExport();
  }

  changeMode(mode) {
    if (mode === this.modo) return;
    if (mode === 'ouvir' && !this.texto.trim()) {
      toast.aviso('Digite ou cole um texto antes de ouvir.');
      $('#textoConteudo', this.root)?.focus();
      return;
    }
    this.reader.parar();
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

  // ------------------------------------------------------------------ Editor

  editorHtml() {
    return html`
      <div class="cartao">
        <div class="grade-2 grade-2--compacta">
          <div class="campo">
            <label class="campo__rotulo" for="textoTitulo">Título</label>
            <input
              id="textoTitulo"
              class="input"
              maxlength="120"
              placeholder="Ex.: Viagem a Lisboa"
              value="${this.titulo}"
            />
          </div>
          ${languageSelect({ id: 'textoIdioma', value: this.idioma, label: 'Idioma do texto' })}
        </div>
        <div class="campo">
          <label class="campo__rotulo" for="textoConteudo">Texto</label>
          <textarea
            id="textoConteudo"
            class="input input--area"
            rows="12"
            placeholder="Cole aqui o texto que você quer ouvir e estudar…"
          >
${this.texto}</textarea
          >
          <p class="campo__ajuda" id="textoEstatisticas" aria-live="polite"></p>
        </div>
        <div class="grade-2 grade-2--compacta">
          ${languageSelect({
            id: 'textoIdiomaDestino',
            value: this.idiomaDestino,
            label: 'Idioma da tradução',
          })}
          <div class="campo">
            <label class="campo__rotulo" for="textoTraducaoAlinhada">Tradução alinhada</label>
            <textarea
              id="textoTraducaoAlinhada"
              class="input input--area"
              rows="6"
              placeholder="Uma tradução por frase, na mesma ordem do texto."
            >${this.alignedTranslationText}</textarea>
            <p class="campo__ajuda" id="textoTraducaoStatus" aria-live="polite"></p>
          </div>
        </div>
        <div class="acoes acoes--entre">
          <div class="acoes">
            <label class="btn btn--fantasma">
              📎 Abrir texto ou legenda
              <input
                type="file"
                id="textoArquivo"
                accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
                hidden
              />
            </label>
            <button type="button" class="btn btn--fantasma" id="btnLimpar">🧹 Limpar</button>
          </div>
          <button type="button" class="btn btn--primario btn--grande" id="btnIrOuvir">
            🎧 Ouvir texto
          </button>
        </div>
      </div>
    `;
  }

  bindEditor() {
    const r = this.root;
    const area = $('#textoConteudo', r);
    const stats = () => {
      const words = countWords(this.texto);
      const sentences = extractSentences(this.texto, { removeDuplicates: false }).length;
      const minutes = words / (150 * this.velocidade);
      $('#textoEstatisticas', r).textContent = words
        ? `${words} palavras · ${sentences} frases · ≈ ${formatDuration(minutes * 60)} de leitura`
        : '';
    };
    const updateTranslationStatus = () => {
      const status = $('#textoTraducaoStatus', r);
      if (!this.alignedTranslationText.trim()) {
        status.textContent =
          'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.';
        return;
      }
      const lines = this.alignedTranslationText.trimEnd().split(/\r?\n/);
      const total = splitForReading(this.texto, { idioma: this.idioma }).length;
      status.textContent =
        lines.length === total && lines.every((line) => line.trim())
          ? `${lines.length} traduções alinhadas ao texto.`
          : `Informe exatamente ${total} linhas não vazias, uma por frase do texto.`;
    };
    area.addEventListener('input', () => {
      this.texto = area.value;
      this.marcacoesTexto.clear();
      this.alignedTranslations = [];
      this.alignedTranslationText = '';
      $('#textoTraducaoAlinhada', r).value = '';
      this.setPendingChanges(Boolean(this.texto.trim()));
      stats();
      updateTranslationStatus();
    });
    $('#textoTitulo', r).addEventListener('input', (e) => {
      this.titulo = e.target.value;
      this.setPendingChanges(Boolean(this.texto.trim()));
    });
    $('#textoIdioma', r).addEventListener('change', (e) => {
      this.idioma = e.target.value;
      settings.set('idiomaOrigem', this.idioma);
      this.setPendingChanges(Boolean(this.texto.trim()));
      updateTranslationToggle(r, this.idioma);
      updateTranslationStatus();
    });
    $('#textoIdiomaDestino', r).addEventListener('change', (e) => {
      this.idiomaDestino = e.target.value;
      settings.set('idiomaDestino', this.idiomaDestino);
      this.setPendingChanges(Boolean(this.texto.trim()));
    });
    $('#textoTraducaoAlinhada', r).addEventListener('input', (e) => {
      this.alignedTranslationText = e.target.value;
      this.alignedTranslations = this.getAlignedTranslation() || [];
      this.setPendingChanges(Boolean(this.texto.trim()));
      updateTranslationStatus();
    });
    $('#textoArquivo', r).addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const content = await readFileText(file);
      try {
        this.texto = /\.(?:srt|vtt)$/i.test(file.name) ? extractSubtitleText(content) : content;
      } catch (error) {
        toast.erro(error.message);
        return;
      }
      area.value = this.texto;
      this.marcacoesTexto.clear();
      this.alignedTranslations = [];
      this.alignedTranslationText = '';
      $('#textoTraducaoAlinhada', r).value = '';
      this.setPendingChanges(Boolean(this.texto.trim()));
      if (!this.titulo) {
        this.titulo = file.name.replace(/\.[^.]+$/, '');
        $('#textoTitulo', r).value = this.titulo;
      }
      stats();
    });
    $('#btnLimpar', r).addEventListener('click', () => {
      this.texto = '';
      this.marcacoesTexto.clear();
      this.setPendingChanges(false);
      this.titulo = '';
      this.material = null;
      this.fonte = null;
      this.nivel = undefined;
      area.value = '';
      this.alignedTranslations = [];
      this.alignedTranslationText = '';
      $('#textoTraducaoAlinhada', r).value = '';
      $('#textoTitulo', r).value = '';
      stats();
      area.focus();
    });
    $('#btnIrOuvir', r).addEventListener('click', () => {
      speaker.unlock();
      this.changeMode('ouvir');
    });
    stats();
    updateTranslationStatus();
  }

  // ------------------------------------------------------------------ Leitor

  readerHtml() {
    const passages = this.reader.carregar(this.texto, { idioma: this.idioma });
    const alignedTranslations = this.getAlignedTranslation(passages.length);
    this.dialogo = isDialogue(this.texto);
    this.dialogueVoices = new Map();
    let cursor = 0;
    const parts = [];
    passages.forEach((t, i) => {
      if (t.inicio > cursor) parts.push(this.texto.slice(cursor, t.inicio));
      const passage = this.texto.slice(t.inicio, t.fim);
      const marked = this.marcacoesTexto.has(i);
      parts.push(
        html`<span
          class="leitor__trecho ${marked ? 'leitor__trecho--revisar' : ''}"
          data-trecho="${i}"
          role="button"
          tabindex="0"
          aria-label="Ouvir frase ${i + 1}${marked ? ', marcada para revisar' : ''}: ${passage}"
          >${passage}</span
        >`
      );
      if (alignedTranslations) {
        parts.push(html`<span class="leitor__traducao" data-traducao-trecho="${i}">
          <span>${alignedTranslations[i]}</span>
          <button
            type="button"
            class="btn btn--fantasma btn--pequeno"
            data-ouvir-traducao="${i}"
            aria-label="Ouvir tradução da frase ${i + 1}"
            title="Ouvir tradução"
          >🔊</button>
        </span>`);
      }
      cursor = t.fim;
    });
    parts.push(this.texto.slice(cursor));

    return html`
      <div class="cartao leitor">
        <div class="grade-2 grade-2--compacta">
          ${languageSelect({ id: 'leitorIdioma', value: this.idioma, label: 'Idioma da leitura' })}
          ${voiceSelect({ id: 'leitorVoz' })}
          ${
            alignedTranslations
              ? languageSelect({
                  id: 'leitorIdiomaDestino',
                  value: this.idiomaDestino,
                  label: 'Idioma da tradução',
                })
              : ''
          }
        </div>

        <div class="leitor__topo">
          <span id="leitorPosicao" class="estudo__contador">Frase 1 de ${passages.length}</span>
          <span id="leitorEstado" class="selo selo--neutro">Pronto para ouvir</span>
        </div>
        <div class="barra"><div class="barra__preenchimento" id="leitorBarra"></div></div>

        <!-- Sem espaços em volta do conteúdo: o texto usa white-space: pre-wrap. -->
        <div class="leitor__texto" id="leitorTexto" tabindex="0" role="region"
          aria-controls="leitorPosicao leitorEstado leitorBarra"
          aria-label="Texto. Clique em uma frase para ouvir a partir dela.">${parts}</div>

        <div class="acoes leitor__revisao">
          <button
            type="button"
            class="btn btn--secundario"
            id="btnMarcarTrecho"
            aria-pressed="${this.marcacoesTexto.has(this.reader.indice)}"
            ${passages.length ? '' : html`disabled`}
          >
            ${
              this.marcacoesTexto.has(this.reader.indice)
                ? 'Remover marcação para revisar'
                : 'Marcar frase para revisar'
            }
          </button>
        </div>
        <p class="campo__ajuda" id="marcacaoTrechoStatus" aria-live="polite">
          ${
            this.marcacoesTexto.size
              ? `${this.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
              : 'Marque a frase atual para destacá-la no PDF.'
          }
        </p>
        <div class="acoes leitor__revisao">
          <button type="button" class="btn btn--fantasma" id="btnClozeFrase">
            🧩 Treinar frase atual
          </button>
        </div>

        <div class="captura-vocabulario">
          <h3 class="secao__titulo">Guardar vocabulário com contexto</h3>
          <p class="texto-suave">
            Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e
            no PDF.
          </p>
          <div class="acoes">
            <button type="button" class="btn btn--secundario" id="btnCapturarPalavra" disabled>
              ➕ Adicionar seleção
            </button>
            <button
              type="button"
              class="btn btn--primario"
              id="btnEstudarCapturadas"
              ${this.palavrasCapturadas.length ? '' : html`hidden`}
            >
              Estudar palavras capturadas (${this.palavrasCapturadas.length})
            </button>
          </div>
          <p class="campo__ajuda" id="vocabCapturaStatus" aria-live="polite">
            ${this.captureStatus}
          </p>
          <ol class="lista-itens" id="vocabCapturas">
            ${this.palavrasCapturadas.map(
              (word, i) => html`<li class="captura-vocabulario__item">
                <strong data-i18n-ignore>${word}</strong>
                <p class="texto-suave texto-pequeno" data-i18n-ignore>${this.capturedContexts[i]}</p>
                <div class="acoes">
                  <a
                    class="btn btn--fantasma btn--pequeno"
                    href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >Dicionário</a>
                  <a
                    class="btn btn--fantasma btn--pequeno"
                    href="https://youglish.com/pronounce/${encodeURIComponent(word)}/english"
                    target="_blank"
                    rel="noopener noreferrer"
                  >YouGlish</a>
                  <button type="button" class="btn btn--secundario btn--pequeno" data-cloze="${i}">
                    Treinar cloze
                  </button>
                </div>
              </li>`
            )}
          </ol>
          <div class="cloze-pratica" id="clozePratica" hidden>
            <h4 class="secao__titulo">Complete a lacuna</h4>
            <p id="clozeFrase" class="cloze-pratica__frase" data-i18n-ignore></p>
            <div class="campo">
              <label class="campo__rotulo" for="clozeResposta">Sua resposta</label>
              <input id="clozeResposta" class="input" autocomplete="off" />
            </div>
            <div class="acoes">
              <button type="button" class="btn btn--fantasma" id="clozeOuvir">🔊 Ouvir frase</button>
              <button type="button" class="btn btn--secundario" id="clozeVerificar">Verificar</button>
              <button type="button" class="btn btn--fantasma" id="clozeRevelar">Revelar resposta</button>
              <button type="button" class="btn btn--fantasma" id="clozeFechar">Fechar exercício</button>
            </div>
            <p id="clozeFeedback" aria-live="polite"></p>
          </div>
        </div>

        <div class="controles" role="group" aria-label="Controles de leitura">
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnInicio"
            title="Voltar ao início"
            aria-label="Voltar ao início"
          >
            ⏮
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnFraseAnterior"
            title="Frase anterior (←)"
            aria-label="Frase anterior"
          >
            ◀
          </button>
          <button
            type="button"
            class="btn btn--primario btn--redondo btn--grande"
            id="btnTocar"
            title="Ouvir (Espaço)"
            aria-label="Ouvir"
          >
            ▶
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnFraseProxima"
            title="Próxima frase (→)"
            aria-label="Próxima frase"
          >
            ▶▶
          </button>
          <button
            type="button"
            class="btn btn--perigo-suave btn--redondo"
            id="btnParar"
            title="Parar (Esc)"
            aria-label="Parar"
          >
            ⏹
          </button>
        </div>

        <div class="acoes acoes--centro leitor__loop">
          <button type="button" class="btn btn--fantasma" id="btnLoopA">Marcar início A</button>
          <button type="button" class="btn btn--fantasma" id="btnLoopB">Marcar fim B</button>
          <button type="button" class="btn btn--fantasma" id="btnLoopSelecao" disabled>
            Repetir seleção A–B
          </button>
          <button type="button" class="btn btn--fantasma" id="btnLimparLoop" disabled>
            Desativar repetição A–B
          </button>
          <button type="button" class="btn btn--fantasma" id="btnEscadaVelocidade">
            Escada de velocidade · frase atual
          </button>
        </div>
        <p class="campo__ajuda" id="leitorLoopStatus" aria-live="polite">
          Selecione A e B para repetir um trecho.
        </p>

        <details class="mais-opcoes leitor__velocidades">
          <summary class="mais-opcoes__titulo">⚙️ Velocidade por etapa</summary>
          <div class="leitor__escada">
            ${['Primeira escuta', 'Segunda escuta', 'Terceira escuta'].map(
              (label, index) =>
                html`<label class="campo">
                <span class="campo__rotulo">${label}</span>
                <select class="input" data-escada="${index}">
                  ${[0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5].map(
                    (speed) =>
                      html`<option
                        value="${speed}"
                        ${speed === this.ladderSpeeds[index] ? html`selected` : ''}
                      >${speed}×</option>`
                  )}
                </select>
              </label>`
            )}
          </div>
          <p class="campo__ajuda">A escada usa estas velocidades sem alterar a velocidade geral.</p>
        </details>

        <div class="estudo__ajustes">
          ${speedControl({ id: 'leitorVelocidade', value: this.velocidade })}
          ${segmented({
            nome: 'leitorPausa',
            label: 'Pausa entre frases',
            value: this.reader.pauseBetweenPassagesMs,
            options: [
              { value: 0, label: '0 s' },
              { value: 1000, label: '1 s' },
              { value: 2500, label: '2,5 s' },
              { value: 5000, label: '5 s' },
            ],
          })}
          ${toggle({
            id: 'leitorRepetir',
            label: 'Repetir a frase atual',
            help: 'Ótimo para treinar a pronúncia.',
            marked: this.reader.repeatPassage,
          })}
          ${toggle({
            id: 'leitorShadowing',
            label: 'Modo shadowing (ocultar texto)',
            help: 'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.',
            marked: this.shadowingMode,
          })}
          <button
            type="button"
            class="btn btn--secundario"
            id="btnRevelarTexto"
            ${this.shadowingMode ? '' : html`hidden`}
          >
            Mostrar texto
          </button>
        </div>
        <p class="atalhos" aria-hidden="true">
          <kbd>Espaço</kbd> ouvir/pausar · <kbd>←</kbd> <kbd>→</kbd> frase anterior/próxima ·
          <kbd>Esc</kbd> parar
        </p>
      </div>
    `;
  }

  bindReader() {
    const r = this.root;
    const reader = this.reader;

    $('#leitorIdioma', r).addEventListener('change', (e) => {
      this.idioma = e.target.value;
      settings.set('idiomaOrigem', this.idioma);
      reader.setLanguage(this.idioma);
      this.voiceSelect.update();
      updateTranslationToggle(r, this.idioma);
    });
    $('#leitorIdiomaDestino', r)?.addEventListener('change', (e) => {
      this.idiomaDestino = e.target.value;
      settings.set('idiomaDestino', this.idiomaDestino);
      this.setPendingChanges(true);
    });
    this.voiceSelect = bindVoiceSelect(
      r,
      'leitorVoz',
      () => this.idioma,
      () => this.velocidade
    );

    $('#btnTocar', r).addEventListener('click', () => {
      speaker.unlock();
      reader.alternar();
    });
    $('#btnInicio', r).addEventListener('click', () => reader.reiniciar());
    $('#btnFraseAnterior', r).addEventListener('click', () => reader.anterior());
    $('#btnFraseProxima', r).addEventListener('click', () => reader.proximo());
    $('#btnParar', r).addEventListener('click', () => reader.parar());
    $('#btnClozeFrase', r).addEventListener('click', () => this.openSentenceCloze(reader.indice));
    $('#btnMarcarTrecho', r).addEventListener('click', () => {
      const index = reader.indice;
      if (index < 0 || index >= reader.total) return;
      const passage = r.querySelector(`[data-trecho="${index}"]`);
      const { marks, marked } = togglePassageMark(this.marcacoesTexto, index);
      this.marcacoesTexto = marks;
      this.setPendingChanges(true);
      passage?.classList.toggle('leitor__trecho--revisar', marked);
      passage?.setAttribute(
        'aria-label',
        `Ouvir frase ${index + 1}${marked ? ', marcada para revisar' : ''}: ${passage.textContent}`
      );
      const button = $('#btnMarcarTrecho', r);
      button.setAttribute('aria-pressed', String(marked));
      button.textContent = marked ? 'Remover marcação para revisar' : 'Marcar frase para revisar';
      $('#marcacaoTrechoStatus', r).textContent = this.marcacoesTexto.size
        ? `${this.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
        : 'Marque a frase atual para destacá-la no PDF.';
    });
    $('#btnLoopA', r).addEventListener('click', () => {
      this.loopAIndex = reader.indice;
      $('#leitorLoopStatus', r).textContent = `Início A marcado na frase ${reader.indice + 1}.`;
      $('#btnLoopB', r).focus();
    });
    $('#btnLoopB', r).addEventListener('click', () => {
      if (this.loopAIndex === null || !reader.setLoopAB(this.loopAIndex, reader.indice)) {
        $('#leitorLoopStatus', r).textContent =
          'Marque A antes de B; o fim precisa ser igual ou posterior ao início.';
        return;
      }
      $('#leitorLoopStatus', r).textContent =
        `Repetindo frases ${this.loopAIndex + 1}–${reader.indice + 1}. Use Escape ou desative para sair.`;
      $('#btnLimparLoop', r).disabled = false;
      reader.tocar(this.loopAIndex);
    });
    $('#btnLoopSelecao', r).addEventListener('click', () => {
      const selection = this.getReaderTextSelection() || this.loopSelection;
      if (!selection || !reader.setTextLoop(selection.texto, selection.indice)) {
        $('#leitorLoopStatus', r).textContent =
          'Selecione um trecho dentro do texto antes de ativar a repetição A–B.';
        return;
      }
      $('#leitorLoopStatus', r).textContent =
        'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.';
      $('#btnLimparLoop', r).disabled = false;
      reader.tocar(selection.indice);
    });
    $('#btnLimparLoop', r).addEventListener('click', () => {
      reader.clearLoopAB();
      this.loopAIndex = null;
      $('#btnLimparLoop', r).disabled = true;
      $('#leitorLoopStatus', r).textContent = 'Repetição A–B desativada.';
      reader.pause();
    });
    $('#btnEscadaVelocidade', r).addEventListener('click', () => {
      speaker.unlock();
      reader.playLadder(reader.indice, this.ladderSpeeds);
    });
    r.querySelectorAll('[data-escada]').forEach((selector) =>
      selector.addEventListener('change', () => {
        const index = Number(selector.dataset.escada);
        const speed = Number(selector.value);
        if (index < 0 || index >= this.ladderSpeeds.length) return;
        if (!Number.isFinite(speed) || speed < 0.5 || speed > 1.5) return;
        this.ladderSpeeds[index] = speed;
      })
    );
    // Quem chama já achou a frase: o clique e a tecla só chegam aqui com um [data-trecho].
    const playPassage = (passage) => {
      speaker.unlock();
      reader.tocar(Number(passage.dataset.trecho));
    };
    $('#leitorTexto', r).addEventListener('click', (e) => {
      const translationButton = e.target.closest('[data-ouvir-traducao]');
      if (translationButton) {
        const index = Number(translationButton.dataset.ouvirTraducao);
        const translationText = this.getAlignedTranslation()?.[index];
        if (translationText) {
          speaker.unlock();
          reader.parar();
          void speaker.speak(translationText, {
            idioma: this.idiomaDestino,
            velocidade: this.velocidade,
          });
        }
        return;
      }
      const passage = e.target.closest('[data-trecho]');
      if (!passage) return;
      playPassage(passage);
    });
    $('#leitorTexto', r).addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-trecho]')) {
        e.preventDefault();
        playPassage(e.target);
      }
    });
    const updateSelection = () => {
      this.loopSelection = this.getReaderTextSelection();
      $('#btnLoopSelecao', r).disabled = !this.loopSelection;
      this.updateVocabularySelection();
    };
    $('#leitorTexto', r).addEventListener('mouseup', updateSelection);
    $('#leitorTexto', r).addEventListener('keyup', updateSelection);
    this.events.on(document, 'selectionchange', updateSelection);
    $('#btnCapturarPalavra', r).addEventListener('click', () => this.captureSelectedWord());
    $('#vocabCapturas', r).addEventListener('click', (e) => {
      const button = e.target.closest('[data-cloze]');
      if (button) this.openCloze(Number(button.dataset.cloze));
    });
    $('#clozeOuvir', r).addEventListener('click', () => this.listenCloze());
    $('#clozeVerificar', r).addEventListener('click', () => this.checkCloze());
    $('#clozeRevelar', r).addEventListener('click', () => this.revealCloze());
    $('#clozeFechar', r).addEventListener('click', () => this.closeCloze());
    $('#btnEstudarCapturadas', r).addEventListener('click', () => {
      navigate(ROUTES.WORDS, {
        itens: [...this.palavrasCapturadas],
        contextos: [...this.capturedContexts],
        idioma: this.idioma,
        texto: this.texto,
      });
    });

    bindSpeed(r, 'leitorVelocidade', (v) => {
      this.velocidade = v;
      settings.set('velocidadeFala', v);
      reader.setSpeed(v);
    });
    r.querySelectorAll('input[name="leitorPausa"]').forEach((input) =>
      input.addEventListener('change', () => {
        reader.pauseBetweenPassagesMs = Number(segmentedValue(r, 'leitorPausa')) || 0;
      })
    );
    $('#leitorRepetir', r).addEventListener('change', (e) => {
      reader.repeatPassage = e.target.checked;
    });
    $('#leitorShadowing', r).addEventListener('change', (e) => {
      this.shadowingMode = e.target.checked;
      this.textRevealed = false;
      this.shadowingIndex = reader.indice;
      reader.shadowingPause = this.shadowingMode;
      this.updateTextVisibility();
    });
    $('#btnRevelarTexto', r).addEventListener('click', () => {
      this.textRevealed = !this.textRevealed;
      this.updateTextVisibility();
    });

    this.events.on(document, 'keydown', (e) => {
      if (
        e.target.closest?.('input, textarea, select, button') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      const actions = {
        ' ': () => reader.alternar(),
        ArrowRight: () => reader.proximo(),
        ArrowLeft: () => reader.anterior(),
        Escape: () => {
          if (reader.loopAB || reader.textLoop) {
            reader.clearLoopAB();
            this.loopAIndex = null;
            $('#btnLimparLoop', r).disabled = true;
            $('#leitorLoopStatus', r).textContent = 'Repetição A–B desativada.';
            reader.pause();
          } else {
            reader.parar();
          }
        },
      };
      if (actions[e.key]) {
        e.preventDefault();
        actions[e.key]();
      }
    });
    if (this.initialPassage !== null) {
      reader.goTo(this.initialPassage);
      this.initialPassage = null;
    }
    this.onReaderChange({ state: reader.state, indice: reader.indice, total: reader.total });
    this.highlightVocabulary();
  }

  getReaderTextSelection() {
    const selection = window.getSelection();
    const box = $('#leitorTexto', this.root);
    if (!selection?.rangeCount || !box) return null;
    const range = selection.getRangeAt(0);
    if (!box.contains(range.startContainer) || !box.contains(range.endContainer)) return null;

    const findPassage = (node) => {
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      return element?.closest('[data-trecho]');
    };
    const startEl = findPassage(range.startContainer);
    const endEl = findPassage(range.endContainer);
    if (!startEl || !endEl) return null;

    // A tela numera as frases em ordem, e um Range do DOM nunca termina antes de começar.
    const startIndex = Number(startEl.dataset.trecho);
    const endIndex = Number(endEl.dataset.trecho);

    const countCharacters = (element, node, offset) => {
      const partial = document.createRange();
      partial.selectNodeContents(element);
      partial.setEnd(node, offset);
      return partial.toString().length;
    };
    const start =
      this.reader.passages[startIndex].inicio +
      countCharacters(startEl, range.startContainer, range.startOffset);
    const end =
      this.reader.passages[endIndex].inicio +
      countCharacters(endEl, range.endContainer, range.endOffset);
    const text = this.texto.slice(start, end).trim();
    if (!text || end <= start) return null;
    return { texto: text, indice: startIndex };
  }

  updateVocabularySelection() {
    const selection = window.getSelection();
    if (!selection) return;
    if (selection.isCollapsed || !selection.rangeCount) {
      if (document.activeElement === $('#btnCapturarPalavra', this.root)) return;
      this.vocabularySelection = null;
      $('#btnCapturarPalavra', this.root).disabled = true;
      return;
    }

    const area = $('#leitorTexto', this.root);
    const range = selection.getRangeAt(0);
    const element = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement);
    const start = element(range.startContainer)?.closest('.leitor__trecho');
    const end = element(range.endContainer)?.closest('.leitor__trecho');
    const selectedText = selection.toString().trim().replace(/\s+/g, ' ');
    const words = extractWords(selectedText, {
      idioma: this.idioma,
      ignorarComuns: false,
    });

    this.vocabularySelection =
      area.contains(range.startContainer) &&
      area.contains(range.endContainer) &&
      start &&
      start === end &&
      words.length
        ? { palavra: selectedText, contexto: start.textContent.trim() }
        : null;

    const button = $('#btnCapturarPalavra', this.root);
    button.disabled = !this.vocabularySelection;
    if (!this.vocabularySelection) {
      $('#vocabCapturaStatus', this.root).textContent =
        'Selecione uma palavra ou expressão dentro de uma frase.';
    } else {
      $('#vocabCapturaStatus', this.root).textContent =
        `Pronta para guardar: ${this.vocabularySelection.palavra}`;
    }
  }

  captureSelectedWord() {
    const selection = this.vocabularySelection;
    if (!selection) return;
    const duplicate = this.palavrasCapturadas.some(
      (word) =>
        word.toLocaleLowerCase(this.idioma) === selection.palavra.toLocaleLowerCase(this.idioma)
    );
    if (duplicate) {
      this.captureStatus = `${selection.palavra} já foi capturada.`;
      $('#vocabCapturaStatus', this.root).textContent = this.captureStatus;
      return;
    }

    this.palavrasCapturadas.push(selection.palavra);
    this.capturedContexts.push(selection.contexto);
    this.captureStatus = `${selection.palavra} adicionada com a frase de origem.`;
    $('#vocabCapturaStatus', this.root).textContent = this.captureStatus;
    this.vocabularySelection = null;
    this.updateCaptures();
    this.highlightVocabulary();
    const study = $('#btnEstudarCapturadas', this.root);
    study.hidden = false;
    study.textContent = `Estudar palavras capturadas (${this.palavrasCapturadas.length})`;
    $('#btnCapturarPalavra', this.root).disabled = true;
  }

  updateCaptures() {
    const list = $('#vocabCapturas', this.root);
    render(
      list,
      html`${this.palavrasCapturadas.map(
        (word, i) => html`<li class="captura-vocabulario__item">
          <strong data-i18n-ignore>${word}</strong>
          <p class="texto-suave texto-pequeno" data-i18n-ignore>${this.capturedContexts[i]}</p>
          <div class="acoes">
            <a
              class="btn btn--fantasma btn--pequeno"
              href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}"
              target="_blank"
              rel="noopener noreferrer"
            >Dicionário</a>
            <a
              class="btn btn--fantasma btn--pequeno"
              href="https://youglish.com/pronounce/${encodeURIComponent(word)}/english"
              target="_blank"
              rel="noopener noreferrer"
            >YouGlish</a>
            <button type="button" class="btn btn--secundario btn--pequeno" data-cloze="${i}">
              Treinar cloze
            </button>
          </div>
        </li>`
      )}`
    );
  }

  highlightVocabulary() {
    const area = $('#leitorTexto', this.root);
    if (!area || !this.palavrasCapturadas.length) return;
    const terms = this.palavrasCapturadas
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const fallback = new RegExp(`(${terms.join('|')})`, 'giu');
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement.closest('mark')) nodes.push(walker.currentNode);
    }
    for (const node of nodes) {
      const text = node.nodeValue;
      const fragment = document.createDocumentFragment();
      let cursor = 0;
      for (const correspondence of text.matchAll(fallback)) {
        const index = correspondence.index;
        if (index > cursor) fragment.append(text.slice(cursor, index));
        const mark = document.createElement('mark');
        mark.className = 'leitor__vocabulario';
        mark.textContent = correspondence[0];
        fragment.append(mark);
        cursor = index + correspondence[0].length;
      }
      if (cursor) {
        if (cursor < text.length) fragment.append(text.slice(cursor));
        node.replaceWith(fragment);
      }
    }
  }

  openCloze(index) {
    if (index < 0 || index >= this.palavrasCapturadas.length) return;
    const word = this.palavrasCapturadas[index];
    const context = this.capturedContexts[index];
    this.prepareCloze(context, word);
  }

  openSentenceCloze(index) {
    const sentence = this.reader.passages[index]?.texto;
    if (!sentence) {
      toast.aviso('Selecione uma frase válida para treinar.');
      return;
    }
    const mainWords = extractWords(sentence, {
      idioma: this.idioma,
      ignorarComuns: true,
    });
    const words = mainWords.length
      ? mainWords
      : extractWords(sentence, { idioma: this.idioma, ignorarComuns: false });
    if (!words.length) {
      toast.aviso('Não há uma palavra adequada nesta frase para criar a lacuna.');
      return;
    }
    const answer = words[Math.floor(Math.random() * words.length)];
    this.prepareCloze(sentence, answer, index);
  }

  prepareCloze(sentence, answer, hiddenIndex = null) {
    if (this.hiddenClozeIndex !== null) {
      const previous = $(`[data-trecho="${this.hiddenClozeIndex}"]`, this.root);
      previous?.classList.remove('leitor__trecho--cloze-oculto');
      previous?.removeAttribute('aria-hidden');
      this.hiddenClozeIndex = null;
    }
    const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fallback = new RegExp(
      `(^|[^\\p{L}\\p{N}])${escapeRegex(answer)}(?=$|[^\\p{L}\\p{N}])`,
      'iu'
    );
    const sentenceWithGap = sentence.replace(fallback, (_, prefix) => `${prefix}＿＿＿`);
    if (sentenceWithGap === sentence) {
      toast.aviso('Não foi possível ocultar a palavra selecionada nesta frase.');
      return;
    }
    this.clozeSession = { frase: sentence, answer };
    this.hiddenClozeIndex = hiddenIndex;
    if (hiddenIndex !== null) {
      const passage = $(`[data-trecho="${hiddenIndex}"]`, this.root);
      passage?.classList.add('leitor__trecho--cloze-oculto');
      passage?.setAttribute('aria-hidden', 'true');
    }
    $('#clozeFrase', this.root).textContent = sentenceWithGap;
    $('#clozeResposta', this.root).value = '';
    $('#clozeFeedback', this.root).textContent = '';
    $('#clozePratica', this.root).hidden = false;
    $('#clozeResposta', this.root).focus();
  }

  async listenCloze() {
    if (!this.clozeSession) return;
    const success = await speaker.speak(this.clozeSession.frase, {
      idioma: this.idioma,
    });
    if (!success) toast.aviso('Não foi possível reproduzir a frase neste dispositivo.');
  }

  checkCloze() {
    if (!this.clozeSession) return;
    const clear = (value) =>
      value
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLocaleLowerCase(this.idioma)
        .trim();
    const answer = clear($('#clozeResposta', this.root).value);
    const expected = clear(this.clozeSession.answer);
    $('#clozeFeedback', this.root).textContent =
      answer === expected
        ? 'Correto!'
        : answer
          ? 'Ainda não. Tente de novo ou revele a resposta.'
          : 'Digite uma resposta antes de verificar.';
  }

  revealCloze() {
    if (!this.clozeSession) return;
    $('#clozeFeedback', this.root).textContent = `Resposta: ${this.clozeSession.answer}`;
  }

  closeCloze() {
    if (this.hiddenClozeIndex !== null) {
      const passage = $(`[data-trecho="${this.hiddenClozeIndex}"]`, this.root);
      passage?.classList.remove('leitor__trecho--cloze-oculto');
      passage?.removeAttribute('aria-hidden');
    }
    this.clozeSession = null;
    this.hiddenClozeIndex = null;
    $('#clozePratica', this.root).hidden = true;
    $('#btnClozeFrase', this.root).focus();
  }

  onReaderChange({ state, indice: index, total, temporarySpeed }) {
    const r = this.root;
    if (!r || this.modo !== 'ouvir') return;
    const button = $('#btnTocar', r);
    if (!button) return;

    r.querySelectorAll('.leitor__trecho--atual').forEach((el) =>
      el.classList.remove('leitor__trecho--atual')
    );
    const current = r.querySelector(`[data-trecho="${index}"]`);
    if (current && state !== READER_STATES.STOPPED) {
      current.classList.add('leitor__trecho--atual');
      const box = $('#leitorTexto', r);
      const top = current.offsetTop - box.offsetTop;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 40) {
        box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: 'smooth' });
      }
    }
    r.querySelectorAll('[data-traducao-trecho]').forEach((el) => {
      const active = Number(el.dataset.traducaoTrecho) === index && state !== READER_STATES.STOPPED;
      el.classList.toggle('leitor__traducao--atual', active);
      if (active) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });

    const playing = state === READER_STATES.PLAYING;
    if (index >= 0) {
      const activePassage = r.querySelector(`[data-trecho="${index}"]`);
      activePassage?.setAttribute('aria-current', 'true');
      r.querySelectorAll('[data-trecho]').forEach((passage) => {
        if (passage !== activePassage) passage.removeAttribute('aria-current');
      });
      const marked = this.marcacoesTexto.has(index);
      // O modo ouvir (único que chega aqui) sempre tem o botão de marcar a frase.
      const reviewButton = $('#btnMarcarTrecho', r);
      reviewButton.disabled = index >= total;
      reviewButton.setAttribute('aria-pressed', String(marked));
      reviewButton.textContent = marked
        ? 'Remover marcação para revisar'
        : 'Marcar frase para revisar';
    }
    if (this.shadowingMode && this.shadowingIndex !== index) {
      this.shadowingIndex = index;
      this.textRevealed = false;
    }
    this.updateTextVisibility();
    button.textContent = playing ? '⏸' : '▶';
    button.setAttribute('aria-label', playing ? 'Pausar' : 'Ouvir');
    $('#leitorPosicao', r).textContent = `Frase ${Math.min(index + 1, total || 1)} de ${total}`;
    $('#leitorBarra', r).style.width = total
      ? `${((state === READER_STATES.FINISHED ? total : index) / total) * 100}%`
      : '0';

    const badge = $('#leitorEstado', r);
    if ($('#leitorLoopStatus', r) && this.reader.loopAB) {
      $('#leitorLoopStatus', r).textContent =
        `Repetindo frases ${this.reader.loopAB.inicio + 1}–${this.reader.loopAB.fim + 1}. Use Escape ou desative para sair.`;
    }
    const labels = {
      [READER_STATES.STOPPED]: ['Pronto para ouvir', 'selo--neutro'],
      [READER_STATES.PLAYING]: ['Lendo…', 'selo--sucesso'],
      [READER_STATES.PAUSED]: ['Pausado', 'selo--aviso'],
      [READER_STATES.FINISHED]: ['Leitura concluída', 'selo--sucesso'],
      [READER_STATES.ERROR]: ['Não foi possível reproduzir o áudio', 'selo--perigo'],
    };
    const [text, className] = labels[state];
    badge.textContent = temporarySpeed ? `Escada · ${temporarySpeed}×` : text;
    badge.className = `selo ${className}`;

    if (state === READER_STATES.FINISHED) this.onReadingFinish();
    if (state === READER_STATES.ERROR) {
      toast.erro(
        'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.'
      );
    }
  }

  updateTextVisibility() {
    const text = $('#leitorTexto', this.root);
    const button = $('#btnRevelarTexto', this.root);
    if (!text || !button) return;
    const hidden = this.shadowingMode && !this.textRevealed;
    text.classList.toggle('leitor__texto--oculto', hidden);
    button.hidden = !this.shadowingMode;
    button.textContent = this.textRevealed ? 'Ocultar texto' : 'Mostrar texto';
  }

  onReadingFinish() {
    if (this.material?.revisao && !this.advancedReview) {
      this.advancedReview = true;
      this.material = { ...this.material, revisao: nextReview(this.material.revisao) };
      this.setPendingChanges(true);
      toast.sucesso(
        `Leitura concluída. Ao baixar um novo PDF, a próxima revisão será ${formatDateBR(this.material.revisao.revisarEm)}.`
      );
    }
  }

  // ---------------------------------------------------------------- Exportar

  exportHtml() {
    return html`
      <div class="cartao">
        <h3 class="secao__titulo">Exportar para estudar depois</h3>
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesTexto"
          role="status"
          ${this.pendingChanges ? '' : html`hidden`}
        >
          Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem
          exportar, elas serão perdidas.
        </p>
        <p class="texto-suave">
          Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
          textos entre visitas.
        </p>
        <div class="grade-2 grade-2--compacta">
          ${reviewSelect({
            id: 'textoRevisao',
            suggestedStep: this.material?.revisao?.etapa ?? 0,
          })}
        </div>
        ${translationToggle(this.idioma)}
        ${exportButtons('btnExportarTexto')}
        ${notebookButtonsHtml()}
        <p class="campo__ajuda">
          O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
        </p>
        <div class="separador"></div>
        <p class="texto-suave">Transforme este texto em flashcards:</p>
        <div class="acoes">
          <button type="button" class="btn btn--secundario" id="btnEstudarPalavras">
            📖 Estudar as palavras
          </button>
          <button type="button" class="btn btn--secundario" id="btnEstudarFrases">
            💬 Estudar as frases
          </button>
        </div>
      </div>
    `;
  }

  bindExport() {
    const r = this.root;
    const requireText = () => {
      if (this.texto.trim()) return true;
      toast.aviso('Digite ou cole um texto primeiro.');
      return false;
    };

    bindTranslationToggle(r);
    // Tradução já feita para este mesmo texto (PDF reaberto ou exportado agora): reaproveita.
    const rememberTranslation = (result) => {
      if (!result?.pacote) return;
      if (result.pacote.traducao) {
        this.savedTranslation = { texto: result.pacote.texto, traducao: result.pacote.traducao };
      }
      this.alignedTranslations = result.pacote.traducaoAlinhada || [];
      this.alignedTranslationText = this.alignedTranslations.join('\n');
      this.material = result.pacote;
      this.setPendingChanges(false);
    };

    const exportData = () => {
      const days = Number($('#textoRevisao', r).value);
      const previous = this.material?.revisao;
      return {
        tipo: TYPES.TEXT,
        titulo: this.titulo.trim() || defaultTitle(TYPES.TEXT),
        idioma: this.idioma,
        idiomaDestino: this.idiomaDestino,
        idiomaInterface: settings.get('idiomaInterface'),
        texto: this.texto,
        id: this.material?.id,
        fonte: this.fonte,
        nivel: this.nivel,
        marcacoesTexto: [...this.marcacoesTexto],
        traducaoAlinhada: this.getAlignedTranslation(),
        preferenciasEstudo: {
          modo: this.shadowingMode ? 'shadowing' : 'leitura',
          velocidade: this.velocidade,
          ladderSpeeds: [...this.ladderSpeeds],
          pauseBetweenSentencesMs: this.reader.pauseBetweenPassagesMs,
          repetirFrase: this.reader.repeatPassage,
        },
        traducao:
          this.savedTranslation?.texto === this.texto ? this.savedTranslation.traducao : undefined,
        revisao: days
          ? createReview({
              etapa: previous?.etapa ?? 0,
              intervaloDias: days,
              historico: previous?.historico,
            })
          : null,
      };
    };

    $('#btnSalvarProgresso', r).addEventListener('click', () => {
      if (!requireText()) return;
      const saved = saveProgress(exportData(), {
        // O leitor só corresponde ao texto atual no modo de leitura.
        ...(this.modo === 'ouvir' && this.reader.total ? { trechoAtual: this.reader.indice } : {}),
        ...(this.palavrasCapturadas.length
          ? {
              palavrasCapturadas: this.palavrasCapturadas.map((word, i) => ({
                palavra: word,
                contexto: (this.capturedContexts[i] || '').slice(0, 500),
              })),
            }
          : {}),
      });
      if (!saved) return;
      this.material = saved.material;
      this.setPendingChanges(false);
    });
    $('#btnExportarMp3', r).addEventListener('click', () => {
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
    $('#btnExportarEpub', r).addEventListener('click', async (e) => {
      if (requireText())
        rememberTranslation(await exportEpubFromButton(e.currentTarget, exportData()));
    });
    $('#btnExportarTexto', r).addEventListener('click', async (e) => {
      if (requireText())
        rememberTranslation(await exportPdfFromButton(e.currentTarget, exportData()));
    });

    const study = (type) => {
      if (!requireText()) return;
      const options = { idioma: this.idioma };
      const items =
        type === TYPES.SENTENCES
          ? extractSentences(this.texto, options)
          : extractWords(this.texto, {
              ...options,
              ignorarComuns: settings.get('ignorarComuns'),
            });
      if (!items.length) {
        toast.aviso(
          `Nenhuma ${type === TYPES.SENTENCES ? 'frase' : 'palavra'} encontrada no texto.`
        );
        return;
      }
      navigate(type === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
        itens: items,
        idioma: this.idioma,
        texto: this.texto,
      });
    };
    $('#btnEstudarPalavras', r).addEventListener('click', () => study(TYPES.WORDS));
    $('#btnEstudarFrases', r).addEventListener('click', () => study(TYPES.SENTENCES));
  }
}
