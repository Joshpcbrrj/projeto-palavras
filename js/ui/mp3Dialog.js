/**
 * Diálogo de exportação de áudio MP3 (palavras, frases ou textos).
 */

import { LANGUAGES, TYPES, KOKORO_VOICES } from '../config.js';
import { $, downloadFile, html, render } from '../core/dom.js';
import { formatDuration } from '../core/utils.js';
import { createEngine, generateMp3 } from '../audio/export/index.js';
import { isDialogue, estimateDuration, planejarAudio } from '../audio/export/plan.js';
import { PlayWhileGenerating } from '../audio/export/preview.js';
import { settings } from '../services/settings.js';
import { toggle } from './components.js';
import { openDialog } from './dialog.js';
import { toast } from './toast.js';

function voiceOptions(selected) {
  return KOKORO_VOICES.map(
    (v) =>
      html`<option value="${v.id}" ${v.id === selected ? html`selected` : ''}>${v.nome}</option>`
  );
}

/**
 * Textos do kit de estudo para cada formato do arquivo que acompanha o MP3.
 * Sem kit, a numeração se refere ao PDF, como antes.
 */
const KIT_TEXTS = {
  PDF: {
    titulo: '📦 Kit de estudo (PDF + MP3)',
    help: 'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome',
    gerando: 'Gerando o PDF e preparando a voz…',
    translating: 'Traduzindo para o PDF e preparando a voz…',
    pronto: 'Kit de estudo pronto: PDF e MP3 baixados.',
    numbered: '“Number 3… window” — para acompanhar o áudio na lista do PDF.',
    random: 'A numeração falada continua correspondendo à posição no PDF.',
  },
  EPUB: {
    titulo: '📦 Kit de estudo (EPUB + MP3)',
    help: 'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome',
    gerando: 'Gerando o EPUB e preparando a voz…',
    translating: 'Traduzindo para o EPUB e preparando a voz…',
    pronto: 'Kit de estudo pronto: EPUB e MP3 baixados.',
    numbered: '“Number 3… window” — para acompanhar o áudio na lista do EPUB.',
    random: 'A numeração falada continua correspondendo à posição no EPUB.',
  },
};

/**
 * Abre o diálogo de exportação.
 * @param {{tipo: string, titulo: string, idioma: string, itens?: string[], texto?: string}} conteudo
 * @param {object} [opcoes]
 * @param {{baseName: string, formato?: 'PDF'|'EPUB', generateFile: (onStep: (etapa: string) => void) => Promise<object>}} [opcoes.kit] modo "kit de estudo":
 *   baixa o PDF (ou EPUB) primeiro e depois o MP3, os dois com o mesmo nome
 */
