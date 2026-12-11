/**
 * Caderno de Estudos em JSON (fase P3 do plano).
 *
 * O Caderno reúne várias sessões de estudo de um mesmo assunto. O JSON é a fonte dos
 * dados: o PDF e o EPUB do Caderno (Prompts 5 e 6) vão embutir este mesmo objeto.
 * O `conteudo` de cada sessão é o pacote de `js/pdf/format.js`, sem um segundo modelo
 * de material. A revisão espaçada é feita por sessão, com a escada `ETAPAS_REVISAO`.
 *
 * A ordem das lições é a ordem do array `sessoes`, e o nível de cada item (fácil ou
 * difícil) fica em `conteudo.progresso[].nivel` (`forte` ou `fraca`). Com isso, o
 * Gerenciar Caderno (fase P8) apaga, reordena e muda datas e níveis sem mudar o formato.
 *
 * O histórico de estudo fica no próprio Caderno (fase P9b): `diasEstudo` (dias com lição
 * nova, edição de lição ou revisão concluída), `ultimaRevisao` (última revisão concluída no
 * app) e a `horaCriacao` de cada lição. Os cálculos sobre ele estão em `notebook-study.js`.
 * Nada disso é salvo no site: existe só nos arquivos que a pessoa baixa.
 *
 * Funções puras: nenhuma altera os objetos recebidos. Sem compatibilidade com outras
 * versões do formato: um Caderno com `versao` diferente da atual é recusado, sem migração.
 * A cópia do JSON dentro do PDF e do EPUB (Caderno leve ou completo, fase P10) fica em
 * `notebook-copy.js`. Formato descrito em `docs/FORMATO-CADERNO.md`.
 */

import { APP, ETAPAS_REVISAO, IDIOMAS_BASE, TIPOS, idiomaBase } from '../config.js';
import { dataISO, gerarId, lerData, somarDias } from '../core/utils.js';
import { VERSAO_PACOTE, criarPacote, validarPacote } from '../pdf/format.js';

export const FORMATO_CADERNO = 'caderno';
export const VERSAO_CADERNO = 1;
/** Limite do arquivo JSON: 20 MB. */
export const TAMANHO_MAXIMO_CADERNO = 20 * 1024 * 1024;
/** Limite da imagem de capa (data URL): 2 MB. */
export const TAMANHO_MAXIMO_CAPA = 2 * 1024 * 1024;
export const MAXIMO_SESSOES = 500;
/**
 * Limite do histórico `diasEstudo` (cerca de 10 anos de estudo diário). Ao passar dele,
 * o dia mais antigo sai: o total e o recorde passam a contar só os dias guardados.
 */
export const MAXIMO_DIAS_ESTUDO = 3650;
/**
 * Downloads que repetem o aviso de cópia quebrada (Prompt 11, P10b). O aviso some antes se
 * a pessoa reabrir um Caderno completo íntegro do mesmo id.
 */
export const AVISOS_COPIA_QUEBRADA = 3;
const MAXIMO_TEXTO_CURTO = 200;
const TIPOS_VALIDOS = new Set(Object.values(TIPOS));
const CAPA_VALIDA = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;
/**
 * Identificador do Caderno: só letras latinas sem acento, números, ponto, hífen e
 * sublinhado, até 100 caracteres (o `crypto.randomUUID` e o `gerarId` cabem). Ele aparece
 * como texto visível no PDF e no EPUB, que precisa continuar texto em qualquer idioma.
 */
export const ID_CADERNO_VALIDO = /^[A-Za-z0-9._-]{1,100}$/;

export const MENSAGENS_CADERNO = Object.freeze({
  grande: 'O arquivo do Caderno é grande demais (limite de 20 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.',
  versao: 'Este Caderno foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O Caderno está incompleto ou corrompido.',
  titulo: 'O Caderno precisa de um título.',
  idioma: 'O idioma do Caderno não é suportado.',
  idiomaLicao: 'O idioma de uma lição não é o idioma do Caderno.',
  outroIdioma:
    'Este material está em {material}; este Caderno é de {caderno}. Crie outro Caderno para ele.',
  capa: 'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.',
  semSessoes: 'O Caderno precisa ter pelo menos uma lição.',
  muitasSessoes: 'O Caderno chegou ao limite de 500 lições.',
  sessao: 'A lição do Caderno está incompleta ou corrompida.',
  conteudo: 'O conteúdo da lição está vazio ou corrompido.',
  data: 'Data inválida. Use o formato AAAA-MM-DD.',
  hora: 'Hora inválida. Use o formato HH:MM.',
  diasEstudo: 'O histórico de dias de estudo está incompleto ou corrompido.',
  etapa: 'Etapa de revisão inválida.',
  acertou: 'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).',
  copiaAlterada:
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.',
  copiaAusente:
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.',
  dependeDoJson:
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.',
  copiaQuebrada:
    'A cópia do JSON deste Caderno foi quebrada: provavelmente o arquivo foi convertido ou editado fora do app. Abra o JSON separado ou outro Caderno íntegro com o mesmo id.',
  avisoCopiaQuebrada:
    'Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.',
});

