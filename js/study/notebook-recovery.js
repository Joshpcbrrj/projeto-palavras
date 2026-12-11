/**
 * Refazer o JSON do Caderno a partir das lições (Prompt 11, P10b, Decisão 11).
 *
 * O JSON refaz o Caderno (geração normal). Quando a cópia embutida quebrou e a pessoa não
 * tem mais o JSON, o Caderno refaz o JSON a partir do que está visível nas lições: é uma
 * recuperação parcial, que mostra o que se perdeu e pede confirmação.
 *
 * Este módulo é comum aos dois formatos e não depende do DOM nem do pdf.js:
 * - os rótulos de cada idioma da interface, iguais aos que o gerador escreve
 *   (`rotulosRecuperacao`), e a detecção do idioma pelos rótulos encontrados;
 * - a leitura das datas localizadas, curtas e por extenso (`lerDataLocal`);
 * - a leitura das linhas de cada item ("Contexto: …", "Nível de dificuldade: Fraca");
 * - a montagem do Caderno a partir do que os leitores extraíram
 *   (`montarCadernoRecuperado`), com `recuperadoEm`, validado como qualquer JSON, e a lista
 *   exata do que se perdeu.
 *
 * Os leitores de cada formato ficam em `js/epub/notebook-recovery.js` (XHTML dos capítulos)
 * e `js/pdf/notebook-recovery.js` (texto das páginas, pelo pdf.js). Sem OCR.
 */

import {
  APP,
  ETAPAS_REVISAO,
  IDIOMAS,
  IDIOMAS_BASE,
  IDIOMAS_INTERFACE,
  TIPOS,
  idiomaBase,
  nomeTipo,
  variantesDoIdioma,
} from '../config.js';
import { dataISO, gerarId } from '../core/utils.js';
import { traduzir } from '../services/i18n.js';
import { criarPacote } from '../pdf/format.js';
import { dividirParaLeitura } from '../text/extract.js';
import { detectarIdioma } from '../text/language.js';
import {
  FORMATO_CADERNO,
  MAXIMO_DIAS_ESTUDO,
  VERSAO_CADERNO,
  registrarCopiaQuebrada,
  validarCaderno,
} from './notebook.js';

/** Idiomas da interface em que o PDF desenha os rótulos como imagem: sem recuperação pelo PDF. */
export const INTERFACES_SEM_RECUPERACAO_PDF = Object.freeze(['ja-JP', 'zh-CN', 'ru-RU']);
/** Idiomas de material que o PDF desenha como imagem: as lições perdem o conteúdo no PDF. */
export const MATERIAIS_EM_IMAGEM_PDF = Object.freeze(['ja-JP', 'ko-KR', 'zh-CN', 'ru-RU']);

export const MENSAGENS_RECUPERACAO = Object.freeze({
  interfaceSemTexto:
    'Este PDF foi gerado com a interface em japonês, chinês ou russo: os rótulos saem como imagem, e não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semTexto:
    'Este PDF não tem texto selecionável (pode ser digitalizado ou só imagem). Não dá para refazer o JSON por ele. Use o EPUB do Caderno ou o JSON.',
  semLicoes:
    'Nenhuma lição deste PDF pôde ser recuperada: o conteúdo foi desenhado como imagem (japonês, coreano, chinês ou russo). Use o EPUB do Caderno ou o JSON.',
  naoReconhecido:
    'Não foi possível reconhecer as lições deste arquivo. Ele pode ter sido muito alterado fora do app. Use o EPUB do Caderno ou o JSON.',
});

/** Erro da recuperação, com a mensagem pronta e a chave em `motivo`. */
export class ErroRecuperacao extends Error {
  constructor(motivo) {
    super(MENSAGENS_RECUPERACAO[motivo]);
    this.name = 'ErroRecuperacao';
    this.motivo = motivo;
  }
}

/**
 * O que nunca aparece na página e por isso não volta (Decisão 11). A lista vale para os dois
 * formatos; as perdas de cada arquivo (lições desenhadas como imagem, dias anteriores ao
 * calendário, capa no PDF) são acrescentadas na montagem.
 */