export function openMp3Export(content, { kit } = {}) {
  let readyFile = false;
  const kitTexts = KIT_TEXTS[kit?.formato] || KIT_TEXTS.PDF;
  const prefs = settings.carregar();
  const state = {
    ...prefs.mp3,
    velocidade: prefs.mp3.velocidade || 1,
    repeticoes: prefs.mp3.repeticoes || prefs.repeticoes,
    preset: 'personalizado',
  };
  const hasItems = content.tipo !== TYPES.TEXT;
  const dialog = isDialogue(content.texto);
  const english = String(content.idioma || '').startsWith('en');
  let control = null;
  let audioUrl = null;
  let preview = null;

  /** Diálogo aberto (`openDialog`) e o seu elemento. */
  let window = null;
  let el = null;

  const generateLabel = () => (kit && !readyFile ? '📦 Gerar kit' : '🎵 Gerar MP3');

  const draw = () => {
    const segments = planejarAudio(content, {
      repeticoes: state.repeticoes,
      pauseMs: state.pauseMs,
      numbered: state.numbered,
      random: state.random,
      shadowingPause: state.shadowingPause,
    });
    const estimatedDuration = estimateDuration(segments, state.velocidade);
    const estimatedSizeMb = (estimatedDuration * 64_000) / 8 / 1024 / 1024;
    const parts = {
      message: `${content.titulo} · ${segments.length} trechos · ≈ ${formatDuration(estimatedDuration)} · MP3 ≈ ${estimatedSizeMb.toFixed(1)} MB`,
      body: html`
          ${
            kit
              ? html`<p class="campo__ajuda">${kitTexts.help} <strong>${kit.baseName}</strong>, para ficarem juntos na pasta.</p>`
              : ''
          }

          <p class="campo__ajuda">
            Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa
            cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe
            a geração e fecha os Workers. Textos longos podem levar alguns minutos.
          </p>
          <p class="campo__ajuda" id="mp3Motor">O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.</p>
          ${
            !english
              ? html`<p class="campo__ajuda campo__ajuda--aviso">A voz do MP3 fala apenas inglês; em ${LANGUAGES[content.idioma]?.nome || 'outro idioma'} a pronúncia sairá com sotaque inglês.</p>`
              : ''
          }

          <div class="campo">
            <label class="campo__rotulo" for="mp3Preset">Preset de prática</label>
            <select id="mp3Preset" class="input">
              <option value="personalizado" ${state.preset === 'personalizado' ? html`selected` : ''}>Configuração atual</option>
              <option value="corrida" ${state.preset === 'corrida' ? html`selected` : ''}>Leitura corrida</option>
              <option value="shadowing" ${state.preset === 'shadowing' ? html`selected` : ''}>Shadowing com pausa</option>
              <option value="repeticao" ${state.preset === 'repeticao' ? html`selected` : ''}>Repetição reforçada</option>
            </select>
            <p class="campo__ajuda">
              Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.
            </p>
          </div>

          <div class="grade-2 grade-2--compacta">
            <div class="campo">
              <label class="campo__rotulo" for="mp3Voz">${dialog ? 'Voz da 1ª pessoa' : 'Voz'}</label>
              <select id="mp3Voz" class="input">${voiceOptions(state.kokoroVoice)}</select>
            </div>
            ${
              dialog
                ? html`<div class="campo">
                  <label class="campo__rotulo" for="mp3Voz2">Voz da 2ª pessoa</label>
                  <select id="mp3Voz2" class="input">${voiceOptions(state.kokoroVoice2)}</select>
                </div>`
                : ''
            }
            <div class="campo">
              <label class="campo__rotulo" for="mp3Velocidade">Velocidade: <strong id="mp3VelocidadeValor">${state.velocidade}×</strong></label>
              <input type="range" id="mp3Velocidade" class="faixa" min="0.7" max="1.3" step="0.05" value="${state.velocidade}" />
            </div>
          </div>

          ${
            hasItems
              ? html`<div class="grade-2 grade-2--compacta">
                <div class="campo">
                  <label class="campo__rotulo" for="mp3Repeticoes">Repetir cada ${content.tipo === TYPES.SENTENCES ? 'frase' : 'palavra'}</label>
                  <select id="mp3Repeticoes" class="input">
                    ${[1, 2, 3].map((n) => html`<option value="${n}" ${n === state.repeticoes ? html`selected` : ''}>${n}×</option>`)}
                  </select>
                </div>
                <div class="campo">
                  <label class="campo__rotulo" for="mp3Pausa">Pausa entre itens</label>
                  <select id="mp3Pausa" class="input">
                    ${[600, 900, 1500, 2500, 4000].map((ms) => html`<option value="${ms}" ${ms === state.pauseMs ? html`selected` : ''}>${(ms / 1000).toLocaleString('pt-BR')} s${ms >= 2500 ? ' (tempo para repetir)' : ''}</option>`)}
                  </select>
                </div>
              </div>
              ${toggle({
                id: 'mp3Numerar',
                label: 'Falar o número de cada item',
                help: kitTexts.numbered,
                marked: state.numbered,
              })}
              ${toggle({
                id: 'mp3Aleatorio',
                label: 'Reproduzir em ordem aleatória',
                help: kitTexts.random,
                marked: state.random,
              })}
              ${toggle({
                id: 'mp3PausaShadowing',
                label: 'Pausa de shadowing para texto corrido',
                help: 'Amplia a pausa entre frases para repetir em voz alta.',
                marked: state.shadowingPause,
              })}`
              : ''
          }
          ${toggle({
            id: 'mp3Previa',
            label: 'Ouvir enquanto gera',
            help: 'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.',
            marked: state.playWhileGenerating,
          })}

          <div class="mp3-progresso" id="mp3Progresso" hidden>
            <div class="barra"><div class="barra__preenchimento" id="mp3Barra"></div></div>
            <p class="campo__ajuda" id="mp3Status" aria-live="polite"></p>
          </div>
          <div id="mp3Recuperacao" hidden></div>
          <div id="mp3Resultado" hidden></div>

          <div class="dialogo__acoes">
            <button type="button" class="btn btn--fantasma" id="mp3Fechar">Fechar</button>
            <button type="button" class="btn btn--primario" id="mp3Gerar">${generateLabel()}</button>
          </div>
      `,
    };
    if (window) {
      window.update(parts);
      return;
    }
    window = openDialog({
      titulo: kit ? kitTexts.titulo : '🎵 Exportar áudio (MP3)',
      titleId: 'mp3Titulo',
      wide: true,
      ...parts,
      bind(dialog) {
        el = dialog;
        bind();
      },
      onClose() {
        control?.abort();
        stopPreview();
        if (audioUrl) URL.revokeObjectURL(audioUrl);
      },
    });
  };

  const bind = () => {
    const markCustom = () => {
      state.preset = 'personalizado';
      $('#mp3Preset', el).value = state.preset;
    };
    $('#mp3Preset', el)?.addEventListener('change', (e) => {
      const presets = {
        corrida: {
          velocidade: 1,
          repeticoes: 1,
          pauseMs: 600,
          random: true,
          shadowingPause: false,
        },
        shadowing: {
          velocidade: 0.85,
          repeticoes: 1,
          pauseMs: 2500,
          random: true,
          shadowingPause: true,
        },
        repeticao: {
          velocidade: 0.9,
          repeticoes: 3,
          pauseMs: 1500,
          random: true,
          shadowingPause: false,
        },
      };
      if (!presets[e.target.value]) return;
      state.preset = e.target.value;
      Object.assign(state, presets[state.preset]);
      settings.setMp3(presets[state.preset]);
      draw();
    });
    $('#mp3Voz', el)?.addEventListener('change', (e) => {
      state.kokoroVoice = e.target.value;
      settings.setMp3({ kokoroVoice: e.target.value });
    });
    $('#mp3Voz2', el)?.addEventListener('change', (e) => {
      state.kokoroVoice2 = e.target.value;
      settings.setMp3({ kokoroVoice2: e.target.value });
    });
    $('#mp3Velocidade', el)?.addEventListener('input', (e) => {
      state.velocidade = Number(e.target.value);
      state.preset = 'personalizado';
      $('#mp3Preset', el).value = state.preset;
      settings.setMp3({ velocidade: state.velocidade });
      $('#mp3VelocidadeValor', el).textContent = `${state.velocidade}×`;
    });
    $('#mp3Repeticoes', el)?.addEventListener('change', (e) => {
      state.repeticoes = Number(e.target.value);
      markCustom();
      settings.setMp3({ repeticoes: state.repeticoes });
      draw();
    });
    $('#mp3Pausa', el)?.addEventListener('change', (e) => {
      state.pauseMs = Number(e.target.value);
      markCustom();
      settings.setMp3({ pauseMs: state.pauseMs });
      draw();
    });
    $('#mp3Numerar', el)?.addEventListener('change', (e) => {
      state.numbered = e.target.checked;
      settings.setMp3({ numbered: state.numbered });
      draw();
    });
    $('#mp3Aleatorio', el)?.addEventListener('change', (e) => {
      state.random = e.target.checked;
      markCustom();
      settings.setMp3({ random: state.random });
      draw();
    });
    $('#mp3PausaShadowing', el)?.addEventListener('change', (e) => {
      state.shadowingPause = e.target.checked;
      settings.setMp3({ shadowingPause: state.shadowingPause });
      draw();
    });
    $('#mp3Previa', el)?.addEventListener('change', (e) => {
      state.playWhileGenerating = e.target.checked;
      settings.setMp3({ playWhileGenerating: state.playWhileGenerating });
      if (!state.playWhileGenerating) stopPreview();
    });
    $('#mp3Fechar', el).addEventListener('click', () => window.fechar());
    // Sem o evento: `gerar` recebe o dispositivo (WebGPU ou WASM), e o Worker não clona um evento.
    $('#mp3Gerar', el).addEventListener('click', () => generate());
  };

  const showProgress = ({ phase, atual: current, total, progresso: progress, device }) => {
    const bar = $('#mp3Barra', el);
    const status = $('#mp3Status', el);
    if (!bar) return;
    if (phase === 'carregando') {
      bar.style.width = `${Math.round((progress || 0) * 100)}%`;
      status.textContent = progress
        ? `Preparando a voz… ${Math.round(progress * 100)}%`
        : 'Preparando a voz…';
    } else if (phase === 'gerando') {
      bar.style.width = `${Math.round((current / total) * 100)}%`;
      status.textContent = `Gerando trecho ${current} de ${total}…`;
    } else if (phase === 'motor') {
      $('#mp3Motor', el).textContent =
        `Motor selecionado: ${device === 'webgpu' ? 'WebGPU' : 'WASM'}. A síntese, preparação e codificação ocorrem em Workers.`;
      status.textContent = 'Modelo pronto; gerando o áudio…';
    } else {
      status.textContent = 'Montando o arquivo MP3…';
    }
  };

  const stopPreview = () => {
    preview?.parar();
    preview = null;
  };

  const generate = async (device) => {
    const button = $('#mp3Gerar', el);
    if (control) {
      control.abort();
      return;
    }
    const recovery = $('#mp3Recuperacao', el);
    recovery.hidden = true;
    render(recovery, html``);
    control = new AbortController();
    button.textContent = '✕ Cancelar';
    el.querySelectorAll('select, input:not(#mp3Previa)').forEach((c) => (c.disabled = true));
    $('#mp3Progresso', el).hidden = false;
    $('#mp3Resultado', el).hidden = true;
    // O áudio só pode começar a partir de um clique, então a prévia é criada aqui.
    stopPreview();
    if (state.playWhileGenerating) preview = new PlayWhileGenerating();
    let engine;
    try {
      if (kit && !readyFile) {
        $('#mp3Status', el).textContent = kitTexts.gerando;
        // A voz (10–30 s para carregar) é preparada enquanto o PDF/EPUB é gerado.
        createEngine()
          .carregar()
          .catch(() => {}); // o erro, se houver, aparece de novo em generateMp3
        await kit.generateFile((step) => {
          $('#mp3Status', el).textContent =
            step === 'Traduzindo…' ? kitTexts.translating : kitTexts.gerando;
        });
        readyFile = true; // se o MP3 for cancelado, tentar de novo não repete o arquivo
      }
      engine = device ? createEngine({ device }) : createEngine();
      const result = await generateMp3(content, {
        motor: engine,
        vozes: [state.kokoroVoice, state.kokoroVoice2],
        velocidade: state.velocidade,
        repeticoes: state.repeticoes,
        pauseMs: state.pauseMs,
        numbered: state.numbered,
        random: state.random,
        shadowingPause: state.shadowingPause,
        onProgress: showProgress,
        onPassage: (pcm, rate, pauseMs) => preview?.adicionar(pcm, rate, pauseMs),
        signal: control.signal,
      });
      if (kit) result.nome = `${kit.baseName}.mp3`;
      downloadFile(result.blob, result.nome);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(result.blob);
      const area = $('#mp3Resultado', el);
      const pauses = result.pauses;
      render(
        area,
        html`<p class="campo__ajuda">✅ ${result.nome} · ${formatDuration(result.duration)} · ${(result.blob.size / 1024 / 1024).toFixed(1)} MB</p>
          <audio controls src="${audioUrl}" class="mp3-player"></audio>
          ${
            pauses
              ? html`<details class="campo__ajuda">
                <summary>Desempenho desta geração (medido apenas nesta página)</summary>
                <p>Modelo ${pauses.modelState}: ${(pauses.modelLoadMs / 1000).toFixed(1)} s ·
                  síntese ${(pauses.synthesisMs / 1000).toFixed(1)} s ·
                  preparação ${(pauses.postProcessingMs / 1000).toFixed(1)} s ·
                  codificação ${(pauses.encodingMs / 1000).toFixed(1)} s ·
                  total ${(pauses.totalMs / 1000).toFixed(1)} s.</p>
              </details>`
              : ''
          }`
      );
      area.hidden = false;
      // Ao tocar o arquivo pronto, a prévia (se ainda estiver tocando) para.
      $('audio', area).addEventListener('play', stopPreview);
      $('#mp3Progresso', el).hidden = true;
      toast.sucesso(kit ? kitTexts.pronto : 'Áudio MP3 gerado.');
    } catch (error) {
      stopPreview();
      const progress = $('#mp3Progresso', el);
      if (error?.name === 'AbortError') {
        progress.hidden = true;
      } else {
        progress.hidden = false;
        $('#mp3Status', el).textContent = error.message || 'Não foi possível gerar o áudio.';
        console.error(error);
        toast.erro(error.message || 'Não foi possível gerar o áudio.');
        if (engine?.webgpuLoadFailure) {
          render(
            recovery,
            html`<p class="campo__ajuda" role="alert">
              O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar
              o motor ou as vozes escolhidas.
            </p>
            <button type="button" class="btn btn--secundario" id="mp3TentarWasm">
              Tentar novamente com WASM
            </button>`
          );
          recovery.hidden = false;
          $('#mp3TentarWasm', recovery).addEventListener('click', () => generate('wasm'), {
            once: true,
          });
        }
      }
    } finally {
      control = null;
      button.textContent = generateLabel();
      el.querySelectorAll('select, input').forEach((c) => (c.disabled = false));
    }
  };

  draw();
}
