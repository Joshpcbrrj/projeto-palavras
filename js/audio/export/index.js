/**
 * Exportação de áudio em MP3: planeja os trechos, sintetiza cada um com o motor
 * escolhido e junta tudo, com pausas, em um único arquivo.
 */

import { fileTimestamp, slug } from '../../core/utils.js';
import { TYPES } from '../../config.js';
import { KokoroEngine } from './engines.js';
import { DEFAULT_SAMPLE_RATE } from './mp3.js';
import { planejarAudio } from './plan.js';
import { addId3Metadata } from './id3.js';
import { Mp3WorkerClient } from './mp3-worker-client.js';

let kokoroCompartilhado = null;

/**
 * Áudio já sintetizado nesta sessão (voz|velocidade|texto → amostras prontas).
 * Gerar de novo com outra pausa, ou o kit depois do MP3, reaproveita tudo.
 * Limite de ≈ 40 MB (cerca de 7 minutos de voz).
 */
const LIMITE_CACHE_AMOSTRAS = 10_000_000;
const cacheSessao = new Map();
let amostrasEmCache = 0;

function guardarNoCache(chave, amostras) {
  if (amostras.length > LIMITE_CACHE_AMOSTRAS) return;
  const anterior = cacheSessao.get(chave);
  if (anterior) amostrasEmCache -= anterior.length;
  cacheSessao.set(chave, amostras);
  amostrasEmCache += amostras.length;
  for (const [antiga, valor] of cacheSessao) {
    if (amostrasEmCache <= LIMITE_CACHE_AMOSTRAS) break;
    cacheSessao.delete(antiga);
    amostrasEmCache -= valor.length;
  }
}

/** Somente para testes. */
export function _clearAudioCache() {
  cacheSessao.clear();
  amostrasEmCache = 0;
}

/** Motor de voz compartilhado (o modelo é carregado uma vez por sessão). */
export function createEngine({ dispositivo } = {}) {
  if (kokoroCompartilhado?.destruido) kokoroCompartilhado = null;
  if (dispositivo) {
    kokoroCompartilhado?.destruir();
    kokoroCompartilhado = new KokoroEngine({ dispositivo });
    return kokoroCompartilhado;
  }
  kokoroCompartilhado ??= new KokoroEngine();
  return kokoroCompartilhado;
}

/** O padrão do nome é o mesmo do PDF, para agrupar os arquivos do mesmo material. */
export function mp3FileName(conteudo, data = new Date()) {
  const prefixo =
    {
      [TYPES.PALAVRAS]: 'palavras',
      [TYPES.FRASES]: 'frases',
      [TYPES.TEXTO]: 'texto',
    }[conteudo?.tipo] || 'audio';
  return `${prefixo}_${slug(conteudo?.titulo || 'audio', 30)}_${fileTimestamp(data)}.mp3`;
}

/**
 * Gera o MP3.
 * @param {object} conteudo { tipo, itens?, texto?, titulo }
 * @param {object} opcoes
 * @param {object} opcoes.motor instância com carregar() e sintetizar()
 * @param {string[]} opcoes.vozes [voz principal, segunda voz para diálogos]
 * @param {number} [opcoes.velocidade]
 * @param {number} [opcoes.repeticoes]
 * @param {number} [opcoes.pausaMs]
 * @param {boolean} [opcoes.numerar] falar o número de cada item
 * @param {boolean} [opcoes.aleatorio] embaralhar a ordem das palavras/frases
 * @param {boolean} [opcoes.pausaShadowing] usar pausa para repetir texto frase a frase
 * @param {(info: {fase: string, atual?: number, total?: number, progresso?: number}) => void} [opcoes.aoProgresso]
 * @param {(pcm: Float32Array, taxa: number, pausaMs: number) => void} [opcoes.aoTrecho] recebe cada
 *   trecho assim que fica pronto (para ouvir enquanto o MP3 é gerado)
 * @param {AbortSignal} [opcoes.signal]
 * @returns {Promise<{blob: Blob, nome: string, duracao: number, trechos: number}>}
 */
export async function generateMp3(
  conteudo,
  {
    motor,
    vozes,
    velocidade = 1,
    repeticoes = 1,
    pausaMs = 900,
    numerar = false,
    aleatorio = false,
    pausaShadowing = false,
    aoProgresso,
    aoTrecho,
    signal,
  }
) {
  const segmentos = planejarAudio(conteudo, {
    repeticoes,
    pausaMs,
    numerar,
    aleatorio,
    pausaShadowing,
  });
  if (!segmentos.length) throw new Error('Não há conteúdo para gerar o áudio.');

  const agora = () => globalThis.performance?.now?.() ?? Date.now();
  const inicioTotal = agora();
  const modeloQuente = Boolean(motor.carregado);
  const tempos = {
    carregamentoModeloMs: 0,
    sinteseMs: 0,
    posProcessamentoMs: 0,
    codificacaoMs: 0,
  };
  aoProgresso?.({ fase: 'carregando', progresso: 0 });
  const inicioModelo = agora();
  await motor.carregar((progresso) => aoProgresso?.({ fase: 'carregando', progresso }), signal);
  tempos.carregamentoModeloMs = agora() - inicioModelo;
  aoProgresso?.({ fase: 'motor', dispositivo: motor.dispositivo });
  if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');

  const mp3 = new Mp3WorkerClient({ signal });
  try {
    const inicioEncoder = agora();
    await mp3.carregar(DEFAULT_SAMPLE_RATE);
    tempos.codificacaoMs += agora() - inicioEncoder;
    tempos.codificacaoMs += await mp3.silencio(300);

    for (const [i, segmento] of segmentos.entries()) {
      if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');
      aoProgresso?.({ fase: 'gerando', atual: i + 1, total: segmentos.length });
      const voz = vozes[segmento.voz] || vozes[0];
      const chave = `${voz}|${velocidade}|${segmento.texto}`;
      let amostras = cacheSessao.get(chave);
      if (!amostras) {
        const inicioSintese = agora();
        const { pcm, taxa } = await motor.sintetizar(segmento.texto, {
          voz,
          velocidade,
          signal,
        });
        tempos.sinteseMs += agora() - inicioSintese;
        const resultado = await mp3.preparar(pcm, taxa, DEFAULT_SAMPLE_RATE);
        amostras = resultado.amostras;
        tempos.posProcessamentoMs += resultado.duracaoMs;
        guardarNoCache(chave, amostras);
      }
      tempos.codificacaoMs += await mp3.adicionar(amostras);
      tempos.codificacaoMs += await mp3.silencio(segmento.pausaDepoisMs);
      aoTrecho?.(amostras, DEFAULT_SAMPLE_RATE, segmento.pausaDepoisMs);
    }

    aoProgresso?.({ fase: 'finalizando' });
    const inicioFinal = agora();
    const arquivoMp3 = await mp3.finalizar();
    const blob = addId3Metadata(arquivoMp3.blob, conteudo);
    tempos.codificacaoMs += agora() - inicioFinal;
    return {
      blob,
      nome: mp3FileName(conteudo),
      duracao: arquivoMp3.duracao,
      trechos: segmentos.length,
      tempos: {
        estadoModelo: modeloQuente ? 'quente' : 'frio',
        ...Object.fromEntries(
          Object.entries(tempos).map(([nome, valor]) => [nome, Math.round(valor)])
        ),
        totalMs: Math.round(agora() - inicioTotal),
      },
    };
  } finally {
    mp3.destruir();
  }
}