export const PERDAS_SEMPRE = Object.freeze([
  'A hora de criação de cada lição (fica 00:00).',
  'As preferências de estudo e de áudio de cada lição (modo, velocidade, repetições e pausas).',
  'O nível do material (iniciante, intermediário ou fluente).',
  'As marcas de favorito das lições que não mostram a seção "Minhas palavras importantes".',
  'O idioma da tradução das lições sem tradução.',
  'As linhas em branco e os espaços extras dos textos.',
  'Os identificadores internos das lições (o app cria outros).',
]);

/** Perdas que dependem do arquivo, com os valores entre chaves. */
export const PERDAS = Object.freeze({
  capaPdf: 'A imagem de capa (o PDF não guarda a imagem num formato que o app reabra).',
  sinaisPdf: 'Aspas curvas, travessões e reticências, que o PDF troca por sinais simples.',
  dias: 'Dias de estudo anteriores ao calendário: o Caderno tinha {total}; foram recuperados {n}.',
  licaoImagem: 'Lição {n}: o conteúdo foi desenhado como imagem e não pôde ser lido.',
  licaoNaoLida:
    'Lição {n}: o conteúdo não pôde ser lido (o arquivo pode ter sido convertido ou editado fora do app).',
  itensImagem: 'Lição {n}: {itens} itens desenhados como imagem.',
  tituloLicao: 'Lição {n}: o título foi desenhado como imagem.',
  tituloCaderno: 'O título do Caderno foi desenhado como imagem.',
  traducaoLicao: 'Lição {n}: a tradução foi desenhada como imagem.',
  paragrafosMarcados:
    'Lição {n}: a divisão em parágrafos em volta dos trechos marcados "Revisar" (eles e os vizinhos viram um só parágrafo).',
});

const t = (texto, idioma) => traduzir(texto, idioma);
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Texto com os espaços normalizados (inclusive os sem quebra), para comparar. */
export const normalizar = (texto) =>
  String(texto ?? '')
    .replace(/[\u00A0\u2007\u202F\s]+/g, ' ')
    .trim();
const maiusculas = (texto) => normalizar(texto).toUpperCase();

const cacheRotulos = new Map();

/**
 * Rótulos de um idioma da interface, iguais aos que o PDF e o EPUB escrevem.
 * @param {string} idioma código de `IDIOMAS_INTERFACE`
 */
export function rotulosRecuperacao(idioma) {
  if (cacheRotulos.has(idioma)) return cacheRotulos.get(idioma);
  const modos = Object.values(TIPOS).map((tipo) => [
    maiusculas(t(nomeTipo(tipo, { plural: tipo !== TIPOS.TEXTO, maiuscula: true }), idioma)),
    tipo,
  ]);
  const licao = escapar(maiusculas(t('Lição 999', idioma))).replace('999', '(\\d+)');
  const rotulos = {
    idioma,
    licao: new RegExp(`^${licao} · (${modos.map(([nome]) => escapar(nome)).join('|')})$`, 'u'),
    modos: new Map(modos),
    caderno: maiusculas(t('Caderno de Estudos', idioma)),
    painel: normalizar(t('Painel de estudo', idioma)),
    calendario: normalizar(t('Calendário de estudo', idioma)),
    sumario: normalizar(t('Sumário', idioma)),
    favoritos: normalizar(t('Minhas palavras importantes', idioma)),
    traducao: normalizar(t('Tradução', idioma)),
    original: normalizar(t('Original', idioma)),
    revisar: maiusculas(t('Revisar', idioma)),
    fraca: normalizar(t('Fraca', idioma)),
    forte: normalizar(t('Forte', idioma)),
    legenda: normalizar(
      `${maiusculas(t('Revisar', idioma))}: ${t('itens destacados precisam de atenção na próxima revisão.', idioma)}`
    ),
    alertaItem: normalizar(
      `${maiusculas(t('Revisar', idioma))}: ${t('este item precisa de mais prática.', idioma)}`
    ),
    nenhumaRevisao: normalizar(t('Nenhuma revisão concluída no app', idioma)),
    periodo: new RegExp(
      `^${escapar(normalizar(t('Período: de {inicio} a {fim}', idioma)))
        .replace('\\{inicio\\}', '(.+?)')
        .replace('\\{fim\\}', '(.+)')}$`,
      'u'
    ),
    descricoesTraducao: [
      normalizar(t('Os números seguem a mesma ordem da lista original.', idioma)),
      normalizar(t('Os parágrafos e títulos estão na mesma ordem do texto original.', idioma)),
    ],
    campos: Object.fromEntries(
      [
        ['criadoEm', 'Criado em'],
        ['criadoPor', 'Criado por'],
        ['idioma', 'Idioma'],
        ['atualizadoEm', 'Atualizado em'],
        ['versao', 'Versão do conteúdo'],
        ['revisarEm', 'Revisar em'],
        ['etapa', 'Etapa'],
        ['intervalo', 'Intervalo'],
        ['contexto', 'Contexto'],
        ['significado', 'Significado'],
        ['nota', 'Nota'],
        ['ultimaRevisao', 'Última revisão'],
        ['nivel', 'Nível de dificuldade'],
        ['ultimaRevisaoApp', 'Última revisão no app'],
        ['totalDias', 'Total de dias de estudo'],
        ['fonte', 'Fonte'],
        ['licenca', 'Licença'],
      ].map(([chave, texto]) => [chave, normalizar(t(texto, idioma))])
    ),
    idiomas: Object.keys(IDIOMAS).map((codigo) => [
      normalizar(t(IDIOMAS[codigo].nome, idioma)),
      codigo,
    ]),
    idiomasBase: Object.keys(IDIOMAS_BASE).map((codigo) => [
      normalizar(t(IDIOMAS_BASE[codigo].nome, idioma)),
      codigo,
    ]),
  };
  cacheRotulos.set(idioma, rotulos);
  return rotulos;
}

