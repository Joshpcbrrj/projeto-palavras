/**
 * Editar uma lição do Caderno (fases P5d e P5e).
 *
 * A edição só existe no app, ao abrir o Caderno: cada lição tem o seu botão "Editar".
 *
 * - **Palavras e Frases (P5d):** acrescentar itens (entram sem progresso), editar o
 *   significado, a nota e o contexto (só Palavras) e remover itens. Os itens que ficam
 *   mantêm o progresso. Item que já está na lição não entra de novo (Decisão 19).
 * - **Texto (P5e):** acrescentar parágrafos no fim. As marcações "Revisar" e a tradução
 *   alinhada dos trechos antigos continuam valendo, porque apontam para a posição dos
 *   trechos; com tradução alinhada, cada trecho novo precisa da sua tradução.
 * - **Variante (Decisão 22):** a variante da lição pode ser trocada, só dentro do
 *   idioma-base do Caderno, mantendo o progresso.
 *
 * Salvar a edição gera uma versão nova (`versaoConteudo + 1`, `dataAtualizacao` de hoje) e
 * conta como dia de estudo (Decisão 9). Editar não é revisar: a etapa, a data de revisão e
 * as datas de criação da lição não mudam. Funções puras: o Caderno recebido não muda.
 */

import { IDIOMAS, TIPOS, idiomaBase } from '../config.js';
import { dataISO } from '../core/utils.js';
import { criarPacote } from '../pdf/format.js';
import { dividirParaLeitura } from '../text/extract.js';
import { ErroCaderno, MENSAGENS_CADERNO, registrarDiaEstudo, validarCaderno } from './notebook.js';

export const MENSAGENS_EDICAO = Object.freeze({
  palavraRepetida: 'Essa palavra já está nesta lição.',
  fraseRepetida: 'Essa frase já está nesta lição.',
  licaoVazia: 'A lição precisa de pelo menos um item.',
  semLicao: 'Esta lição não está no Caderno.',
  semMudanca: 'Nada foi alterado nesta lição.',
  item: 'Este item não está na lição.',
  modo: 'Esta edição não vale para o modo da lição.',
  traducaoNovos: 'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.',
});

const falhar = (chave, valores = null) => {
  const mensagem = MENSAGENS_EDICAO[chave].replace('{n}', String(valores?.n));
  throw new ErroCaderno(mensagem, chave, valores);
};

/**
 * Chave de comparação de um item (Decisão 19): o mesmo texto, sem diferenciar maiúsculas e
 * minúsculas e sem os espaços das pontas; acentos diferenciam. A forma Unicode é
 * normalizada (NFC), para "é" composto e decomposto contarem como o mesmo texto.
 */
export const chaveItem = (texto) =>
  String(texto ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase();

/** Dois itens são o mesmo item (Decisão 19)? O Prompt 14 reutiliza esta comparação. */
export const mesmoItem = (a, b) => chaveItem(a) === chaveItem(b);

/**
 * Itens novos que já estão na lição ou que se repetem entre si, na ordem em que aparecem.
 * @param {string[]} existentes itens que ficam na lição
 * @param {string[]} novos itens a acrescentar
 * @returns {string[]}
 */
export function itensRepetidos(existentes, novos) {
  const vistos = new Set(existentes.map(chaveItem));
  const repetidos = [];
  for (const item of novos) {
    const chave = chaveItem(item);
    if (vistos.has(chave)) repetidos.push(item);
    vistos.add(chave);
  }
  return repetidos;
}

/** Linhas não vazias de um texto (um item ou uma tradução por linha). */
export const linhasPreenchidas = (texto) =>
  String(texto ?? '')
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean);

/** Texto da lição com os parágrafos novos no fim, separados por uma linha em branco. */
function textoComParagrafos(texto, paragrafos) {
  const novos = String(paragrafos ?? '').trim();
  return novos ? `${texto.trimEnd()}\n\n${novos}` : texto;
}

/**
 * Quantos trechos de leitura os parágrafos novos acrescentam ao texto da lição (cada trecho
 * novo precisa de uma tradução, se a lição tiver tradução alinhada).
 * @param {object} conteudo pacote da lição de Texto
 * @param {string} paragrafos
 */
export function trechosNovos(conteudo, paragrafos) {
  const contar = (texto) => dividirParaLeitura(texto, { idioma: conteudo.idioma }).length;
  return contar(textoComParagrafos(conteudo.texto, paragrafos)) - contar(conteudo.texto);
}

/** Variante final da lição: a escolhida, se for do idioma-base do Caderno. */
function varianteEditada(atual, escolhida, base) {
  if (escolhida === undefined || escolhida === atual) return atual;
  if (!IDIOMAS[escolhida] || idiomaBase(escolhida) !== base) {
    throw new ErroCaderno(MENSAGENS_CADERNO.idiomaLicao, 'idiomaLicao');
  }
  return escolhida;
}

/** Campos por item de uma lição de Palavras ou Frases, um registro por item. */
function registrosDaLicao(conteudo) {
  return conteudo.itens.map((item, i) => ({
    item,
    traducao: conteudo.traducao?.[i] ?? '',
    contexto: conteudo.contextos?.[i] ?? '',
    significado: conteudo.significados?.[i] ?? '',
    nota: conteudo.notas?.[i] ?? '',
    progresso: conteudo.progresso?.[i] ?? null,
    favorito: conteudo.favoritos?.[i] ?? false,
  }));
}

