/**
 * Montagem do conteúdo do Caderno para os arquivos visíveis (fase P4).
 *
 * Transforma o Caderno validado em dados prontos para desenhar: capa, painel de estudo
 * (P9b), sumário e uma entrada por sessão, com o cabeçalho de revisão e o pacote do material. O PDF
 * (`js/pdf/notebook.js`) e o EPUB (`js/epub/notebook.js`) usam esta mesma montagem, então
 * os dois mostram as mesmas informações na mesma ordem.
 */

import { ETAPAS_REVISAO, IDIOMAS, IDIOMAS_BASE, IDIOMA_INTERFACE_PADRAO } from '../config.js';
import {
  carimboArquivo,
  formatarDataCurta,
  formatarDataExtenso,
  lerData,
  slug,
} from '../core/utils.js';
import { traduzir } from '../services/i18n.js';
import { MENSAGENS_CADERNO, validarCaderno } from './notebook.js';
import { MODOS_CADERNO, identificacaoCaderno, textoIdentificacao } from './notebook-copy.js';
import {
  MARCAS_REVISAO,
  avisoRevisoesPendentes,
  calendarioEstudo,
  estudoInterrompidoEm,
  marcasRevisao,
  recordeSequencia,
  sequenciaAtual,
  situacaoRevisoes,
  statusCaderno,
  totalDiasEstudo,
} from './notebook-study.js';

/**
 * Endereço do site impresso na capa (igual ao `homepage` do package.json; um teste confere).
 * É só texto e link no arquivo: o app não faz requisição a ele.
 */
export const SITE_APP = 'https://joshpcbrrj.github.io/projeto-palavras/';

const CAPA = /^data:image\/(png|jpeg|webp);base64,(.+)$/;

/**
 * Nome de um idioma no idioma da interface (Decisão 22): o idioma-base do Caderno ("Inglês")
 * ou a variante de uma lição ("Inglês (Reino Unido)").
 */
export function nomeIdiomaCaderno(codigo, idiomaInterface) {
  const nome = IDIOMAS_BASE[codigo]?.nome || IDIOMAS[codigo]?.nome || codigo;
  return traduzir(nome, idiomaInterface);
}

/** Nome-base dos arquivos do Caderno: `caderno_<título>_<AAAA-MM-DD>_<HHhMM>`. */
export function nomeBaseCaderno(caderno, data = new Date()) {
  return `caderno_${slug(caderno.titulo, 30)}_${carimboArquivo(data)}`;
}

/** Separa o tipo e os dados da imagem de capa (data URL já validada no Caderno). */
export function lerImagemCapa(imagemCapa) {
  const partes = typeof imagemCapa === 'string' && imagemCapa.match(CAPA);
  if (!partes) return null;
  const formato = partes[1] === 'jpeg' ? 'JPEG' : partes[1].toUpperCase();
  return { formato, mime: `image/${partes[1]}`, base64: partes[2], dataUrl: imagemCapa };
}

const ASSINATURAS = {
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/webp': (b) =>
    String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...b.subarray(8, 12)) === 'WEBP',
};

/**
 * Bytes da imagem de capa, conferindo a assinatura do formato declarado.
 * Retorna null se o base64 for inválido ou se o conteúdo não for do formato declarado.
 */
export function bytesDaCapa(capa) {
  if (!capa) return null;
  let binario;
  try {
    binario = atob(capa.base64);
  } catch {
    return null;
  }
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return bytes.length >= 12 && ASSINATURAS[capa.mime]?.(bytes) ? bytes : null;
}

const quantidadeDias = (n, t) => `${n} ${t(n === 1 ? 'dia' : 'dias')}`;
const quantidadeLicoes = (n, t) => (n === 1 ? t('1 lição') : t(`${n} lições`));

/** Marca do dia de estudo no calendário: texto Latin-1, legível impresso e sem cor. */
export const MARCA_ESTUDO = 'x';

/** Texto de cada marca do sumário (traduzido na montagem). */
const TEXTOS_MARCAS = {
  [MARCAS_REVISAO.atrasada]: 'Atrasada',
  [MARCAS_REVISAO.hoje]: 'Para hoje',
  [MARCAS_REVISAO.pendente]: 'Pendente',
};