/**
 * Idioma da interface de um arquivo, pelos rótulos que aparecem no texto: o que reconhece
 * mais cabeçalhos de lição e a etiqueta da capa. Só considera os `candidatos`.
 * @param {string[]} linhas
 * @param {string[]} [candidatos]
 * @returns {string|null}
 */
export function detectarIdiomaInterface(linhas, candidatos = Object.keys(IDIOMAS_INTERFACE)) {
  const normalizadas = linhas.map(maiusculas);
  let melhor = null;
  let pontos = 0;
  for (const idioma of candidatos) {
    const r = rotulosRecuperacao(idioma);
    const total = normalizadas.reduce(
      (soma, linha) => soma + (r.licao.test(linha) ? 2 : 0) + (linha === r.caderno ? 1 : 0),
      0
    );
    if (total > pontos) [melhor, pontos] = [idioma, total];
  }
  return melhor;
}

/** "LIÇÃO 3 · PALAVRAS" → `{ numero: 3, modo: 'palavras' }`, ou null. */
export function lerEtiquetaLicao(texto, rotulos) {
  const achado = maiusculas(texto).match(rotulos.licao);
  if (!achado) return null;
  return { numero: Number(achado[1]), modo: rotulos.modos.get(achado[2]) };
}

/** Valor de uma linha "Rótulo: valor" (o rótulo comparado sem diferenciar maiúsculas). */
export function valorRotulado(linha, rotulo) {
  const texto = normalizar(linha);
  const prefixo = `${rotulo}:`;
  if (texto.slice(0, prefixo.length).toUpperCase() !== prefixo.toUpperCase()) return null;
  return texto.slice(prefixo.length).trim();
}

/** Código do idioma pelo nome escrito no idioma da interface ("Inglês (EUA)" → en-US). */
export function idiomaPeloNome(nome, rotulos) {
  const alvo = normalizar(nome);
  return rotulos.idiomas.find(([texto]) => texto === alvo)?.[1] || null;
}

/**
 * Idioma-base do Caderno pelo nome da capa ("Inglês" → en, Decisão 22). Um nome de variante
 * ("Inglês (EUA)") também vale e dá a base dela.
 */
export function idiomaBasePeloNome(nome, rotulos) {
  const alvo = normalizar(nome);
  const base = rotulos.idiomasBase.find(([texto]) => texto === alvo)?.[1];
  if (base) return base;
  const variante = idiomaPeloNome(nome, rotulos);
  return variante ? idiomaBase(variante) : null;
}

// --- Datas ---------------------------------------------------------------------------

const ESTILOS_DATA = {
  curta: { day: 'numeric', month: 'short', year: 'numeric' },
  extenso: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
};
const cacheDatas = new Map();

