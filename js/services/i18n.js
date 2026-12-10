/**
 * Tradução da interface. O código escreve os textos em português; os catálogos de
 * js/i18n/ (um por idioma de IDIOMAS_INTERFACE, menos o pt-BR, que é a origem) trazem a
 * tradução, com o texto em português como chave.
 */

import { IDIOMA_INTERFACE_PADRAO, IDIOMAS_INTERFACE } from '../config.js';
import { settings } from './settings.js';
import enUS from '../i18n/en-US.js';
import esES from '../i18n/es-ES.js';
import frFR from '../i18n/fr-FR.js';
import jaJP from '../i18n/ja-JP.js';
import zhCN from '../i18n/zh-CN.js';
import ruRU from '../i18n/ru-RU.js';
import itIT from '../i18n/it-IT.js';

const CATALOGO = {
  'en-US': enUS,
  'es-ES': esES,
  'fr-FR': frFR,
  'ja-JP': jaJP,
  'zh-CN': zhCN,
  'ru-RU': ruRU,
  'it-IT': itIT,
};

const ATRIBUTOS_TRADUZIVEIS = ['aria-label', 'placeholder', 'title', 'alt'];
const textosOriginais = new WeakMap();
const ultimasTraducoes = new WeakMap();
const atributosOriginais = new WeakMap();
const ultimosAtributos = new WeakMap();
let observador;

function normalizar(texto) {
  return String(texto).replace(/\s+/g, ' ').trim();
}

// Chaves com marcadores, como "Estudar palavras capturadas ({n})", reconhecem textos com
// números ou nomes. O formato do valor depende do nome do marcador; o valor capturado é
// mantido como está, exceto em {t}, que também é traduzido (idiomas, estados, erros).
const MARCADOR = /\{(\w+)\}/g;
const FORMATOS = { n: '\\d+', atual: '\\d+', total: '\\d+', v: '[\\d.,]+' };
const textoFixo = (chave) => chave.replace(MARCADOR, '').length;