/**
 * Erro com uma mensagem pronta para a pessoa. `motivo` é a chave de `MENSAGENS_CADERNO`,
 * para quem chama distinguir os casos (por exemplo, a cópia quebrada) sem comparar textos.
 */
export class ErroCaderno extends Error {
  constructor(mensagem, motivo = null, valores = null) {
    super(mensagem);
    this.name = 'ErroCaderno';
    this.motivo = motivo;
    /** Valores da mensagem (os idiomas-base de `outroIdioma`), para traduzi-la. */
    this.valores = valores;
  }
}

/** Nome do idioma-base em minúsculas, como entra na frase em português. */
// As duas bases já foram validadas: a do Caderno e a do pacote (`criarPacote`).
const nomeBaseMinusculo = (base) => IDIOMAS_BASE[base].nome.toLocaleLowerCase('pt-BR');

/**
 * Recusa um material cujo idioma-base não é o do Caderno (Decisão 22). `valores` leva as
 * bases, para a tela montar a mensagem no idioma da interface.
 */
function exigirMesmoIdioma(conteudo, base) {
  const material = idiomaBase(conteudo.idioma);
  if (material === base) return;
  throw new ErroCaderno(
    MENSAGENS_CADERNO.outroIdioma
      .replace('{material}', nomeBaseMinusculo(material))
      .replace('{caderno}', nomeBaseMinusculo(base)),
    'outroIdioma',
    { material, caderno: base }
  );
}

const falhar = (chave) => {
  throw new ErroCaderno(MENSAGENS_CADERNO[chave], chave);
};

const ehObjeto = (valor) => Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);

/** Lê uma data em texto estrito `AAAA-MM-DD`. Retorna null se inválida. */
function lerDataTexto(valor) {
  if (typeof valor !== 'string' || !DATA_VALIDA.test(valor)) return null;
  return lerData(valor);
}

function exigirData(valor) {
  const data =
    valor instanceof Date ? (Number.isNaN(valor.getTime()) ? null : valor) : lerDataTexto(valor);
  if (!data) falhar('data');
  return data;
}

