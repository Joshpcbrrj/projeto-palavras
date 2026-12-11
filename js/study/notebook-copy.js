/**
 * Cópia do Caderno dentro do PDF e do EPUB (fase P10, Decisão 11).
 *
 * O JSON é o arquivo principal do Caderno. O PDF e o EPUB saem de um de dois jeitos:
 * - **leve** (recomendado, baixado junto com o JSON): sem a cópia dos dados, só com a
 *   identificação (id do Caderno, `versaoConteudo` e data de geração), para o app
 *   reconhecer o arquivo e pedir o JSON correspondente;
 * - **completo** (só o Caderno): com a cópia do JSON compactada e a soma de verificação
 *   SHA-256 do JSON. No PDF, a cópia vai compactada (deflate) e em base64 nas propriedades;
 *   no EPUB, vai como arquivo `OEBPS/caderno.json`, que o próprio ZIP compacta.
 *
 * O marcador fica nas propriedades do PDF (Keywords) e no OPF do EPUB (`ap:caderno`):
 *
 *   aprendendo-palavras:caderno:v1:leve:<id>:<versaoConteudo>:<AAAA-MM-DD>
 *   aprendendo-palavras:caderno:v1:completo:<id>:<versaoConteudo>:<AAAA-MM-DD>:<sha256>[:<base64>]
 *
 * A identificação também sai como texto visível no painel de estudo (`textoIdentificacao`),
 * só com caracteres latinos, para continuar texto no PDF em qualquer idioma da interface.
 * Sem compatibilidade com outras versões: um marcador de outra versão é recusado.
 * Formato descrito em `docs/FORMATO-CADERNO.md`.
 */

import { APP } from '../config.js';
import { dataISO } from '../core/utils.js';
import {
  ErroCaderno,
  MENSAGENS_CADERNO,
  TAMANHO_MAXIMO_CADERNO,
  VERSAO_CADERNO,
  jsonCompactoCaderno,
  validarCaderno,
} from './notebook.js';

export const MODOS_CADERNO = Object.freeze({ LEVE: 'leve', COMPLETO: 'completo' });

/** Início do marcador do Caderno. Diferente do marcador dos materiais avulsos. */
export const MARCADOR_CADERNO = `${APP.id}:caderno:v${VERSAO_CADERNO}:`;
const MARCADOR_QUALQUER_VERSAO = new RegExp(
  String.raw`${APP.id}:caderno:v(\d+):([A-Za-z0-9+/=:._-]*)`
);
const CONTEUDO_MARCADOR =
  /^(leve|completo):([A-Za-z0-9._-]{1,100}):([1-9]\d{0,8}):(\d{4}-\d{2}-\d{2})(?::([0-9a-f]{64})(?::([A-Za-z0-9+/=]*))?)?$/;

/**
 * Identificação visível no painel do PDF e do EPUB (Prompt 10). Sem rótulo traduzido e só
 * com caracteres latinos:
 * `aprendendo-palavras · <id> · v<versão> · <AAAA-MM-DD> · <leve|completo>`.
 * O Prompt 11 usa este texto para reconhecer um Caderno cuja cópia embutida se perdeu: o
 * modo diz se havia cópia (completo) ou não (leve). Sem o modo, conta como completo.
 */
export const IDENTIFICACAO_VISIVEL = new RegExp(
  String.raw`${APP.id} · ([A-Za-z0-9._-]{1,100}) · v([1-9]\d{0,8}) · (\d{4}-\d{2}-\d{2})(?: · (leve|completo))?`
);

const falhar = (chave) => {
  throw new ErroCaderno(MENSAGENS_CADERNO[chave], chave);
};

/** Motivos de abertura que indicam a cópia do JSON quebrada (Prompt 11). */
export const MOTIVOS_COPIA_QUEBRADA = Object.freeze(['copiaAlterada', 'copiaAusente']);

/** Identificação do Caderno num arquivo gerado em `hoje`. */
export function identificacaoCaderno(caderno, hoje = new Date()) {
  return { id: caderno.id, versaoConteudo: caderno.versaoConteudo, data: dataISO(hoje) };
}

