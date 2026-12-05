/**
 * Montagem do conteúdo do Caderno para os arquivos visíveis (fase P4).
 *
 * Transforma o Caderno validado em dados prontos para desenhar: capa, painel de estudo
 * (P9b), sumário e uma entrada por sessão, com o cabeçalho de revisão e o pacote do material. O PDF
 * (`js/pdf/caderno.js`) e o EPUB (`js/epub/caderno.js`) usam esta mesma montagem, então
 * os dois mostram as mesmas informações na mesma ordem.
 */

import { ETAPAS_REVISAO, IDIOMAS, IDIOMA_INTERFACE_PADRAO } from '../config.js';
import { carimboArquivo, formatarDataExtenso, slug } from '../core/utils.js';
import { traduzir } from '../services/i18n.js';
import { validarCaderno } from './caderno.js';
import {
  avisoRevisoesPendentes,
  estudoInterrompidoEm,
  recordeSequencia,
  sequenciaAtual,
  situacaoRevisoes,
  statusCaderno,
  totalDiasEstudo,
} from './caderno-estudo.js';

/**
 * Endereço do site impresso na capa (igual ao `homepage` do package.json; um teste confere).
 * É só texto e link no arquivo: o app não faz requisição a ele.
 */
export const SITE_APP = 'https://joshpcbrrj.github.io/projeto-palavras/';

const CAPA = /^data:image\/(png|jpeg|webp);base64,(.+)$/;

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

/**
 * Painel de estudo, a área de metadados antes do sumário (P9b). Tudo vale para `hoje`, a
 * data de geração do arquivo, porque o PDF e o EPUB são estáticos. Os textos já saem no
 * idioma da interface, então o PDF e o EPUB mostram as mesmas linhas na mesma ordem.
 *
 * As seções ficam numa lista para as próximas etapas acrescentarem as suas sem mudar o
 * desenho: o calendário de estudo (Prompt 9) entra depois de "Estudo", e a identificação e
 * os avisos dos arquivos (Prompt 10), no fim.
 * @param {object} caderno Caderno validado
 * @param {{hoje: Date, idiomaInterface: string, evento?: string}} opcoes `evento` (lição
 *   nova ou editada, de `EVENTOS_ESTUDO`) é passado pelo fluxo que acabou de registrar o
 *   dia; sem ele, o aviso de revisões pendentes não aparece.
 * @returns {{titulo: string, situacaoEm: string, nota: string,
 *   secoes: {id: string, titulo: string, linhas: [string, string][], notas: string[], avisos: string[]}[]}}
 */
export function montarPainel(caderno, { hoje, idiomaInterface, evento }) {
  const t = (texto) => traduzir(texto, idiomaInterface);
  const data = (valor) => formatarDataExtenso(valor, idiomaInterface);
  const situacao = situacaoRevisoes(caderno, { hoje });
  const interrompido = estudoInterrompidoEm(caderno, { hoje });
  const aviso = evento ? avisoRevisoesPendentes(caderno, evento, { hoje }) : null;

  const secoes = [
    {
      id: 'caderno',
      titulo: t('Sobre o Caderno'),
      linhas: [
        [t('Criado em'), data(caderno.dataCriacao)],
        [t('Atualizado em'), data(caderno.dataAtualizacao)],
        [t('Versão do conteúdo'), String(caderno.versaoConteudo)],
        caderno.criador ? [t('Criado por'), caderno.criador] : null,
        [t('Idioma'), t(IDIOMAS[caderno.idioma]?.nome || caderno.idioma)],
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
 * @returns {{
 *   caderno: object, titulo: string, idioma: string, idiomaInterface: string, site: string,
 *   criador?: string, dataCriacao: string, dataAtualizacao: string, versaoConteudo: number,
 *   capa: null | {formato: string, mime: string, base64: string, dataUrl: string},
 *   painel: object,
 *   sessoes: {numero: number, id: string, titulo: string, modo: string, dataCriacao: string,
 *     dataRevisao: string, etapaRevisao: number, totalEtapas: number, intervaloDias: number,
 *     pacote: object}[]
 * }}
 */
export function montarConteudoCaderno(
  caderno,
  { idiomaInterface = IDIOMA_INTERFACE_PADRAO, hoje = new Date(), evento } = {}
) {
  const valido = validarCaderno(caderno);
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
    painel: montarPainel(valido, { hoje, idiomaInterface, evento }),
    sessoes: valido.sessoes.map((sessao, indice) => ({
      numero: indice + 1,
      id: sessao.id,
      titulo: sessao.titulo,
      modo: sessao.modo,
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