/**
 * Calendário de estudo pronto para desenhar (P9c), com os textos no idioma da interface:
 * o PDF, o EPUB e o app usam esta mesma montagem, então mostram o mesmo período. Cada
 * linha é uma semana; `mes` nomeia o mês na primeira linha e na linha em que um mês
 * começa, com o ano na primeira linha e em janeiro.
 * @param {object} caderno Caderno validado
 * @param {{hoje: Date, idiomaInterface: string}} opcoes
 * @returns {{titulo: string, periodo: string, legenda: string, cabecalho: string[],
 *   semanas: {mes: string, dias: {data: string, numero: string, marca: string,
 *   estudou: boolean, hoje: boolean, futuro: boolean, rotulo: string}[]}[]}}
 */
export function montarCalendario(caderno, { hoje, idiomaInterface }) {
  const t = (texto) => traduzir(texto, idiomaInterface);
  const calendario = calendarioEstudo(caderno, { hoje, idiomaInterface });
  const formato = (opcoes) => new Intl.DateTimeFormat(idiomaInterface, opcoes);
  const diaSemana = formato({ weekday: 'short' });
  const mes = formato({ month: 'short' });
  const mesAno = formato({ month: 'short', year: 'numeric' });

  const nomeMes = (dias, i) => {
    const referencia = i === 0 ? dias[0] : dias.find((d) => d.data.endsWith('-01'));
    if (!referencia) return '';
    const comAno = i === 0 || referencia.data.slice(5, 7) === '01';
    return (comAno ? mesAno : mes).format(lerData(referencia.data));
  };
  const rotuloDia = (dia) => {
    const estado = t(
      dia.futuro ? 'dia que ainda não chegou' : dia.estudou ? 'estudou' : 'não estudou'
    );
    const data = formatarDataExtenso(dia.data, idiomaInterface);
    return dia.hoje ? `${t('Hoje')}, ${data}: ${estado}` : `${data}: ${estado}`;
  };

  return {
    titulo: t('Calendário de estudo'),
    periodo: t('Período: de {inicio} a {fim}')
      .replace('{inicio}', formatarDataCurta(calendario.inicio, idiomaInterface))
      .replace('{fim}', formatarDataCurta(calendario.fim, idiomaInterface)),
    legenda: t('x = dia de estudo · em destaque = hoje'),
    cabecalho: calendario.semanas[0].map((dia) => diaSemana.format(lerData(dia.data))),
    semanas: calendario.semanas.map((dias, i) => ({
      mes: nomeMes(dias, i),
      dias: dias.map((dia) => ({
        ...dia,
        numero: String(Number(dia.data.slice(8))),
        marca: dia.estudou ? MARCA_ESTUDO : '',
        rotulo: rotuloDia(dia),
      })),
    })),
  };
}

/** Textos da seção "Arquivos do Caderno" em cada modo (traduzidos na montagem). */
export const TEXTOS_ARQUIVOS_CADERNO = Object.freeze({
  titulo: 'Arquivos do Caderno',
  separados: 'Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados.',
  principalCompleto:
    'O JSON é o arquivo principal do Caderno. Este arquivo leva uma cópia dele para reabrir no app, mas é feito para ler e estudar.',
  naoConverter: 'Para reabrir no app, não converta nem edite este arquivo em outros programas.',
  principalLeve:
    'Este é um Caderno leve, sem a cópia dos dados. O JSON é o arquivo principal: guarde-o junto com este arquivo, que é para ler e estudar.',
  reabrirLeve: 'Para revisar no app, abra o JSON deste Caderno.',
  copiaQuebrada: MENSAGENS_CADERNO.avisoCopiaQuebrada,
});

/**
 * Seção "Arquivos do Caderno" (Prompt 10): no Caderno completo, o aviso de baixar os
 * arquivos separados e a nota de não converter nem editar; no leve, a dependência do JSON.
 * Depois de uma cópia quebrada (Prompt 11), o aviso reforçado vem primeiro, enquanto o
 * Caderno tiver o campo `avisosCopiaQuebrada` (ver `consumirAvisoCopiaQuebrada`).
 * A identificação visível vem no fim, sem rótulo traduzido, com o modo do arquivo.
 */