/** Expressão de uma data no idioma e no estilo do gerador, montada com `formatToParts`. */
function modeloData(idioma, estilo) {
  const chave = `${idioma}|${estilo}`;
  if (cacheDatas.has(chave)) return cacheDatas.get(chave);
  const formato = new Intl.DateTimeFormat(idioma, ESTILOS_DATA[estilo]);
  const partes = (data) => formato.formatToParts(data);
  // Os nomes dos meses e dos dias da semana, como aparecem dentro de uma data completa.
  const meses = Array.from(
    { length: 12 },
    (_, m) => partes(new Date(2026, m, 15)).find((p) => p.type === 'month').value
  );
  const semana = Array.from(
    { length: 7 },
    (_, d) => partes(new Date(2026, 1, 1 + d)).find((p) => p.type === 'weekday')?.value || ''
  );
  const ordem = [];
  const fonte = partes(new Date(2026, 10, 22))
    .map((parte) => {
      if (parte.type === 'literal') {
        // Só colapsa os espaços (sem aparar): " de " continua com os espaços.
        return escapar(parte.value.replace(/[\u00A0\u2007\u202F\s]+/g, ' ')).replace(/ /g, '\\s*');
      }
      ordem.push(parte.type);
      if (parte.type === 'day') return '(\\d{1,2})';
      if (parte.type === 'year') return '(\\d{4})';
      if (parte.type === 'month') {
        return meses.every((m) => /^\d+$/.test(m))
          ? '(\\d{1,2})'
          : `(${[...meses]
              .sort((a, b) => b.length - a.length)
              .map((m) => escapar(normalizar(m)))
              .join('|')})`;
      }
      if (parte.type === 'weekday')
        return `(${semana.map((d) => escapar(normalizar(d))).join('|')})`;
      return '(.+?)';
    })
    .join('');
  const modelo = { regex: new RegExp(fonte, 'iu'), ordem, meses: meses.map(normalizar) };
  cacheDatas.set(chave, modelo);
  return modelo;
}

/**
 * Lê uma data escrita pelo gerador (`formatarDataCurta` ou `formatarDataExtenso`).
 * @param {string} texto
 * @param {string} idioma idioma da interface do arquivo
 * @param {'curta'|'extenso'} [estilo]
 * @returns {string|null} `AAAA-MM-DD`
 */
export function lerDataLocal(texto, idioma, estilo = 'curta') {
  const { regex, ordem, meses } = modeloData(idioma, estilo);
  const achado = normalizar(texto).match(regex);
  if (!achado) return null;
  const valores = Object.fromEntries(ordem.map((tipo, i) => [tipo, achado[i + 1]]));
  const ano = Number(valores.year);
  const mesTexto = normalizar(valores.month);
  const mes = /^\d+$/.test(mesTexto)
    ? Number(mesTexto)
    : meses.findIndex((m) => m.toLowerCase() === mesTexto.toLowerCase()) + 1;
  const dia = Number(valores.day);
  const data = new Date(ano, mes - 1, dia);
  if (!mes || data.getMonth() !== mes - 1 || data.getDate() !== dia) return null;
  return dataISO(data);
}

// --- Itens ---------------------------------------------------------------------------

/**
 * Lê as linhas de detalhe de um item (contexto, significado, nota e o resumo do progresso)
 * e devolve os campos. Linhas que não começam com um rótulo continuam a linha anterior (o
 * PDF quebra linhas longas).
 * @param {string[]} linhas
 * @param {object} rotulos
 */
export function lerDetalhesItem(linhas, rotulos) {
  const { campos, idioma } = rotulos;
  const item = {
    contexto: '',
    significado: '',
    nota: '',
    revisadoEm: '',
    revisarEm: '',
    nivel: '',
  };
  let ultimo = null;
  for (const bruta of linhas) {
    const linha = normalizar(bruta);
    if (!linha || linha === rotulos.alertaItem) {
      ultimo = null;
      continue;
    }
    let lido = false;
    for (const campo of ['contexto', 'significado', 'nota']) {
      const valor = valorRotulado(linha, campos[campo]);
      if (valor !== null) {
        item[campo] = valor;
        ultimo = campo;
        lido = true;
        break;
      }
    }
    if (lido) continue;
    const partes = linha.split(' · ');
    const resumo = partes.map((parte) => ({
      revisadoEm: valorRotulado(parte, campos.ultimaRevisao),
      revisarEm: valorRotulado(parte, campos.revisarEm),
      nivel: valorRotulado(parte, campos.nivel),
    }));
    if (resumo.every((r) => r.revisadoEm !== null || r.revisarEm !== null || r.nivel !== null)) {
      for (const r of resumo) {
        if (r.revisadoEm !== null) item.revisadoEm = lerDataLocal(r.revisadoEm, idioma) || '';
        if (r.revisarEm !== null) item.revisarEm = lerDataLocal(r.revisarEm, idioma) || '';
        if (r.nivel !== null) {
          item.nivel =
            r.nivel === rotulos.fraca ? 'fraca' : r.nivel === rotulos.forte ? 'forte' : '';
        }
      }
      ultimo = null;
      continue;
    }
    if (ultimo) item[ultimo] = `${item[ultimo]} ${linha}`;
  }
  return item;
}

