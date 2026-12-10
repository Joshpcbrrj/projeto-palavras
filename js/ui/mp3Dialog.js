/**
 * Diálogo de exportação de áudio MP3 (palavras, frases ou textos).
 */

import { IDIOMAS, TIPOS, VOZES_KOKORO } from '../config.js';
import { $, baixarArquivo, html, render } from '../core/dom.js';
import { formatarDuracao } from '../core/utils.js';
import { criarMotor, gerarMp3 } from '../audio/export/index.js';
import { ehDialogo, estimarDuracao, planejarAudio } from '../audio/export/plan.js';
import { OuvirEnquantoGera } from '../audio/export/preview.js';
import { settings } from '../services/settings.js';
import { alternador } from './components.js';
import { abrirDialogo } from './dialog.js';
import { toast } from './toast.js';

function opcoesVoz(selecionada) {
  return VOZES_KOKORO.map(
    (v) =>
      html`<option value="${v.id}" ${v.id === selecionada ? html`selected` : ''}>${v.nome}</option>`
  );
}

/**
 * Textos do kit de estudo para cada formato do arquivo que acompanha o MP3.
 * Sem kit, a numeração se refere ao PDF, como antes.
 */
const TEXTOS_KIT = {
  PDF: {
    titulo: '📦 Kit de estudo (PDF + MP3)',
    ajuda: 'Baixa o PDF na hora e, em seguida, o MP3 — os dois com o nome',
    gerando: 'Gerando o PDF e preparando a voz…',
    traduzindo: 'Traduzindo para o PDF e preparando a voz…',
    pronto: 'Kit de estudo pronto: PDF e MP3 baixados.',
    numerar: '“Number 3… window” — para acompanhar o áudio na lista do PDF.',
    aleatorio: 'A numeração falada continua correspondendo à posição no PDF.',
  },
  EPUB: {
    titulo: '📦 Kit de estudo (EPUB + MP3)',
    ajuda: 'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome',
    gerando: 'Gerando o EPUB e preparando a voz…',
    traduzindo: 'Traduzindo para o EPUB e preparando a voz…',
    pronto: 'Kit de estudo pronto: EPUB e MP3 baixados.',
    numerar: '“Number 3… window” — para acompanhar o áudio na lista do EPUB.',
    aleatorio: 'A numeração falada continua correspondendo à posição no EPUB.',
  },
};

/**
 * Abre o diálogo de exportação.
 * @param {{tipo: string, titulo: string, idioma: string, itens?: string[], texto?: string}} conteudo
 * @param {object} [opcoes]
 * @param {{nomeBase: string, formato?: 'PDF'|'EPUB', gerarArquivo: (aoEtapa: (etapa: string) => void) => Promise<object>}} [opcoes.kit] modo "kit de estudo":
 *   baixa o PDF (ou EPUB) primeiro e depois o MP3, os dois com o mesmo nome
 */
