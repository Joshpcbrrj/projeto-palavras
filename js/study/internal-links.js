/**
 * Links internos das notas (E02, Decisão 57f) e da Nota de cada conteúdo (Prompt 3, parte 2b):
 * de uma nota para uma lição ou outra nota do mesmo Caderno, no app, no PDF e no EPUB.
 *
 * O link é um link Markdown comum: o identificador no endereço e o número e o título no
 * título do link, `[a letra](#licao:l7 "Lição 3 · Yesterday")`. O app resolve pelo `id`; sem
 * ele (a recuperação pelas páginas cria ids novos), pelo número e pelo título e, se o número
 * mudou, pelo título quando ele é único. Sem nenhum dos dois, o link está quebrado e aparece
 * como texto, com aviso. `refreshLinks` regrava os links refeitos no próximo download.
 *
 * Funções puras.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { MAX_NOTE_SIZE } from '../contracts/fields.js';
import { translate } from '../services/i18n.js';
import { notebookNotes } from './notebook.js';

export const LINK_STATES = Object.freeze({ ID: 'id', REBUILT: 'refeito', BROKEN: 'quebrado' });

/** Aviso do link que não aponta para nada do Caderno. */
export const BROKEN_LINK_NOTICE =
  'Link quebrado: o conteúdo ou a nota não existe mais neste Caderno.';

const WORDS = { licao: 'Conteúdo', nota: 'Nota' };

/** Lições ou notas do Caderno, conforme o destino do link. */
const targetsOf = (notebook, destino) =>
  destino === 'licao' ? notebook.sessoes : notebookNotes(notebook);

/** "Lição 3 · Yesterday" ou "Nota 2 · Diário", no idioma da interface. */
const titleFor = (destino, numero, titulo, language) =>
  `${translate(`${WORDS[destino]} ${numero}`, language)} · ${titulo}`;

/** Título de um link resolvido ("Lição 3 · Yesterday"), no idioma da interface. */
export const resolvedTitle = (resolved, language = DEFAULT_UI_LANGUAGE) =>
  titleFor(resolved.destino, resolved.numero, resolved.titulo, language);

/**
 * Título do link para uma lição ou nota do Caderno, ou `null` se ela não existe.
 * @param {object} notebook
 * @param {'licao'|'nota'} destino
 * @param {string} id
 * @param {string} [language]
 */
export function linkTitle(notebook, destino, id, language = DEFAULT_UI_LANGUAGE) {
  const index = targetsOf(notebook, destino).findIndex((target) => target.id === id);
  if (index < 0) return null;
  return titleFor(destino, index + 1, targetsOf(notebook, destino)[index].titulo, language);
}

/**
 * Número e título de um título de link, em qualquer idioma: o primeiro número antes do
 * primeiro " · " e o resto depois dele. Sem esse formato, `null`.
 * @returns {{numero: number, titulo: string}|null}
 */
export function parseLinkTitle(title) {
  const match = String(title ?? '').match(/^[^·]*?(\d+)[^·\d]* · (.+)$/u);
  return match ? { numero: Number(match[1]), titulo: match[2].trim() } : null;
}

/**
 * Lições e notas do Caderno, na ordem, para a barra de formatação ("Link"): a pessoa escolhe
 * o destino em vez de digitar o id.
 * @returns {{destino: string, id: string, href: string, titulo: string}[]}
 */
export function linkTargets(notebook, language = DEFAULT_UI_LANGUAGE) {
  return ['licao', 'nota'].flatMap((destino) =>
    targetsOf(notebook, destino).map((target, i) => ({
      destino,
      id: target.id,
      href: `#${destino}:${target.id}`,
      titulo: titleFor(destino, i + 1, target.titulo, language),
    }))
  );
}

/**
 * Resolve um link interno (o `link` de um trecho de `parseMarkdown`).
 * @param {object} notebook
 * @param {{destino: 'licao'|'nota', id: string, titulo: string}} link
 * @returns {{estado: string, destino: string, id: string, numero?: number, titulo?: string}}
 */