/** Fonte da lição ("Fonte: nome — "título" — Licença X" e o endereço). */
export function lerFonte(linhas, rotulos) {
  const [primeira, ...resto] = linhas.map(normalizar);
  const valor = valorRotulado(primeira || '', rotulos.campos.fonte);
  if (valor === null) return null;
  // O PDF troca o travessão por hífen (`paraLatin1`).
  const partes = valor.split(valor.includes(' — ') ? ' — ' : ' - ');
  const fonte = { nome: partes[0], titulo: '', licenca: '', url: '' };
  for (const parte of partes.slice(1)) {
    const licenca = parte.startsWith(`${rotulos.campos.licenca} `)
      ? parte.slice(rotulos.campos.licenca.length + 1)
      : null;
    if (licenca !== null) fonte.licenca = licenca;
    else fonte.titulo = parte.replace(/^"|"$/g, '');
  }
  fonte.url =
    resto
      .join('')
      .replace(/\s+/g, '')
      .match(/^https:\/\/\S+$/)?.[0] || '';
  return fonte;
}

// --- Montagem ------------------------------------------------------------------------

const formatar = (texto, valores, idioma) =>
  Object.entries(valores).reduce(
    (resultado, [chave, valor]) => resultado.replace(`{${chave}}`, String(valor)),
    t(texto, idioma)
  );

/** Marcações "Revisar" de um texto refeito: o índice de cada trecho marcado. */
function indicesMarcados(texto, idioma, marcados) {
  if (!marcados.length) return [];
  const alvos = new Set(marcados.map(normalizar));
  return dividirParaLeitura(texto, { idioma }).flatMap((trecho, indice) =>
    alvos.has(normalizar(texto.slice(trecho.inicio, trecho.fim))) ? [indice] : []
  );
}

/**
 * Junta os blocos de um texto em parágrafos. Um trecho marcado "Revisar" foi destacado do
 * meio do seu parágrafo, então ele e os blocos vizinhos voltam a formar um só parágrafo.
 */
function paragrafosDoTexto(blocos) {
  const paragrafos = [];
  let juntar = false;
  for (const bloco of blocos) {
    const texto = normalizar(bloco.texto);
    if (!texto) continue;
    if (paragrafos.length && (bloco.revisar || juntar)) {
      paragrafos[paragrafos.length - 1] += ` ${texto}`;
    } else {
      paragrafos.push(texto);
    }
    juntar = Boolean(bloco.revisar);
  }
  return paragrafos;
}