/** Texto visível da identificação, com o modo do arquivo (ver `IDENTIFICACAO_VISIVEL`). */
export function textoIdentificacao({ id, versaoConteudo, data }, modo = MODOS_CADERNO.LEVE) {
  return `${APP.id} · ${id} · v${versaoConteudo} · ${data} · ${modo}`;
}

/**
 * Procura a identificação visível num texto (páginas do PDF ou capítulos do EPUB).
 * Tolera o que conversores fazem com a linha: espaços a mais em volta do "·" e quebras de
 * linha no meio (o Calibre, ao passar o EPUB para PDF, chega a partir uma palavra). As
 * partes da identificação são separadas só pelo "·", então juntar as linhas não as mistura.
 * @returns {null | {identificacao: {id: string, versaoConteudo: number, data: string},
 *   modo: string}} sem o modo no texto, `completo` (havia cópia a perder)
 */
export function lerIdentificacaoVisivel(texto) {
  const normalizado = String(texto || '')
    .replace(/\s*·\s*/g, ' · ')
    .replace(/[ \t]*\r?\n[ \t]*/g, '');
  const achado = normalizado.match(IDENTIFICACAO_VISIVEL);
  if (!achado) return null;
  return {
    identificacao: { id: achado[1], versaoConteudo: Number(achado[2]), data: achado[3] },
    modo: achado[4] || MODOS_CADERNO.COMPLETO,
  };
}