function secaoArquivos(caderno, { hoje, t, copia }) {
  const modo = copia?.modo || MODOS_CADERNO.LEVE;
  const completo = modo === MODOS_CADERNO.COMPLETO;
  const textos = TEXTOS_ARQUIVOS_CADERNO;
  const quebrada = caderno.avisosCopiaQuebrada !== undefined;
  return {
    id: 'arquivos',
    titulo: t(textos.titulo),
    linhas: [],
    avisos: [
      ...(quebrada ? [t(textos.copiaQuebrada)] : []),
      ...(completo ? [t(textos.separados)] : []),
    ],
    notas: completo
      ? [t(textos.principalCompleto), t(textos.naoConverter)]
      : [t(textos.principalLeve), t(textos.reabrirLeve)],
    identificacao: textoIdentificacao(
      copia?.identificacao || identificacaoCaderno(caderno, hoje),
      modo
    ),
  };
}

/**
 * Painel de estudo, a área de metadados antes do sumário (P9b). Tudo vale para `hoje`, a
 * data de geração do arquivo, porque o PDF e o EPUB são estáticos. Os textos já saem no
 * idioma da interface, então o PDF e o EPUB mostram as mesmas linhas na mesma ordem.
 *
 * As seções ficam numa lista para as próximas etapas acrescentarem as suas sem mudar o
 * desenho: o calendário de estudo (P9c) vem por último, logo antes do sumário, com a grade
 * em `calendario` (de `montarCalendario`); no PDF ele ocupa uma página própria. Antes
 * dele, no rodapé da área de metadados, a seção "Arquivos do Caderno" (Prompt 10) traz os
 * avisos do modo (leve ou completo) e a identificação visível, só com caracteres latinos.
 * @param {object} caderno Caderno validado
 * @param {{hoje: Date, idiomaInterface: string, evento?: string,
 *   copia?: {modo: string, identificacao: object}}} opcoes `evento` (lição nova ou
 *   editada, de `EVENTOS_ESTUDO`) é passado pelo fluxo que acabou de registrar o dia; sem
 *   ele, o aviso de revisões pendentes não aparece. `copia` diz o modo do arquivo e a
 *   identificação gravada no marcador; sem ela, o arquivo é leve, gerado em `hoje`.
 * @returns {{titulo: string, situacaoEm: string, nota: string,
 *   secoes: {id: string, titulo: string, linhas: [string, string][], notas: string[],
 *     avisos: string[], identificacao?: string, calendario?: object}[]}}
 */
export function montarPainel(caderno, { hoje, idiomaInterface, evento, copia }) {
  const t = (texto) => traduzir(texto, idiomaInterface);
  const data = (valor) => formatarDataExtenso(valor, idiomaInterface);
  const situacao = situacaoRevisoes(caderno, { hoje });
  const interrompido = estudoInterrompidoEm(caderno, { hoje });
  const aviso = evento ? avisoRevisoesPendentes(caderno, evento, { hoje }) : null;
  const calendario = montarCalendario(caderno, { hoje, idiomaInterface });

  const secoes = [
    {
      id: 'caderno',
      titulo: t('Sobre o Caderno'),
      linhas: [
        [t('Criado em'), data(caderno.dataCriacao)],
        [t('Atualizado em'), data(caderno.dataAtualizacao)],
        [t('Versão do conteúdo'), String(caderno.versaoConteudo)],
        caderno.criador ? [t('Criado por'), caderno.criador] : null,
        [t('Idioma'), nomeIdiomaCaderno(caderno.idioma, idiomaInterface)],
        [t('Lições'), String(caderno.sessoes.length)],
      ].filter(Boolean),
      notas: [],
      avisos: [],
    },
    {
      id: 'estudo',
      titulo: t('Estudo'),
      linhas: [
        [
          t('Última revisão no app'),
          caderno.ultimaRevisao
            ? data(caderno.ultimaRevisao)
            : t('Nenhuma revisão concluída no app'),
        ],
        [t('Sequência atual'), quantidadeDias(sequenciaAtual(caderno, { hoje }), t)],
        [t('Recorde'), quantidadeDias(recordeSequencia(caderno), t)],
        [t('Total de dias de estudo'), String(totalDiasEstudo(caderno))],
        interrompido ? [t('Estudo interrompido em'), data(interrompido)] : null,
      ].filter(Boolean),
      notas: [t('Aberturas do arquivo fora do app não são registradas.')],
      avisos: [],
    },
    {
      id: 'revisoes',
      titulo: t('Revisões'),
      linhas: [
        [t('Status do caderno'), t(statusCaderno(caderno, { hoje }))],
        [t('Atrasadas'), quantidadeLicoes(situacao.atrasadas.length, t)],
        [t('Para hoje'), quantidadeLicoes(situacao.paraHoje.length, t)],
        [
          t('Próxima revisão'),
          situacao.proximaRevisao ? data(situacao.proximaRevisao) : t('Nenhuma revisão futura'),
        ],
      ],
      notas: [],
      avisos: aviso ? [t(aviso)] : [],
    },
    secaoArquivos(caderno, { hoje, t, copia }),
    {
      id: 'calendario',
      titulo: calendario.titulo,
      linhas: [],
      notas: [],
      avisos: [],
      calendario,
    },
  ];

  return {
    titulo: t('Painel de estudo'),
    situacaoEm: t('Situação em {data}').replace('{data}', data(hoje)),
    nota: t('O arquivo não se atualiza sozinho: as informações valem para essa data.'),
    secoes,
  };
}