/** Conteúdo (pacote) de uma lição extraída. */
function pacoteDaLicao(licao, { idiomaCaderno, idiomaInterface }) {
  // A variante vem do cabeçalho "Idioma: …" (ou do xml:lang do EPUB); sem ela, a detecção no
  // texto. Precisa ter a base do Caderno (Decisão 22): senão, vale a primeira variante dela.
  const lida =
    licao.idiomaOrigem ||
    detectarIdioma(
      (licao.itens || []).map((i) => i.texto).join(' ') ||
        (licao.blocos || licao.alinhado || []).map((b) => b.texto || b.original).join(' ')
    );
  const idiomaOrigem =
    lida && idiomaBase(lida) === idiomaCaderno ? lida : variantesDoIdioma(idiomaCaderno)[0];
  const base = {
    tipo: licao.modo,
    titulo: licao.titulo,
    idioma: idiomaOrigem,
    idiomaOrigem,
    idiomaDestino: licao.traducao?.idioma || undefined,
    idiomaInterface,
    revisao: null,
    ...(licao.fonte ? { fonte: licao.fonte } : {}),
  };
  if (licao.modo === TIPOS.TEXTO) {
    if (licao.alinhado?.length) {
      const texto = licao.alinhado.map((par) => normalizar(par.original)).join(' ');
      return criarPacote({
        ...base,
        texto,
        traducaoAlinhada: licao.alinhado.map((par) => normalizar(par.traducao)),
        marcacoesTexto: licao.alinhado.flatMap((par, i) => (par.revisar ? [i] : [])),
      });
    }
    const texto = paragrafosDoTexto(licao.blocos || []).join('\n');
    const marcados = (licao.blocos || []).filter((b) => b.revisar).map((b) => b.texto);
    return criarPacote({
      ...base,
      texto,
      marcacoesTexto: indicesMarcados(texto, idiomaOrigem, marcados),
      ...(licao.traducao?.blocos
        ? { traducao: paragrafosDoTexto(licao.traducao.blocos).join('\n') }
        : {}),
    });
  }
  const itens = licao.itens || [];
  const coluna = (campo) => itens.map((item) => item[campo] || '');
  const favoritos = new Set((licao.favoritos || []).map(normalizar));
  return criarPacote({
    ...base,
    itens: coluna('texto'),
    contextos: licao.modo === TIPOS.PALAVRAS ? coluna('contexto') : undefined,
    significados: coluna('significado'),
    notas: coluna('nota'),
    progresso: itens.map((item) =>
      item.revisadoEm || item.revisarEm || item.nivel
        ? { revisadoEm: item.revisadoEm, revisarEm: item.revisarEm, nivel: item.nivel }
        : null
    ),
    ...(licao.favoritos
      ? {
          incluirFavoritos: true,
          favoritos: itens.map((item) => favoritos.has(normalizar(item.texto))),
        }
      : {}),
    ...(licao.traducao?.itens && licao.traducao.itens.length === itens.length
      ? { traducao: licao.traducao.itens.map((item) => (item === '—' ? '' : item)) }
      : {}),
  });
}

/** Etapa (índice em `ETAPAS_REVISAO`) a partir de "N/6"; sem leitura, a primeira. */
function etapaDaLicao(texto) {
  const achado = normalizar(texto).match(/^(\d+)\s*\/\s*(\d+)$/);
  const etapa = achado ? Number(achado[1]) - 1 : 0;
  return Number.isInteger(etapa) && etapa >= 0 && etapa < ETAPAS_REVISAO.length ? etapa : 0;
}

/**
 * Monta o Caderno a partir do que um leitor extraiu (EPUB ou PDF), como uma nova versão
 * marcada como recuperada. As lições que não puderam ser lidas ficam de fora e entram na
 * lista do que se perdeu.
 * @param {object} extraido estrutura dos leitores (ver `js/epub/notebook-recovery.js`)
 * @param {{hoje?: Date, copiaQuebrada?: boolean, idioma?: string}} [opcoes] `copiaQuebrada`:
 *   a recuperação veio de uma cópia quebrada, então o Caderno também ganha o registro da
 *   quebra (no Caderno leve sozinho não há cópia quebrada); `idioma`: idioma da lista de
 *   perdas (padrão: o da interface em que o arquivo foi gerado)
 * @returns {{caderno: object, perdas: string[], resumo: {licoes: number, total: number,
 *   itens: number, dias: number}}} as perdas já traduzidas
 * @throws {ErroRecuperacao|ErroCaderno}
 */