export function resolveLink(notebook, link) {
  const targets = targetsOf(notebook, link.destino);
  const found = (index, estado) => ({
    estado,
    destino: link.destino,
    id: targets[index].id,
    numero: index + 1,
    titulo: targets[index].titulo,
  });
  const byId = targets.findIndex((target) => target.id === link.id);
  if (byId >= 0) return found(byId, LINK_STATES.ID);
  const read = parseLinkTitle(link.titulo);
  if (read) {
    if (targets[read.numero - 1]?.titulo === read.titulo) {
      return found(read.numero - 1, LINK_STATES.REBUILT);
    }
    const same = targets.flatMap((target, i) => (target.titulo === read.titulo ? [i] : []));
    if (same.length === 1) return found(same[0], LINK_STATES.REBUILT);
  }
  return { estado: LINK_STATES.BROKEN, destino: link.destino, id: link.id };
}

/** Link interno no texto cru da nota (o que vem depois de `\` não é link). */
const RAW_LINK = /(\\?)\[([^\]\n]+)\]\(#(licao|nota):([A-Za-z0-9._-]{1,100})(?: +"([^"\n]*)")?\)/g;

/**
 * Links internos do texto cru de uma nota, na ordem (os escapados com `\` não contam).
 * @param {string} markdown
 * @returns {{texto: string, destino: 'licao'|'nota', id: string, titulo: string}[]}
 */
export function noteLinks(markdown) {
  return [...markdown.matchAll(RAW_LINK)]
    .filter(([, escaped]) => !escaped)
    .map(([, , texto, destino, id, titulo = '']) => ({ texto, destino, id, titulo }));
}

/**
 * Troca o id dos links de uma nota pelos ids novos (a combinação de cópias, Estabilização 09):
 * só o id muda; o texto, o título do link e o resto da nota continuam iguais.
 * @param {string} markdown
 * @param {{licao: Map<string, string>, nota: Map<string, string>}} ids id antigo → id novo
 */
export function remapLinks(markdown, ids) {
  return markdown.replace(RAW_LINK, (whole, escaped, label, destino, id, title) => {
    const newId = ids[destino].get(id);
    if (escaped || !newId) return whole;
    return `[${label}](#${destino}:${newId}${title === undefined ? '' : ` "${title}"`})`;
  });
}

/** O texto de uma nota com os links regravados; se passaria do limite da nota, fica como está. */
function refreshedMarkdown(notebook, markdown, language) {
  const refreshed = markdown.replace(RAW_LINK, (whole, escaped, label, destino, id, title = '') => {
    if (escaped) return whole;
    const resolved = resolveLink(notebook, { destino, id, titulo: title });
    if (resolved.estado === LINK_STATES.BROKEN) return whole;
    const read = parseLinkTitle(title);
    const current = read?.numero === resolved.numero && read.titulo === resolved.titulo;
    if (resolved.estado === LINK_STATES.ID && current) return whole;
    const newTitle = current
      ? title
      : titleFor(destino, resolved.numero, resolved.titulo, language).replace(/"/g, "'");
    return `[${label}](#${destino}:${resolved.id} "${newTitle}")`;
  });
  return refreshed.length > MAX_NOTE_SIZE ? markdown : refreshed;
}

/**
 * Regrava os links das notas e da Nota de cada conteúdo que mudaram: o id refeito e o título
 * com o número e o título atuais (ou um título que faltava). Um título no idioma de outra
 * interface, com o mesmo número e título, fica como está. Só o link muda: o resto do texto,
 * `dataEdicao` e `edicoes` continuam iguais. Sem mudança, devolve o mesmo Caderno.
 * @param {object} notebook
 * @param {string} [language] idioma dos títulos regravados
 */
export function refreshLinks(notebook, language = DEFAULT_UI_LANGUAGE) {
  const refresh = (list, field) => {
    let changed = false;
    const result = list.map((item) => {
      if (!item[field]) return item;
      const markdown = refreshedMarkdown(notebook, item[field], language);
      if (markdown === item[field]) return item;
      changed = true;
      return { ...item, [field]: markdown };
    });
    return changed ? result : null;
  };
  const notes = refresh(notebookNotes(notebook), 'markdown');
  const lessons = refresh(notebook.sessoes ?? [], 'notaConteudo');
  if (!notes && !lessons) return notebook;
  return {
    ...notebook,
    ...(notes ? { notas: notes } : {}),
    ...(lessons ? { sessoes: lessons } : {}),
  };
}