/**
 * Dados prontos para desenhar o Caderno.
 * @param {object} caderno Caderno (validado aqui)
 * @param {object} [opcoes]
 * @param {string} [opcoes.idiomaInterface] idioma dos rótulos
 * @param {Date} [opcoes.hoje] data de geração, base do painel de estudo
 * @param {string} [opcoes.evento] lição nova ou editada, para o aviso de pendentes
 * @param {{modo: string, identificacao: object}} [opcoes.copia] modo e identificação do
 *   arquivo (`prepararCopiaCaderno`); sem ela, Caderno leve gerado em `hoje`
 * @returns {{
 *   caderno: object, titulo: string, idioma: string, idiomaInterface: string, site: string,
 *   criador?: string, dataCriacao: string, dataAtualizacao: string, versaoConteudo: number,
 *   capa: null | {formato: string, mime: string, base64: string, dataUrl: string},
 *   painel: object,
 *   sessoes: {numero: number, rotulo: string, revisarEm: string,
 *     marcas: {id: string, texto: string}[], id: string, titulo: string, modo: string, dataCriacao: string,
 *     dataRevisao: string, etapaRevisao: number, totalEtapas: number, intervaloDias: number,
 *     pacote: object}[]
 * }}
 */
export function montarConteudoCaderno(
  caderno,
  { idiomaInterface = IDIOMA_INTERFACE_PADRAO, hoje = new Date(), evento, copia } = {}
) {
  const valido = validarCaderno(caderno);
  const t = (texto) => traduzir(texto, idiomaInterface);
  const marcas = marcasRevisao(valido, { hoje });
  return {
    caderno: valido,
    titulo: valido.titulo,
    idioma: valido.idioma,
    idiomaInterface,
    site: SITE_APP,
    ...(valido.criador ? { criador: valido.criador } : {}),
    dataCriacao: valido.dataCriacao,
    dataAtualizacao: valido.dataAtualizacao,
    versaoConteudo: valido.versaoConteudo,
    capa: lerImagemCapa(valido.imagemCapa),
    painel: montarPainel(valido, { hoje, idiomaInterface, evento, copia }),
    sessoes: valido.sessoes.map((sessao, indice) => ({
      numero: indice + 1,
      // Sumário (P9c): "Lição {n}" na ordem de cada idioma, a data por extenso e as marcas.
      rotulo: t(`Lição ${indice + 1}`),
      revisarEm: t('Revisar em {data}').replace(
        '{data}',
        formatarDataExtenso(sessao.dataRevisao, idiomaInterface)
      ),
      marcas: marcas.get(sessao.id).map((id) => ({ id, texto: t(TEXTOS_MARCAS[id]) })),
      id: sessao.id,
      titulo: sessao.titulo,
      modo: sessao.modo,
      // Variante da lição (Decisão 22), no cabeçalho: "Idioma: Inglês (Reino Unido)".
      idioma: sessao.conteudo.idioma,
      linhaIdioma: `${t('Idioma')}: ${nomeIdiomaCaderno(sessao.conteudo.idioma, idiomaInterface)}`,
      dataCriacao: sessao.dataCriacao,
      dataRevisao: sessao.dataRevisao,
      etapaRevisao: sessao.etapaRevisao,
      totalEtapas: ETAPAS_REVISAO.length,
      intervaloDias: ETAPAS_REVISAO[sessao.etapaRevisao],
      // Os rótulos do material seguem o idioma escolhido para o Caderno.
      pacote: { ...sessao.conteudo, idiomaInterface },
    })),
  };
}