/** Hora local `HH:MM` de uma data. */
function horaLocal(data) {
  const d = new Date(data);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Data de hoje (`Date` válido) em `AAAA-MM-DD`; recusa datas inválidas. */
function diaDeHoje(hoje) {
  return dataISO(exigirData(hoje));
}

/**
 * Acrescenta um dia ao histórico, sem repetir e mantendo a ordem. Acima do limite,
 * descarta os dias mais antigos.
 */
function acrescentarDia(diasEstudo, dia) {
  if (diasEstudo.includes(dia)) return [...diasEstudo];
  return [...diasEstudo, dia].sort().slice(-MAXIMO_DIAS_ESTUDO);
}

/** Valida `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição. */
function validarDiasEstudo(diasEstudo) {
  if (!Array.isArray(diasEstudo) || !diasEstudo.length || diasEstudo.length > MAXIMO_DIAS_ESTUDO) {
    falhar('diasEstudo');
  }
  diasEstudo.forEach((dia, i) => {
    if (!lerDataTexto(dia) || (i > 0 && dia <= diasEstudo[i - 1])) falhar('diasEstudo');
  });
  return [...diasEstudo];
}

function exigirEtapa(etapa) {
  if (!Number.isInteger(etapa) || etapa < 0 || etapa >= ETAPAS_REVISAO.length) falhar('etapa');
  return etapa;
}

function textoCurto(valor, chave) {
  if (typeof valor !== 'string' || !valor.trim()) falhar(chave);
  return valor.trim().slice(0, MAXIMO_TEXTO_CURTO);
}

/**
 * Próxima revisão de uma sessão, calculada a partir da data da revisão realizada.
 * Acerto avança uma etapa (no último intervalo, permanece nele). Erro volta à etapa 0,
 * com revisão em 1 dia.
 * @param {number} etapaAtual índice em `ETAPAS_REVISAO`
 * @param {boolean} acertou
 * @param {string|Date} dataRevisao data em que a revisão foi feita (`AAAA-MM-DD`)
 * @returns {{etapaRevisao: number, dataRevisao: string}}
 * @throws {ErroCaderno}
 */
export function calcularProximaRevisao(etapaAtual, acertou, dataRevisao) {
  exigirEtapa(etapaAtual);
  if (typeof acertou !== 'boolean') falhar('acertou');
  const base = exigirData(dataRevisao);
  const etapaRevisao = acertou ? Math.min(etapaAtual + 1, ETAPAS_REVISAO.length - 1) : 0;
  return {
    etapaRevisao,
    dataRevisao: dataISO(somarDias(base, ETAPAS_REVISAO[etapaRevisao])),
  };
}

/**
 * Monta uma sessão nova na etapa 0, com a primeira revisão em 1 dia.
 * O conteúdo passa por `criarPacote`; a revisão fica na sessão, não no pacote.
 */
function novaSessao(sessaoAtual, hoje, base) {
  if (!ehObjeto(sessaoAtual) || !ehObjeto(sessaoAtual.conteudo)) falhar('conteudo');
  const conteudo = criarPacote({ ...structuredClone(sessaoAtual.conteudo), revisao: null });
  if (!conteudo) falhar('conteudo');
  exigirMesmoIdioma(conteudo, base);
  const titulo =
    typeof sessaoAtual.titulo === 'string' && sessaoAtual.titulo.trim()
      ? sessaoAtual.titulo.trim().slice(0, MAXIMO_TEXTO_CURTO)
      : conteudo.titulo;
  return {
    id: gerarId(),
    modo: conteudo.tipo,
    titulo,
    dataCriacao: dataISO(hoje),
    horaCriacao: horaLocal(hoje),
    dataRevisao: dataISO(somarDias(hoje, ETAPAS_REVISAO[0])),
    etapaRevisao: 0,
    conteudo,
  };
}

function validarMetadados(metadados) {
  if (!ehObjeto(metadados)) falhar('titulo');
  const resultado = {
    titulo: textoCurto(metadados.titulo, 'titulo'),
    idioma: IDIOMAS_BASE[metadados.idioma] ? metadados.idioma : falhar('idioma'),
  };
  if (metadados.criador !== undefined && metadados.criador !== null) {
    if (typeof metadados.criador !== 'string') falhar('corrompido');
    const criador = metadados.criador.trim().slice(0, MAXIMO_TEXTO_CURTO);
    if (criador) resultado.criador = criador;
  }
  if (metadados.imagemCapa !== undefined && metadados.imagemCapa !== null) {
    const capa = metadados.imagemCapa;
    if (typeof capa !== 'string' || capa.length > TAMANHO_MAXIMO_CAPA || !CAPA_VALIDA.test(capa)) {
      falhar('capa');
    }
    resultado.imagemCapa = capa;
  }
  return resultado;
}

/**
 * Cria um Caderno com a primeira sessão. O dia da criação já conta como dia de estudo.
 * O `idioma` do Caderno é o idioma-base (`en`, `pt`), que não muda depois (Decisão 22); uma
 * variante (`en-GB`) também é aceita aqui e vira a base. A variante fica em cada lição
 * (`conteudo.idioma`), que precisa ter a mesma base.
 * @param {{titulo: string, idioma: string, criador?: string, imagemCapa?: string}} metadados
 * @param {{titulo?: string, conteudo: object}} sessaoAtual `conteudo` com os campos de `criarPacote`
 * @param {{hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function criarNovoCaderno(metadados, sessaoAtual, { hoje = new Date() } = {}) {
  const dados = validarMetadados(
    ehObjeto(metadados) ? { ...metadados, idioma: idiomaBase(metadados.idioma) } : metadados
  );
  const data = diaDeHoje(hoje);
  return {
    app: APP.id,
    formato: FORMATO_CADERNO,
    versao: VERSAO_CADERNO,
    versaoConteudo: 1,
    id: gerarId(),
    ...dados,
    dataCriacao: data,
    dataAtualizacao: data,
    ultimaRevisao: null,
    diasEstudo: [data],
    sessoes: [novaSessao(sessaoAtual, hoje, dados.idioma)],
  };
}

/**
 * Acrescenta uma sessão nova no fim do Caderno e devolve um Caderno novo.
 * Não altera o original nem sobrescreve sessões. Soma 1 em `versaoConteudo` e registra
 * o dia como dia de estudo. Material de outro idioma-base é recusado (`outroIdioma`).
 * @throws {ErroCaderno}
 */
export function incrementarSessao(caderno, sessaoAtual, { hoje = new Date() } = {}) {
  const atual = validarCaderno(caderno);
  if (atual.sessoes.length >= MAXIMO_SESSOES) falhar('muitasSessoes');
  const dia = diaDeHoje(hoje);
  return {
    ...atual,
    versaoConteudo: atual.versaoConteudo + 1,
    dataAtualizacao: dia,
    diasEstudo: acrescentarDia(atual.diasEstudo, dia),
    sessoes: [...atual.sessoes, novaSessao(sessaoAtual, hoje, atual.idioma)],
  };
}

/**
 * Registra o dia como dia de estudo e devolve um Caderno novo (Decisão 9).
 * Contam: revisão concluída de ao menos uma lição, lição nova e edição do conteúdo de uma
 * lição. As operações do Gerenciar não contam. Um dia já registrado não se repete, e
 * `versaoConteudo` e `dataAtualizacao` não mudam.
 * @param {object} caderno
 * @param {{hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function registrarDiaEstudo(caderno, { hoje = new Date() } = {}) {
  const atual = validarCaderno(caderno);
  return { ...atual, diasEstudo: acrescentarDia(atual.diasEstudo, diaDeHoje(hoje)) };
}

/**
 * Registra que a cópia do JSON embutida num arquivo deste Caderno foi quebrada (convertida
 * ou editada fora do app) e devolve um Caderno novo (Prompt 11). Grava `copiaQuebradaEm` com
 * a data e liga o aviso pelos próximos `AVISOS_COPIA_QUEBRADA` downloads. Não muda
 * `versaoConteudo` nem `dataAtualizacao`: é um registro, não uma edição.
 * @param {object} caderno Caderno validado
 * @param {{hoje?: Date}} [opcoes]
 */
export function registrarCopiaQuebrada(caderno, { hoje = new Date() } = {}) {
  return {
    ...caderno,
    copiaQuebradaEm: diaDeHoje(hoje),
    avisosCopiaQuebrada: AVISOS_COPIA_QUEBRADA,
  };
}

/** O aviso de cópia quebrada ainda deve aparecer antes do próximo download. */
export const avisoCopiaQuebradaPendente = (caderno) => (caderno?.avisosCopiaQuebrada ?? 0) > 0;

/**
 * Prepara o Caderno de um download (cada versão baixada conta uma vez): com o aviso
 * pendente, desconta um, e o arquivo baixado traz o aviso; com o contador em zero, o campo
 * sai, e o arquivo baixado já não traz o aviso. `copiaQuebradaEm` fica como registro.
 */
export function consumirAvisoCopiaQuebrada(caderno) {
  if (caderno.avisosCopiaQuebrada === undefined) return caderno;
  if (caderno.avisosCopiaQuebrada > 0) {
    return { ...caderno, avisosCopiaQuebrada: caderno.avisosCopiaQuebrada - 1 };
  }
  const { avisosCopiaQuebrada: _removido, ...resto } = caderno;
  return resto;
}

/** Reabrir um Caderno completo íntegro encerra o aviso; `copiaQuebradaEm` fica como registro. */
export function encerrarAvisoCopiaQuebrada(caderno) {
  if (caderno.avisosCopiaQuebrada === undefined) return caderno;
  const { avisosCopiaQuebrada: _removido, ...resto } = caderno;
  return resto;
}

/**
 * Campos opcionais da cópia quebrada e da recuperação (Prompt 11), validados e só presentes
 * quando existem. `recuperadoEm` marca um JSON refeito a partir das lições.
 */
function validarCopiaQuebrada(dados) {
  const resultado = {};
  if (dados.recuperadoEm !== undefined) {
    if (!lerDataTexto(dados.recuperadoEm)) falhar('data');
    resultado.recuperadoEm = dados.recuperadoEm;
  }
  if (dados.copiaQuebradaEm !== undefined) {
    if (!lerDataTexto(dados.copiaQuebradaEm)) falhar('data');
    resultado.copiaQuebradaEm = dados.copiaQuebradaEm;
  }
  if (dados.avisosCopiaQuebrada !== undefined) {
    const avisos = dados.avisosCopiaQuebrada;
    if (
      !resultado.copiaQuebradaEm ||
      !Number.isInteger(avisos) ||
      avisos < 0 ||
      avisos > AVISOS_COPIA_QUEBRADA
    ) {
      falhar('corrompido');
    }
    resultado.avisosCopiaQuebrada = avisos;
  }
  return resultado;
}

function validarSessao(sessao, ids, base) {
  if (!ehObjeto(sessao)) falhar('sessao');
  if (typeof sessao.id !== 'string' || !sessao.id || ids.has(sessao.id)) falhar('sessao');
  ids.add(sessao.id);
  if (!TIPOS_VALIDOS.has(sessao.modo)) falhar('sessao');
  if (typeof sessao.titulo !== 'string' || !sessao.titulo.trim()) falhar('sessao');
  if (!lerDataTexto(sessao.dataCriacao) || !lerDataTexto(sessao.dataRevisao)) falhar('data');
  if (typeof sessao.horaCriacao !== 'string' || !HORA_VALIDA.test(sessao.horaCriacao)) {
    falhar('hora');
  }
  exigirEtapa(sessao.etapaRevisao);

  const bruto = sessao.conteudo;
  if (!ehObjeto(bruto) || bruto.app !== APP.id || bruto.tipo !== sessao.modo) falhar('conteudo');
  if (bruto.versao !== VERSAO_PACOTE) falhar('versao');
  const conteudo = validarPacote(structuredClone(bruto));
  if (!conteudo) falhar('conteudo');
  if (idiomaBase(conteudo.idioma) !== base) falhar('idiomaLicao');

  return {
    id: sessao.id,
    modo: sessao.modo,
    titulo: sessao.titulo.trim().slice(0, MAXIMO_TEXTO_CURTO),
    dataCriacao: sessao.dataCriacao,
    horaCriacao: sessao.horaCriacao,
    dataRevisao: sessao.dataRevisao,
    etapaRevisao: sessao.etapaRevisao,
    conteudo: { ...conteudo, revisao: null },
  };
}

/**
 * Valida um Caderno (objeto ou texto JSON) e devolve uma cópia normalizada.
 * Ordem: tamanho, JSON, identificação, versão, metadados, datas, histórico e sessões.
 * Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio.
 * @param {object|string} entrada
 * @throws {ErroCaderno}
 */
export function validarCaderno(entrada) {
  let dados = entrada;
  if (typeof entrada === 'string') {
    if (new TextEncoder().encode(entrada).length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
    try {
      dados = JSON.parse(entrada);
    } catch {
      falhar('json');
    }
  }
  if (!ehObjeto(dados) || dados.app !== APP.id || dados.formato !== FORMATO_CADERNO) {
    falhar('outroArquivo');
  }
  if (dados.versao !== VERSAO_CADERNO) falhar('versao');
  if (!Number.isInteger(dados.versaoConteudo) || dados.versaoConteudo < 1) falhar('corrompido');
  if (typeof dados.id !== 'string' || !ID_CADERNO_VALIDO.test(dados.id)) falhar('corrompido');
  const metadados = validarMetadados(dados);
  if (!lerDataTexto(dados.dataCriacao) || !lerDataTexto(dados.dataAtualizacao)) {
    falhar('data');
  }
  if (dados.ultimaRevisao !== null && !lerDataTexto(dados.ultimaRevisao)) falhar('data');
  const diasEstudo = validarDiasEstudo(dados.diasEstudo);
  const copiaQuebrada = validarCopiaQuebrada(dados);
  if (!Array.isArray(dados.sessoes)) falhar('corrompido');
  if (!dados.sessoes.length) falhar('semSessoes');
  if (dados.sessoes.length > MAXIMO_SESSOES) falhar('muitasSessoes');

  const ids = new Set();
  return {
    app: APP.id,
    formato: FORMATO_CADERNO,
    versao: VERSAO_CADERNO,
    versaoConteudo: dados.versaoConteudo,
    id: dados.id,
    ...metadados,
    dataCriacao: dados.dataCriacao,
    dataAtualizacao: dados.dataAtualizacao,
    ultimaRevisao: dados.ultimaRevisao,
    diasEstudo,
    ...copiaQuebrada,
    sessoes: dados.sessoes.map((sessao) => validarSessao(sessao, ids, metadados.idioma)),
  };
}

/** JSON do Caderno validado, recusado se passar do limite do arquivo. */
function jsonDentroDoLimite(caderno, espacos) {
  const json = JSON.stringify(validarCaderno(caderno), null, espacos);
  if (new TextEncoder().encode(json).length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
  return json;
}

/**
 * Serializa o Caderno para download. Recusa um Caderno acima do limite, para que todo
 * arquivo gerado pelo app possa ser reaberto.
 */
export function serializarCaderno(caderno) {
  return jsonDentroDoLimite(caderno, 2);
}

/** JSON compacto do Caderno validado (até 20 MB), para a cópia embutida no PDF e no EPUB. */
export function jsonCompactoCaderno(caderno) {
  return jsonDentroDoLimite(caderno);
}