function compilarModelo(chave) {
  const partes = chave.split(MARCADOR);
  const padrao = partes.map((parte, i) =>
    i % 2
      ? `(?<${parte}>${FORMATOS[parte] || '.+?'})`
      : parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  return { chave, regex: new RegExp(`^${padrao.join('')}$`, 'u') };
}

// Os mais específicos (com mais texto fixo) são testados primeiro.
const MODELOS = [...new Set(Object.values(CATALOGO).flatMap(Object.keys))]
  .filter((chave) => chave.search(MARCADOR) !== -1)
  .sort((a, b) => textoFixo(b) - textoFixo(a))
  .map(compilarModelo);

function traduzirModelo(original, idioma) {
  const catalogo = CATALOGO[idioma];
  for (const { chave, regex } of MODELOS) {
    const achado = catalogo[chave] && regex.exec(original);
    if (!achado) continue;
    return catalogo[chave].replace(MARCADOR, (marcador, nome) => {
      const valor = achado.groups[nome];
      if (valor === undefined) return marcador;
      return nome === 't' ? buscarTraducao(valor, idioma) || valor : valor;
    });
  }
  return undefined;
}

function buscarTraducao(texto, idioma) {
  const catalogo = CATALOGO[idioma];
  if (!catalogo) return undefined;
  const original = normalizar(texto);
  if (catalogo[original]) return catalogo[original];
  const estadoItem = original.match(/^(Palavra|Frase) (\d+) de (\d+)$/);
  if (estadoItem) {
    const chave = `${estadoItem[1]} {atual} de {total}`;
    if (catalogo[chave]) {
      return catalogo[chave].replace('{atual}', estadoItem[2]).replace('{total}', estadoItem[3]);
    }
  }
  const progressoPagina = original.match(/^Página (\d+) de (\d+)$/);
  if (progressoPagina && catalogo['Página {atual} de {total}']) {
    return catalogo['Página {atual} de {total}']
      .replace('{atual}', progressoPagina[1])
      .replace('{total}', progressoPagina[2]);
  }
  const progresso = original.match(/^Frase (\d+) de (\d+)$/);
  if (progresso && catalogo['Frase {atual} de {total}']) {
    return catalogo['Frase {atual} de {total}']
      .replace('{atual}', progresso[1])
      .replace('{total}', progresso[2]);
  }
  const quantidadeVozes = original.match(
    /^(\d+) voz\(es\) disponível\(is\)\. Dica: no Edge e no Chrome há vozes online mais naturais\.$/
  );
  if (
    quantidadeVozes &&
    catalogo['{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.']
  ) {
    return catalogo[
      '{n} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.'
    ].replace('{n}', quantidadeVozes[1]);
  }
  const modelo = traduzirModelo(original, idioma);
  if (modelo) return modelo;
  const comIcone = original.match(/^((?:\p{Extended_Pictographic}|[←✕★])\uFE0F?\s+)(.+)$/u);
  const semIcone = comIcone && buscarTraducao(comIcone[2], idioma);
  if (semIcone) return `${comIcone[1]}${semIcone}`;
  const numeroFrase = original.match(/^Ouvir tradução da frase (\d+)$/);
  if (numeroFrase && catalogo['Ouvir tradução da frase {n}']) {
    return catalogo['Ouvir tradução da frase {n}'].replace('{n}', numeroFrase[1]);
  }
  const comBandeira = original.match(/^(\p{Regional_Indicator}{2}\s+)(.+)$/u);
  const nome = comBandeira && catalogo[comBandeira[2]];
  return nome ? `${comBandeira[1]}${nome}` : undefined;
}

export function traduzir(texto, idioma = settings.get('idiomaInterface')) {
  return buscarTraducao(texto, idioma) || texto;
}

function ignorarTexto(no) {
  const elemento = no.nodeType === Node.ELEMENT_NODE ? no : no.parentElement;
  return Boolean(
    elemento?.closest(
      '[contenteditable="true"], [data-i18n-ignore], #leitorTexto, #flashcardTexto, textarea, .material__titulo, .material__texto, .lista-itens__texto, .flashcard__contexto'
    )
  );
}

function traduzirSubarvore(raiz, idioma) {
  if (!raiz) return;
  const texto = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (texto.nextNode()) {
    const no = texto.currentNode;
    if (ignorarTexto(no)) continue;
    const atual = no.nodeValue;
    if (!textosOriginais.has(no) || atual !== ultimasTraducoes.get(no)) {
      textosOriginais.set(no, atual);
    }
    const original = textosOriginais.get(no);
    const traducao = buscarTraducao(original, idioma) || original.trim();
    const inicio = original.search(/\S|$/);
    const fim = original.search(/\s*$/);
    const formatada = `${original.slice(0, inicio)}${traducao}${original.slice(fim)}`;
    if (atual !== formatada) no.nodeValue = formatada;
    ultimasTraducoes.set(no, formatada);
  }

  const elementos = [raiz, ...(raiz.querySelectorAll?.('*') || [])];
  for (const elemento of elementos) {
    if (elemento.closest?.('[contenteditable="true"], [data-i18n-ignore]')) continue;
    for (const atributo of ATRIBUTOS_TRADUZIVEIS) {
      const valor = elemento.getAttribute?.(atributo);
      if (!valor) continue;
      let originais = atributosOriginais.get(elemento);
      if (!originais) {
        originais = new Map();
        atributosOriginais.set(elemento, originais);
      }
      let aplicados = ultimosAtributos.get(elemento);
      if (!aplicados) {
        aplicados = new Map();
        ultimosAtributos.set(elemento, aplicados);
      }
      if (!originais.has(atributo) || valor !== aplicados.get(atributo)) {
        originais.set(atributo, valor);
      }
      const original = originais.get(atributo);
      const traducao = buscarTraducao(original, idioma) || original;
      if (valor !== traducao) elemento.setAttribute(atributo, traducao);
      aplicados.set(atributo, traducao);
    }
  }
}

export function aplicarIdiomaInterface(idioma) {
  const locale = IDIOMAS_INTERFACE[idioma] ? idioma : IDIOMA_INTERFACE_PADRAO;
  const seletor = document.getElementById('idiomaInterface');
  if (seletor) seletor.value = locale;
  document.documentElement.lang = locale;
  traduzirSubarvore(document.body, locale);
  document.dispatchEvent(
    new CustomEvent('idioma-interface-alterado', { detail: { idioma: locale } })
  );
  return locale;
}

export function iniciarIdiomaInterface() {
  const seletor = document.getElementById('idiomaInterface');
  if (!seletor) return;
  seletor.value = settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;
  aplicarIdiomaInterface(seletor.value);
  seletor.addEventListener('change', () => {
    settings.set('idiomaInterface', seletor.value);
    aplicarIdiomaInterface(seletor.value);
  });

  observador?.disconnect();
  observador = new MutationObserver((mutacoes) => {
    const idioma = settings.get('idiomaInterface') || IDIOMA_INTERFACE_PADRAO;
    for (const mutacao of mutacoes) {
      if (mutacao.type === 'characterData') {
        traduzirSubarvore(mutacao.target.parentElement, idioma);
      } else if (mutacao.type === 'attributes') {
        traduzirSubarvore(mutacao.target, idioma);
      } else {
        mutacao.addedNodes.forEach((no) => {
          if (no.nodeType === Node.ELEMENT_NODE) traduzirSubarvore(no, idioma);
          else if (no.nodeType === Node.TEXT_NODE) traduzirSubarvore(no.parentElement, idioma);
        });
      }
    }
  });
  observador.observe(document.body, {
    attributes: true,
    attributeFilter: ATRIBUTOS_TRADUZIVEIS,
    childList: true,
    subtree: true,
    characterData: true,
  });
}

/** Chaves (textos de origem em português) presentes no catálogo de um idioma. */
export function chavesDoCatalogo(idioma) {
  return Object.keys(CATALOGO[idioma] || {});
}