/** Item novo: sem progresso, sem tradução e fora dos favoritos. */
const registroNovo = (item) => ({
  item,
  traducao: '',
  contexto: '',
  significado: '',
  nota: '',
  progresso: null,
  favorito: false,
});

const CAMPOS_EDITAVEIS = ['significado', 'nota', 'contexto'];

/** Itens editados, removidos e acrescentados de uma lição de Palavras ou Frases. */
function editarItens(conteudo, { campos = [], remover = [], acrescentar = [] }) {
  const registros = registrosDaLicao(conteudo);
  for (const { indice, ...valores } of campos) {
    if (!registros[indice]) falhar('item');
    for (const campo of CAMPOS_EDITAVEIS) {
      if (valores[campo] === undefined) continue;
      if (campo === 'contexto' && conteudo.tipo !== TIPOS.PALAVRAS) falhar('modo');
      registros[indice][campo] = String(valores[campo]).trim();
    }
  }
  const removidos = new Set(remover);
  if ([...removidos].some((indice) => !registros[indice])) falhar('item');
  const ficam = registros.filter((_, i) => !removidos.has(i));

  const novos = acrescentar.map((novo) => String(novo).trim()).filter(Boolean);
  const repetidos = itensRepetidos(
    ficam.map((r) => r.item),
    novos
  );
  if (repetidos.length) {
    falhar(conteudo.tipo === TIPOS.FRASES ? 'fraseRepetida' : 'palavraRepetida', { repetidos });
  }
  const todos = [...ficam, ...novos.map(registroNovo)];
  if (!todos.length) falhar('licaoVazia');

  const lista = (campo) => todos.map((r) => r[campo]);
  return {
    itens: lista('item'),
    ...(Array.isArray(conteudo.traducao) ? { traducao: lista('traducao') } : {}),
    contextos: lista('contexto'),
    significados: lista('significado'),
    notas: lista('nota'),
    progresso: lista('progresso'),
    favoritos: lista('favorito'),
  };
}

/** Parágrafos novos no fim de uma lição de Texto, com a tradução dos trechos novos. */
function editarTexto(conteudo, { paragrafos, traducaoParagrafos }) {
  const texto = textoComParagrafos(conteudo.texto, paragrafos);
  if (texto === conteudo.texto || !conteudo.traducaoAlinhada) return { texto };
  const total = trechosNovos(conteudo, paragrafos);
  const traducoes = linhasPreenchidas(traducaoParagrafos);
  if (traducoes.length !== total) falhar('traducaoNovos', { n: total });
  return { texto, traducaoAlinhada: [...conteudo.traducaoAlinhada, ...traducoes] };
}

/**
 * Edita uma lição do Caderno e devolve um Caderno novo, validado (P5d e P5e).
 * @param {object} caderno
 * @param {string} idLicao `id` da lição (item de `sessoes`)
 * @param {object} edicao
 * @param {string} [edicao.variante] nova variante da lição (Decisão 22)
 * @param {{indice: number, significado?: string, nota?: string, contexto?: string}[]} [edicao.campos]
 *   Palavras e Frases: campos editados (contexto só em Palavras)
 * @param {number[]} [edicao.remover] Palavras e Frases: índices dos itens removidos
 * @param {string[]} [edicao.acrescentar] Palavras e Frases: itens novos
 * @param {string} [edicao.paragrafos] Texto: parágrafos novos, acrescentados no fim
 * @param {string} [edicao.traducaoParagrafos] Texto com tradução alinhada: uma tradução
 *   por trecho novo, uma por linha
 * @param {{hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function editarLicao(caderno, idLicao, edicao = {}, { hoje = new Date() } = {}) {
  const atual = validarCaderno(caderno);
  const posicao = atual.sessoes.findIndex((sessao) => sessao.id === idLicao);
  if (posicao < 0) falhar('semLicao');
  const sessao = atual.sessoes[posicao];
  const { conteudo } = sessao;
  const ehTexto = sessao.modo === TIPOS.TEXTO;
  const pedeItens = ['campos', 'remover', 'acrescentar'].some((c) => edicao[c]?.length);
  if ((ehTexto && pedeItens) || (!ehTexto && edicao.paragrafos?.trim())) falhar('modo');

  const idioma = varianteEditada(conteudo.idioma, edicao.variante, atual.idioma);
  const novo = criarPacote({
    ...structuredClone(conteudo),
    idioma,
    idiomaOrigem: idioma,
    ...(ehTexto ? editarTexto(conteudo, edicao) : editarItens(conteudo, edicao)),
    revisao: null,
  });
  if (JSON.stringify(novo) === JSON.stringify(conteudo)) falhar('semMudanca');

  const sessoes = atual.sessoes.map((s, i) =>
    i === posicao ? { ...sessao, conteudo: { ...novo, revisao: null } } : s
  );
  // Versão nova e dia de estudo; `registrarDiaEstudo` valida o Caderno inteiro.
  return registrarDiaEstudo(
    { ...atual, versaoConteudo: atual.versaoConteudo + 1, dataAtualizacao: dataISO(hoje), sessoes },
    { hoje }
  );
}