export function abrirExportacaoMp3(conteudo, { kit } = {}) {
  let arquivoPronto = false;
  const textosKit = TEXTOS_KIT[kit?.formato] || TEXTOS_KIT.PDF;
  const prefs = settings.carregar();
  const estado = {
    ...prefs.mp3,
    velocidade: prefs.mp3.velocidade || 1,
    repeticoes: prefs.mp3.repeticoes || prefs.repeticoes,
    preset: 'personalizado',
  };
  const temItens = conteudo.tipo !== TIPOS.TEXTO;
  const dialogo = ehDialogo(conteudo.texto);
  const ingles = String(conteudo.idioma || '').startsWith('en');
  let controle = null;
  let urlAudio = null;
  let previa = null;

  /** Diálogo aberto (`abrirDialogo`) e o seu elemento. */
  let janela = null;
  let el = null;

  const rotuloGerar = () => (kit && !arquivoPronto ? '📦 Gerar kit' : '🎵 Gerar MP3');

  const desenhar = () => {
    const segmentos = planejarAudio(conteudo, {
      repeticoes: estado.repeticoes,
      pausaMs: estado.pausaMs,
      numerar: estado.numerar,
      aleatorio: estado.aleatorio,
      pausaShadowing: estado.pausaShadowing,
    });
    const duracaoEstimada = estimarDuracao(segmentos, estado.velocidade);
    const tamanhoEstimadoMb = (duracaoEstimada * 64_000) / 8 / 1024 / 1024;
    const partes = {
      mensagem: `${conteudo.titulo} · ${segmentos.length} trechos · ≈ ${formatarDuracao(duracaoEstimada)} · MP3 ≈ ${tamanhoEstimadoMb.toFixed(1)} MB`,
      corpo: html`
          ${
            kit
              ? html`<p class="campo__ajuda">${textosKit.ajuda} <strong>${kit.nomeBase}</strong>, para ficarem juntos na pasta.</p>`
              : ''
          }

          <p class="campo__ajuda">
            Voz neural Kokoro, gerada no seu navegador sem custo. Na primeira vez, o modelo baixa
            cerca de 90 a 330 MB. Ao clicar em Gerar você confirma o download; cancelar interrompe
            a geração e fecha os Workers. Textos longos podem levar alguns minutos.
          </p>
          <p class="campo__ajuda" id="mp3Motor">O app escolherá WebGPU quando disponível; caso contrário, usará WASM. Se o carregamento via WebGPU falhar, você poderá tentar novamente com WASM.</p>
          ${
            !ingles
              ? html`<p class="campo__ajuda campo__ajuda--aviso">A voz do MP3 fala apenas inglês; em ${IDIOMAS[conteudo.idioma]?.nome || 'outro idioma'} a pronúncia sairá com sotaque inglês.</p>`
              : ''
          }

          <div class="campo">
            <label class="campo__rotulo" for="mp3Preset">Preset de prática</label>
            <select id="mp3Preset" class="input">
              <option value="personalizado" ${estado.preset === 'personalizado' ? html`selected` : ''}>Configuração atual</option>
              <option value="corrida" ${estado.preset === 'corrida' ? html`selected` : ''}>Leitura corrida</option>
              <option value="shadowing" ${estado.preset === 'shadowing' ? html`selected` : ''}>Shadowing com pausa</option>
              <option value="repeticao" ${estado.preset === 'repeticao' ? html`selected` : ''}>Repetição reforçada</option>
            </select>
            <p class="campo__ajuda">
              Ajusta velocidade, repetições, pausas e ordem. Os controles abaixo continuam editáveis.
            </p>
          </div>

          <div class="grade-2 grade-2--compacta">
            <div class="campo">
              <label class="campo__rotulo" for="mp3Voz">${dialogo ? 'Voz da 1ª pessoa' : 'Voz'}</label>
              <select id="mp3Voz" class="input">${opcoesVoz(estado.vozKokoro)}</select>
            </div>
            ${
              dialogo
                ? html`<div class="campo">
                  <label class="campo__rotulo" for="mp3Voz2">Voz da 2ª pessoa</label>
                  <select id="mp3Voz2" class="input">${opcoesVoz(estado.vozKokoro2)}</select>
                </div>`
                : ''
            }
            <div class="campo">
              <label class="campo__rotulo" for="mp3Velocidade">Velocidade: <strong id="mp3VelocidadeValor">${estado.velocidade}×</strong></label>
              <input type="range" id="mp3Velocidade" class="faixa" min="0.7" max="1.3" step="0.05" value="${estado.velocidade}" />
            </div>
          </div>

          ${
            temItens
              ? html`<div class="grade-2 grade-2--compacta">
                <div class="campo">
                  <label class="campo__rotulo" for="mp3Repeticoes">Repetir cada ${conteudo.tipo === TIPOS.FRASES ? 'frase' : 'palavra'}</label>
                  <select id="mp3Repeticoes" class="input">
                    ${[1, 2, 3].map((n) => html`<option value="${n}" ${n === estado.repeticoes ? html`selected` : ''}>${n}×</option>`)}
                  </select>
                </div>
                <div class="campo">
                  <label class="campo__rotulo" for="mp3Pausa">Pausa entre itens</label>
                  <select id="mp3Pausa" class="input">
                    ${[600, 900, 1500, 2500, 4000].map((ms) => html`<option value="${ms}" ${ms === estado.pausaMs ? html`selected` : ''}>${(ms / 1000).toLocaleString('pt-BR')} s${ms >= 2500 ? ' (tempo para repetir)' : ''}</option>`)}
                  </select>
                </div>
              </div>
              ${alternador({
                id: 'mp3Numerar',
                rotulo: 'Falar o número de cada item',
                ajuda: textosKit.numerar,
                marcado: estado.numerar,
              })}
              ${alternador({
                id: 'mp3Aleatorio',
                rotulo: 'Reproduzir em ordem aleatória',
                ajuda: textosKit.aleatorio,
                marcado: estado.aleatorio,
              })}
              ${alternador({
                id: 'mp3PausaShadowing',
                rotulo: 'Pausa de shadowing para texto corrido',
                ajuda: 'Amplia a pausa entre frases para repetir em voz alta.',
                marcado: estado.pausaShadowing,
              })}`
              : ''
          }
          ${alternador({
            id: 'mp3Previa',
            rotulo: 'Ouvir enquanto gera',
            ajuda: 'Começa a tocar o áudio assim que os primeiros trechos ficam prontos.',
            marcado: estado.ouvirAoGerar,
          })}

          <div class="mp3-progresso" id="mp3Progresso" hidden>
            <div class="barra"><div class="barra__preenchimento" id="mp3Barra"></div></div>
            <p class="campo__ajuda" id="mp3Status" aria-live="polite"></p>
          </div>
          <div id="mp3Recuperacao" hidden></div>
          <div id="mp3Resultado" hidden></div>

          <div class="dialogo__acoes">
            <button type="button" class="btn btn--fantasma" id="mp3Fechar">Fechar</button>
            <button type="button" class="btn btn--primario" id="mp3Gerar">${rotuloGerar()}</button>
          </div>
      `,
    };
    if (janela) {
      janela.atualizar(partes);
      return;
    }
    janela = abrirDialogo({
      titulo: kit ? textosKit.titulo : '🎵 Exportar áudio (MP3)',
      idTitulo: 'mp3Titulo',
      largo: true,
      ...partes,
      ligar(dialogo) {
        el = dialogo;
        ligar();
      },
      aoFechar() {
        controle?.abort();
        pararPrevia();
        if (urlAudio) URL.revokeObjectURL(urlAudio);
      },
    });
  };

  const ligar = () => {
    const marcarPersonalizado = () => {
      estado.preset = 'personalizado';
      $('#mp3Preset', el).value = estado.preset;
    };
    $('#mp3Preset', el)?.addEventListener('change', (e) => {
      const presets = {
        corrida: {
          velocidade: 1,
          repeticoes: 1,
          pausaMs: 600,
          aleatorio: true,
          pausaShadowing: false,
        },
        shadowing: {
          velocidade: 0.85,
          repeticoes: 1,
          pausaMs: 2500,
          aleatorio: true,
          pausaShadowing: true,
        },
        repeticao: {
          velocidade: 0.9,
          repeticoes: 3,
          pausaMs: 1500,
          aleatorio: true,
          pausaShadowing: false,
        },
      };
      if (!presets[e.target.value]) return;
      estado.preset = e.target.value;
      Object.assign(estado, presets[estado.preset]);
      settings.setMp3(presets[estado.preset]);
      desenhar();
    });
    $('#mp3Voz', el)?.addEventListener('change', (e) => {
      estado.vozKokoro = e.target.value;
      settings.setMp3({ vozKokoro: e.target.value });
    });
    $('#mp3Voz2', el)?.addEventListener('change', (e) => {
      estado.vozKokoro2 = e.target.value;
      settings.setMp3({ vozKokoro2: e.target.value });
    });
    $('#mp3Velocidade', el)?.addEventListener('input', (e) => {
      estado.velocidade = Number(e.target.value);
      estado.preset = 'personalizado';
      $('#mp3Preset', el).value = estado.preset;
      settings.setMp3({ velocidade: estado.velocidade });
      $('#mp3VelocidadeValor', el).textContent = `${estado.velocidade}×`;
    });
    $('#mp3Repeticoes', el)?.addEventListener('change', (e) => {
      estado.repeticoes = Number(e.target.value);
      marcarPersonalizado();
      settings.setMp3({ repeticoes: estado.repeticoes });
      desenhar();
    });
    $('#mp3Pausa', el)?.addEventListener('change', (e) => {
      estado.pausaMs = Number(e.target.value);
      marcarPersonalizado();
      settings.setMp3({ pausaMs: estado.pausaMs });
      desenhar();
    });
    $('#mp3Numerar', el)?.addEventListener('change', (e) => {
      estado.numerar = e.target.checked;
      settings.setMp3({ numerar: estado.numerar });
      desenhar();
    });
    $('#mp3Aleatorio', el)?.addEventListener('change', (e) => {
      estado.aleatorio = e.target.checked;
      marcarPersonalizado();
      settings.setMp3({ aleatorio: estado.aleatorio });
      desenhar();
    });
    $('#mp3PausaShadowing', el)?.addEventListener('change', (e) => {
      estado.pausaShadowing = e.target.checked;
      settings.setMp3({ pausaShadowing: estado.pausaShadowing });
      desenhar();
    });
    $('#mp3Previa', el)?.addEventListener('change', (e) => {
      estado.ouvirAoGerar = e.target.checked;
      settings.setMp3({ ouvirAoGerar: estado.ouvirAoGerar });
      if (!estado.ouvirAoGerar) pararPrevia();
    });
    $('#mp3Fechar', el).addEventListener('click', () => janela.fechar());
    // Sem o evento: `gerar` recebe o dispositivo (WebGPU ou WASM), e o Worker não clona um evento.
    $('#mp3Gerar', el).addEventListener('click', () => gerar());
  };

  const mostrarProgresso = ({ fase, atual, total, progresso, dispositivo }) => {
    const barra = $('#mp3Barra', el);
    const status = $('#mp3Status', el);
    if (!barra) return;
    if (fase === 'carregando') {
      barra.style.width = `${Math.round((progresso || 0) * 100)}%`;
      status.textContent = progresso
        ? `Preparando a voz… ${Math.round(progresso * 100)}%`
        : 'Preparando a voz…';
    } else if (fase === 'gerando') {
      barra.style.width = `${Math.round((atual / total) * 100)}%`;
      status.textContent = `Gerando trecho ${atual} de ${total}…`;
    } else if (fase === 'motor') {
      $('#mp3Motor', el).textContent =
        `Motor selecionado: ${dispositivo === 'webgpu' ? 'WebGPU' : 'WASM'}. A síntese, preparação e codificação ocorrem em Workers.`;
      status.textContent = 'Modelo pronto; gerando o áudio…';
    } else {
      status.textContent = 'Montando o arquivo MP3…';
    }
  };

  const pararPrevia = () => {
    previa?.parar();
    previa = null;
  };

  const gerar = async (dispositivo) => {
    const botao = $('#mp3Gerar', el);
    if (controle) {
      controle.abort();
      return;
    }
    const recuperacao = $('#mp3Recuperacao', el);
    recuperacao.hidden = true;
    render(recuperacao, html``);
    controle = new AbortController();
    botao.textContent = '✕ Cancelar';
    el.querySelectorAll('select, input:not(#mp3Previa)').forEach((c) => (c.disabled = true));
    $('#mp3Progresso', el).hidden = false;
    $('#mp3Resultado', el).hidden = true;
    // O áudio só pode começar a partir de um clique, então a prévia é criada aqui.
    pararPrevia();
    if (estado.ouvirAoGerar) previa = new OuvirEnquantoGera();
    let motor;
    try {
      if (kit && !arquivoPronto) {
        $('#mp3Status', el).textContent = textosKit.gerando;
        // A voz (10–30 s para carregar) é preparada enquanto o PDF/EPUB é gerado.
        criarMotor()
          .carregar()
          .catch(() => {}); // o erro, se houver, aparece de novo em gerarMp3
        await kit.gerarArquivo((etapa) => {
          $('#mp3Status', el).textContent =
            etapa === 'Traduzindo…' ? textosKit.traduzindo : textosKit.gerando;
        });
        arquivoPronto = true; // se o MP3 for cancelado, tentar de novo não repete o arquivo
      }
      motor = dispositivo ? criarMotor({ dispositivo }) : criarMotor();
      const resultado = await gerarMp3(conteudo, {
        motor,
        vozes: [estado.vozKokoro, estado.vozKokoro2],
        velocidade: estado.velocidade,
        repeticoes: estado.repeticoes,
        pausaMs: estado.pausaMs,
        numerar: estado.numerar,
        aleatorio: estado.aleatorio,
        pausaShadowing: estado.pausaShadowing,
        aoProgresso: mostrarProgresso,
        aoTrecho: (pcm, taxa, pausaMs) => previa?.adicionar(pcm, taxa, pausaMs),
        signal: controle.signal,
      });
      if (kit) resultado.nome = `${kit.nomeBase}.mp3`;
      baixarArquivo(resultado.blob, resultado.nome);
      if (urlAudio) URL.revokeObjectURL(urlAudio);
      urlAudio = URL.createObjectURL(resultado.blob);
      const area = $('#mp3Resultado', el);
      const tempos = resultado.tempos;
      render(
        area,
        html`<p class="campo__ajuda">✅ ${resultado.nome} · ${formatarDuracao(resultado.duracao)} · ${(resultado.blob.size / 1024 / 1024).toFixed(1)} MB</p>
          <audio controls src="${urlAudio}" class="mp3-player"></audio>
          ${
            tempos
              ? html`<details class="campo__ajuda">
                <summary>Desempenho desta geração (medido apenas nesta página)</summary>
                <p>Modelo ${tempos.estadoModelo}: ${(tempos.carregamentoModeloMs / 1000).toFixed(1)} s ·
                  síntese ${(tempos.sinteseMs / 1000).toFixed(1)} s ·
                  preparação ${(tempos.posProcessamentoMs / 1000).toFixed(1)} s ·
                  codificação ${(tempos.codificacaoMs / 1000).toFixed(1)} s ·
                  total ${(tempos.totalMs / 1000).toFixed(1)} s.</p>
              </details>`
              : ''
          }`
      );
      area.hidden = false;
      // Ao tocar o arquivo pronto, a prévia (se ainda estiver tocando) para.
      $('audio', area).addEventListener('play', pararPrevia);
      $('#mp3Progresso', el).hidden = true;
      toast.sucesso(kit ? textosKit.pronto : 'Áudio MP3 gerado.');
    } catch (erro) {
      pararPrevia();
      const progresso = $('#mp3Progresso', el);
      if (erro?.name === 'AbortError') {
        progresso.hidden = true;
      } else {
        progresso.hidden = false;
        $('#mp3Status', el).textContent = erro.message || 'Não foi possível gerar o áudio.';
        console.error(erro);
        toast.erro(erro.message || 'Não foi possível gerar o áudio.');
        if (motor?.falhaCarregamentoWebgpu) {
          render(
            recuperacao,
            html`<p class="campo__ajuda" role="alert">
              O carregamento com WebGPU falhou. Você pode tentar novamente usando WASM, sem alterar
              o motor ou as vozes escolhidas.
            </p>
            <button type="button" class="btn btn--secundario" id="mp3TentarWasm">
              Tentar novamente com WASM
            </button>`
          );
          recuperacao.hidden = false;
          $('#mp3TentarWasm', recuperacao).addEventListener('click', () => gerar('wasm'), {
            once: true,
          });
        }
      }
    } finally {
      controle = null;
      botao.textContent = rotuloGerar();
      el.querySelectorAll('select, input').forEach((c) => (c.disabled = false));
    }
  };

  desenhar();
}