export function montarCadernoRecuperado(
  extraido,
  { hoje = new Date(), copiaQuebrada = false, idioma } = {}
) {
  const idiomaInterface = extraido.idiomaInterface;
  const idiomaPerdas = idioma || idiomaInterface;
  const em = (texto, valores = {}) => formatar(texto, valores, idiomaPerdas);
  const perdas = [...extraido.perdas.map((p) => em(p.texto, p.valores))];
  // Idioma-base da capa; sem ele, o da primeira lição com a variante lida; senão, inglês.
  const primeiraVariante = extraido.licoes.find((l) => IDIOMAS[l.idiomaOrigem])?.idiomaOrigem;
  const idiomaCaderno = IDIOMAS_BASE[extraido.idioma]
    ? extraido.idioma
    : idiomaBase(primeiraVariante) || 'en';
  const dataHoje = dataISO(hoje);

  const sessoes = [];
  let itens = 0;
  let imagens = 0;
  for (const licao of extraido.licoes) {
    // Sem a data de criação, o cabeçalho da lição não foi reconhecido: o que vier dela não
    // é confiável.
    const perdida = licao.perdida || (licao.dataCriacao ? null : 'naoLida');
    if (perdida) {
      if (perdida === 'imagem') imagens++;
      perdas.push(
        em(perdida === 'imagem' ? PERDAS.licaoImagem : PERDAS.licaoNaoLida, { n: licao.numero })
      );
      continue;
    }
    if (licao.itensPerdidos) {
      perdas.push(em(PERDAS.itensImagem, { n: licao.numero, itens: licao.itensPerdidos }));
    }
    if (licao.traducaoPerdida) perdas.push(em(PERDAS.traducaoLicao, { n: licao.numero }));
    if (licao.blocos?.some((bloco) => bloco.revisar)) {
      perdas.push(em(PERDAS.paragrafosMarcados, { n: licao.numero }));
    }
    let titulo = normalizar(licao.titulo);
    if (!titulo) {
      titulo = t(`Lição ${licao.numero}`, idiomaInterface);
      perdas.push(em(PERDAS.tituloLicao, { n: licao.numero }));
    }
    const conteudo = pacoteDaLicao({ ...licao, titulo }, { idiomaCaderno, idiomaInterface });
    if (!conteudo) {
      perdas.push(em(PERDAS.licaoNaoLida, { n: licao.numero }));
      continue;
    }
    itens += conteudo.itens?.length || 0;
    sessoes.push({
      id: gerarId(),
      modo: licao.modo,
      titulo,
      dataCriacao: licao.dataCriacao,
      horaCriacao: '00:00',
      dataRevisao: licao.dataRevisao || dataHoje,
      etapaRevisao: etapaDaLicao(licao.etapa),
      conteudo,
    });
  }
  if (!sessoes.length) {
    // Todas desenhadas como imagem: o material era japonês, coreano, chinês ou russo.
    const todasImagem = imagens > 0 && imagens === extraido.licoes.length;
    throw new ErroRecuperacao(todasImagem ? 'semLicoes' : 'naoReconhecido');
  }

  // Dias de estudo: os do calendário e os que o próprio Caderno garante (o dia da criação,
  // o de cada lição e o da última revisão no app sempre contam como dia de estudo).
  const dias = [
    ...new Set(
      [
        ...extraido.diasCalendario,
        extraido.dataCriacao,
        extraido.ultimaRevisao,
        ...sessoes.map((s) => s.dataCriacao),
      ].filter((dia) => dia && dia <= dataHoje)
    ),
  ]
    .sort()
    .slice(-MAXIMO_DIAS_ESTUDO);
  if (!dias.length) dias.push(sessoes[0].dataCriacao);
  if (extraido.totalDias > dias.length) {
    perdas.push(em(PERDAS.dias, { total: extraido.totalDias, n: dias.length }));
  }

  let titulo = normalizar(extraido.titulo);
  if (!titulo) {
    titulo = t('Caderno de Estudos', idiomaInterface);
    perdas.push(em(PERDAS.tituloCaderno));
  }
  const dataCriacao = extraido.dataCriacao || dias[0];
  let caderno = validarCaderno({
    app: APP.id,
    formato: FORMATO_CADERNO,
    versao: VERSAO_CADERNO,
    // O JSON refeito é uma nova versão do Caderno.
    versaoConteudo: extraido.identificacao.versaoConteudo + 1,
    id: extraido.identificacao.id,
    titulo,
    idioma: idiomaCaderno,
    ...(extraido.criador ? { criador: extraido.criador } : {}),
    ...(extraido.imagemCapa ? { imagemCapa: extraido.imagemCapa } : {}),
    dataCriacao: dataCriacao <= dataHoje ? dataCriacao : dataHoje,
    dataAtualizacao: dataHoje,
    ultimaRevisao: extraido.ultimaRevisao || null,
    diasEstudo: dias.filter((dia) => dia >= (dataCriacao <= dataHoje ? dataCriacao : dias[0])),
    recuperadoEm: dataHoje,
    sessoes,
  });
  if (copiaQuebrada) caderno = registrarCopiaQuebrada(caderno, { hoje });

  return {
    caderno,
    perdas: [...PERDAS_SEMPRE.map((p) => t(p, idiomaPerdas)), ...perdas],
    resumo: {
      licoes: sessoes.length,
      total: extraido.licoes.length,
      itens,
      dias: caderno.diasEstudo.length,
    },
  };
}