/** Soma SHA-256 (hexadecimal) dos bytes, pelo `crypto.subtle` do navegador. */
export async function somaSha256(bytes) {
  const resumo = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(resumo), (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesParaBase64(bytes) {
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binario);
}

function base64ParaBytes(base64) {
  const binario = atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

const inicioMarcador = (modo, { id, versaoConteudo, data }) =>
  `${MARCADOR_CADERNO}${modo}:${id}:${versaoConteudo}:${data}`;

/**
 * Cópia do Caderno leve: só a identificação. Síncrona, porque não precisa de soma.
 * @returns {{modo: string, identificacao: object, marcador: string, json: null}}
 * @throws {ErroCaderno}
 */
export function copiaLeve(caderno, { hoje = new Date() } = {}) {
  const identificacao = identificacaoCaderno(validarCaderno(caderno), hoje);
  return {
    modo: MODOS_CADERNO.LEVE,
    identificacao,
    marcador: inicioMarcador(MODOS_CADERNO.LEVE, identificacao),
    json: null,
  };
}

/**
 * Prepara a cópia do Caderno para um formato.
 * - Leve: só a identificação, nos dois formatos.
 * - Completo no PDF: o JSON compactado com `deflateSync` (fflate) e em base64 no marcador.
 * - Completo no EPUB: o marcador leva a soma, e o JSON vai em `json`, para o arquivo
 *   `OEBPS/caderno.json` (o ZIP do EPUB já compacta).
 * @param {object} caderno
 * @param {{modo?: string, formato: 'pdf'|'epub', hoje?: Date, deflateSync?: Function}} opcoes
 * @returns {Promise<{modo: string, identificacao: object, marcador: string, json: string|null}>}
 * @throws {ErroCaderno} Caderno inválido ou acima de 20 MB
 */
export async function prepararCopiaCaderno(
  caderno,
  { modo = MODOS_CADERNO.LEVE, formato, hoje = new Date(), deflateSync } = {}
) {
  if (modo === MODOS_CADERNO.LEVE) return copiaLeve(caderno, { hoje });
  if (modo !== MODOS_CADERNO.COMPLETO) throw new Error(`Modo de Caderno desconhecido: ${modo}`);
  // `jsonCompactoCaderno` valida o Caderno, então o id e a versão já estão conferidos.
  const json = jsonCompactoCaderno(caderno);
  const identificacao = identificacaoCaderno(caderno, hoje);
  const bytes = new TextEncoder().encode(json);
  const marcador = `${inicioMarcador(modo, identificacao)}:${await somaSha256(bytes)}`;
  if (formato === 'epub') return { modo, identificacao, marcador, json };
  if (formato !== 'pdf') throw new Error(`Formato desconhecido: ${formato}`);
  if (typeof deflateSync !== 'function') throw new Error('A compactação (fflate) é obrigatória.');
  const compactado = bytesParaBase64(deflateSync(bytes, { level: 9 }));
  return { modo, identificacao, marcador: `${marcador}:${compactado}`, json: null };
}

/**
 * Lê o marcador do Caderno num texto (propriedades do PDF ou OPF do EPUB), sem abrir a cópia.
 * @returns {null | {modo: string, identificacao: object, soma: string|null, dados: string|null}}
 *   `dados` é a cópia compactada em base64 (PDF completo); null quando não está no marcador.
 * @throws {ErroCaderno} marcador de outra versão ou com conteúdo inválido
 */
export function lerMarcadorCaderno(texto) {
  if (!texto) return null;
  const encontrado = String(texto).match(MARCADOR_QUALQUER_VERSAO);
  if (!encontrado) return null;
  if (Number(encontrado[1]) !== VERSAO_CADERNO) falhar('versao');
  const partes = encontrado[2].match(CONTEUDO_MARCADOR);
  if (!partes) falhar('corrompido');
  const [, modo, id, versaoConteudo, data, soma, dados] = partes;
  if (modo === MODOS_CADERNO.LEVE && soma) falhar('corrompido');
  return {
    modo,
    identificacao: { id, versaoConteudo: Number(versaoConteudo), data },
    soma: soma || null,
    dados: dados || null,
  };
}

/** Descompacta a cópia do PDF sem passar de 20 MB (um arquivo forjado não esgota a memória). */
function descompactar(base64, inflateSync) {
  if (typeof inflateSync !== 'function')
    throw new Error('A descompactação (fflate) é obrigatória.');
  let bytes;
  try {
    bytes = inflateSync(base64ParaBytes(base64), {
      out: new Uint8Array(TAMANHO_MAXIMO_CADERNO + 1),
    });
  } catch {
    falhar('copiaAlterada');
  }
  if (bytes.length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
  return bytes;
}

/**
 * Abre a cópia indicada por um marcador já lido.
 * - Leve: devolve só a identificação (`caderno: null`); quem chama pede o JSON.
 * - Completo: confere a soma e a identificação e devolve o Caderno validado.
 * Soma diferente: `copiaAlterada`. Cópia ausente (inclusive sem a soma): `copiaAusente`.
 * Os dois são a cópia quebrada (`MOTIVOS_COPIA_QUEBRADA`), que o importador transforma
 * numa entrada própria em vez de recusar o arquivo (Prompt 11).
 * @param {object} marcador resultado de `lerMarcadorCaderno`
 * @param {{json?: Uint8Array|string|null, inflateSync?: Function}} [opcoes] `json`: o
 *   conteúdo de `OEBPS/caderno.json` (EPUB); `inflateSync`: do fflate (PDF)
 * @returns {Promise<{modo: string, identificacao: object, caderno: object|null}>}
 * @throws {ErroCaderno}
 */
export async function abrirCopiaCaderno(marcador, { json = null, inflateSync } = {}) {
  const { modo, identificacao, soma, dados } = marcador;
  if (modo === MODOS_CADERNO.LEVE) return { modo, identificacao, caderno: null };
  if (!soma) falhar('copiaAusente');

  let bytes;
  if (dados) bytes = descompactar(dados, inflateSync);
  else if (typeof json === 'string') bytes = new TextEncoder().encode(json);
  else if (json instanceof Uint8Array) bytes = json;
  else falhar('copiaAusente');
  if (bytes.length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
  if ((await somaSha256(bytes)) !== soma) falhar('copiaAlterada');

  const caderno = validarCaderno(new TextDecoder().decode(bytes));
  if (caderno.id !== identificacao.id || caderno.versaoConteudo !== identificacao.versaoConteudo) {
    falhar('copiaAlterada');
  }
  return { modo, identificacao, caderno };
}

/**
 * Lê o marcador e abre a cópia de uma vez. Retorna null se não houver marcador de Caderno.
 * @returns {Promise<null | {modo: string, identificacao: object, caderno: object|null}>}
 * @throws {ErroCaderno}
 */
export async function decodificarCaderno(texto, opcoes) {
  const marcador = lerMarcadorCaderno(texto);
  return marcador ? abrirCopiaCaderno(marcador, opcoes) : null;
}
