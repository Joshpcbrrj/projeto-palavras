/**
 * Cópias do mesmo Caderno no card "Cadernos abertos" (Estabilização 09, Decisão 88).
 *
 * - O painel do conflito: duas cópias diferentes da mesma versão bloqueiam o Caderno até a
 *   pessoa comparar ou continuar com uma delas. A e B se distinguem pela letra, pelo contorno
 *   (cheio e tracejado), pelo nome do arquivo e por "Cópia já aberta" e "Aberta depois", sem
 *   depender de cor.
 * - O diálogo "Comparar as cópias", em duas fases: escolher por campo (cada diferença começa
 *   com a base, e o que só existe numa cópia começa incluído) e o resumo, com os links que vão
 *   quebrar e o erro de validação antes de aplicar. Cancelar, em qualquer fase, não muda nada.
 *
 * As regras são as funções puras de `study/notebook-conflicts.js`; o resultado fica em memória,
 * no card, até o download.
 */

import { BASE_LANGUAGES, LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG } from '../../config.js';
import { html } from '../../core/dom.js';
import { notebookNotes } from '../../study/notebook.js';
import {
  LESSON_GROUPS,
  SIDES,
  compareNotebooks,
  defaultChoices,
  followsText,
  mergeNotebooks,
  onlyKey,
} from '../../study/notebook-conflicts.js';
import { REVIEW_MODE_TEXTS } from '../../study/notebook-content.js';
import { notebookType } from '../../study/notebook-types.js';
import {
  applyCombinedCopies,
  copiesToCompare,
  keepConflictSide,
} from '../../study/open-notebooks.js';
import { confirmDialog, openDialog } from '../dialog.js';
import { toast } from '../toast.js';

/** Textos do painel e do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const CONFLICT_TEXTS = Object.freeze({
  titulo: 'Há duas cópias diferentes deste Caderno na versão {n}.',
  explica: 'Escolha como continuar. Os arquivos no seu aparelho não mudam.',
  jaAberta: 'Cópia já aberta',
  depois: 'Aberta depois',
  pendente: 'Com mudanças ainda não baixadas',
  comparar: '⚖️ Comparar e escolher',
  soA: 'Continuar só com A',
  soB: 'Continuar só com B',
  suspenso: 'Revisar, editar, adicionar conteúdo, notas e baixar voltam depois da escolha.',
  aviso:
    'Há cópias diferentes do mesmo Caderno. Escolha como continuar no card "Cadernos abertos".',
  bloqueado:
    'Este Caderno tem duas cópias diferentes. Escolha como continuar no card "Cadernos abertos".',
  descartarTitulo: 'Descartar as mudanças da cópia A?',
  descartarMensagem:
    'A cópia A tem mudanças ainda não baixadas. Ao continuar só com B, essas mudanças saem desta página.',
  mantida: 'Pronto: o Caderno continua com a cópia escolhida.',
  compararVersao: '⚖️ Comparar com "{arquivo}"',
  dialogo: 'Comparar as cópias de "{titulo}"',
  base: '(base)',
  faseEscolher: '1. Escolher',
  faseResumo: '2. Resumo',
  fases: 'Etapas',
  caderno: 'Caderno',
  diferencas1: '1 diferença',
  diferencas: '{n} diferenças',
  manterDois: 'Manter as duas cópias deste conteúdo',
  manterDoisAjuda: 'A cópia de B entra como um conteúdo novo, logo depois da de A.',
  ficarA: 'Ficar com A',
  ficarB: 'Ficar com B',
  ficarDois: 'Manter as duas',
  notaDoisAjuda: 'A nota de B entra como uma nota nova, logo depois da de A.',
  acompanha: 'Os itens de A e B são diferentes, então esta parte acompanha o texto escolhido.',
  acompanhaA: 'Acompanha o texto (A)',
  acompanhaB: 'Acompanha o texto (B)',
  exclusivos: 'Só numa das cópias',
  semDiferencas: 'As duas cópias têm os mesmos conteúdos, notas e campos.',
  cancelar: 'Cancelar',
  verResumo: 'Ver resumo',
  voltar: 'Voltar',
  aplicar: 'Aplicar no Caderno aberto',
  resumo: 'Resumo da combinação',
  conteudos: 'Conteúdos no resultado: {n}',
  iguais: 'Iguais nas duas cópias: {n}',
  comEscolhas: 'Com escolhas: {n}',
  soDeA: 'Só de A, incluídos: {n}',
  soDeB: 'Só de B, incluídos: {n}',
  camposA: 'Escolhas de A: {n}',
  camposB: 'Escolhas de B: {n}',
  dois: 'Mantidos os dois: {n}',
  notas: 'Notas: {n}',
  dias: 'Dias de estudo das duas cópias, juntados: {n}',
  versao: 'A versão nova sai como versão {n} quando você baixar.',
  quebrado: 'Este link vai aparecer como link quebrado, porque o destino ficou de fora:',
  erro: 'Não dá para aplicar esta combinação.',
  combinadas: 'Cópias combinadas. Baixe o Caderno para guardar o resultado.',
  selo: 'Cópias combinadas, ainda não baixado',
  vazio: '—',
});

/** Nomes dos campos do Caderno e dos grupos de um conteúdo, na tela. */
const FIELD_LABELS = Object.freeze({
  titulo: 'Título',
  criador: 'Criador',
  tipo: 'Tipo',
  idioma: 'Idioma',
  imagemCapa: 'Capa',
  revisao: 'Modo de revisão',
  notasAtivas: 'Seção "Notas" no PDF e no EPUB',
});

const GROUP_LABELS = Object.freeze({
  [LESSON_GROUPS.TITLE]: 'Título',
  [LESSON_GROUPS.TEXT]: 'Texto',
  [LESSON_GROUPS.METADATA]: 'Tipo e datas',
  [LESSON_GROUPS.TAGS]: 'Etiquetas',
  [LESSON_GROUPS.FIELDS]: 'Campos',
  [LESSON_GROUPS.TRANSLATION]: 'Tradução',
  [LESSON_GROUPS.NOTE]: 'Nota',
  [LESSON_GROUPS.REVIEW]: 'Revisão',
  [LESSON_GROUPS.OTHER]: 'Outros campos',
});

/** Valores curtos para cada opção (traduzidos pelo catálogo). */
const VALUE_TEXTS = Object.freeze({
  comCapa: 'Com capa',
  semCapa: 'Sem capa',
  ligada: 'Ligada',
  desligada: 'Desligada',
  itens: '{n} itens',
  linhas: '{n} linhas',
  semEtiquetas: 'Sem etiquetas',
  semCampos: 'Sem campos',
  semTraducao: 'Sem tradução',
  semNota: 'Sem Nota',
  revisarEm: 'Revisar em {data}',
  etapa: 'Etapa {n}',
  foraDoEstudo: 'Fora do estudo',
  semRevisao: 'Sem data de revisão',
  marcados: 'Itens marcados: {n}',
  daCopia: 'Como está nesta cópia',
});

/** Letra da cópia: o contorno cheio (A) ou tracejado (B), sem depender de cor. */
const letterHtml = (side) =>
  html`<span class="conflict-letter conflict-letter--${side}" aria-hidden="true"
    >${side.toUpperCase()}</span
  >`;

/** Texto com o valor no lugar do marcador (o catálogo traduz pelo modelo). */
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_marker, name) => String(values[name]));

/**
 * Painel do Caderno em conflito: as duas cópias e as três saídas. As outras ações do card
 * (revisar, editar, notas e baixar) ficam suspensas até a escolha.
 * @param {object} openEntry
 * @param {number} index
 */
export function conflictPanelHtml(openEntry, index) {
  const { a, b } = openEntry.conflict;
  const t = CONFLICT_TEXTS;
  const copy = (side, data, label) => {
    const notes = notebookNotes(data.caderno).length;
    return html`<li class="conflict-copy conflict-copy--${side}">
      <p class="conflict-copy__name">
        ${letterHtml(side)}
        <span class="sr-only">${side === SIDES.A ? 'A' : 'B'}:</span>
        <strong data-i18n-ignore>${data.fileName}</strong>
      </p>
      <p class="material__meta">
        <span>${label}</span> · <span>${fill('Versão {n}', { n: data.versaoConteudo })}</span> ·
        <span
          >${
            data.caderno.sessoes.length === 1
              ? '1 conteúdo'
              : fill('{n} conteúdos', { n: data.caderno.sessoes.length })
          }</span
        >
        · <span>${fill('Notas: {n}', { n: notes })}</span>
      </p>
      ${
        side === SIDES.A && openEntry.pendingDownload
          ? html`<p class="badge badge--notice">${t.pendente}</p>`
          : ''
      }
    </li>`;
  };
  return html`<div
    class="notebook-notice conflict-panel"
    data-conflict-panel="${index}"
    role="group"
    aria-labelledby="conflictTitle${index}"
  >
    <p id="conflictTitle${index}"><strong>${fill(t.titulo, { n: a.versaoConteudo })}</strong></p>
    <p>${t.explica}</p>
    <ul class="conflict-copies">
      ${copy(SIDES.A, { ...a, caderno: openEntry.caderno }, t.jaAberta)}
      ${copy(SIDES.B, b, t.depois)}
    </ul>
    <div class="actions">
      <button type="button" class="btn btn--primary btn--small" data-conflict-compare="${index}">
        ${t.comparar}
      </button>
      <button type="button" class="btn btn--secondary btn--small" data-conflict-keep="a" data-notebook="${index}">
        ${t.soA}
      </button>
      <button type="button" class="btn btn--secondary btn--small" data-conflict-keep="b" data-notebook="${index}">
        ${t.soB}
      </button>
    </div>
    <p class="field__help">${t.suspenso}</p>
  </div>`;
}

/** Botões "Comparar com" do aviso de versões: um por arquivo de outra versão com os dados. */
export function compareVersionButtonsHtml(files, index) {
  if (!files.length) return '';
  return html`<div class="actions" data-compare-versions>
    ${files.map(
      (file) => html`<button
        type="button"
        class="btn btn--secondary btn--small"
        data-compare-version="${file.fileName}"
        data-notebook="${index}"
      >
        ${fill(CONFLICT_TEXTS.compararVersao, { arquivo: file.fileName })}
      </button>`
    )}
  </div>`;
}

/** Trecho curto de um texto, para a opção. */
const snippet = (text) => {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  return clean.length > 80 ? `${clean.slice(0, 79)}…` : clean;
};

/** Valor de um campo do Caderno, curto, para a opção. */
function notebookValue(field, notebook) {
  const value = notebook[field];
  const v = VALUE_TEXTS;
  if (field === 'tipo') return NOTEBOOK_TYPE_CATALOG[notebookType(notebook)].nome;
  if (field === 'idioma') return BASE_LANGUAGES[value]?.nome ?? value;
  if (field === 'imagemCapa') return value ? v.comCapa : v.semCapa;
  if (field === 'notasAtivas') return value === false ? v.desligada : v.ligada;
  if (field === 'revisao') {
    if (!value || value.modo === 'escada') return REVIEW_MODE_TEXTS.escada;
    if (value.modo === 'nenhum') return REVIEW_MODE_TEXTS.nenhum;
    return value.dias === 1
      ? REVIEW_MODE_TEXTS.umDia
      : fill(REVIEW_MODE_TEXTS.varios, { n: value.dias });
  }
  return value === undefined ? CONFLICT_TEXTS.vazio : { user: value };
}

/** Valor de um grupo de um conteúdo, curto, para a opção. */
function lessonValue(group, lesson) {
  const v = VALUE_TEXTS;
  const content = lesson.conteudo;
  if (group === LESSON_GROUPS.TITLE) return { user: lesson.titulo };
  if (group === LESSON_GROUPS.TEXT) {
    const list = content.itens ?? content.texto.split('\n').filter((line) => line.trim());
    const count = fill(content.itens ? v.itens : v.linhas, { n: list.length });
    return { text: count, user: snippet(list.join(' · ')) };
  }
  if (group === LESSON_GROUPS.METADATA) {
    const type = LESSON_TYPE_CATALOG[lesson.tipo ?? lesson.modo]?.nome ?? lesson.modo;
    return { text: type, user: `${lesson.dataCriacao} ${lesson.horaCriacao ?? ''}`.trim() };
  }
  if (group === LESSON_GROUPS.TAGS) {
    return lesson.etiquetas?.length ? { user: lesson.etiquetas.join(', ') } : v.semEtiquetas;
  }
  if (group === LESSON_GROUPS.FIELDS) {
    const fields = Object.entries(lesson.campos ?? {});
    return fields.length
      ? { user: fields.map(([key, value]) => `${key}: ${value}`).join(' · ') }
      : v.semCampos;
  }
  if (group === LESSON_GROUPS.TRANSLATION) {
    const translation = content.traducao ?? content.traducaoAlinhada;
    if (!translation) return v.semTraducao;
    return { user: snippet(Array.isArray(translation) ? translation.join(' · ') : translation) };
  }
  if (group === LESSON_GROUPS.NOTE) {
    return lesson.notaConteudo ? { user: snippet(lesson.notaConteudo) } : v.semNota;
  }
  if (group === LESSON_GROUPS.REVIEW) {
    const parts = [
      lesson.dataRevisao ? fill(v.revisarEm, { data: lesson.dataRevisao }) : v.semRevisao,
      fill(v.etapa, { n: lesson.etapaRevisao + 1 }),
    ];
    if (lesson.estudar === false) parts.push(v.foraDoEstudo);
    const marked =
      (content.progresso ?? []).filter(Boolean).length + (content.marcacoesTexto ?? []).length;
    if (marked) parts.push(fill(v.marcados, { n: marked }));
    return { list: parts };
  }
  return v.daCopia;
}

/** Desenha um valor: texto do app (traduzido) ou conteúdo da pessoa (não traduzido). */
function valueHtml(value) {
  if (typeof value === 'string') return html`<small>${value}</small>`;
  if (value.list)
    return html`<small>${value.list.map((part, i) => html`${i ? ' · ' : ''}<span>${part}</span>`)}</small>`;
  return html`<small
    >${value.text ? html`<span>${value.text}</span> · ` : ''}<span data-i18n-ignore
      >${value.user}</span
    ></small
  >`;
}

/** Uma opção de rádio, com o rótulo e o valor curto. */
function optionHtml({ name, value, checked, disabled = false, label, detail, describedBy }) {
  return html`<label class="conflict-option">
    <input
      type="radio"
      name="${name}"
      value="${value}"
      ${checked ? html`checked` : ''}
      ${disabled ? html`disabled` : ''}
      ${describedBy ? html`aria-describedby="${describedBy}"` : ''}
    />
    <span class="conflict-option__text"
      >${value === SIDES.BOTH ? '' : letterHtml(value)}<span>${label}</span>${valueHtml(detail)}</span
    >
  </label>`;
}

/** Linha de um campo: o nome e as opções A e B (e "Manter as duas", nas notas). */
function fieldHtml({ name, label, a, b, side, locked = null, both = null }) {
  const t = CONFLICT_TEXTS;
  const helpId = `${name}-ajuda`;
  return html`<fieldset class="conflict-field" data-conflict-field="${name}">
    <legend>${label}</legend>
    <div class="conflict-options ${both ? 'conflict-options--three' : ''}">
      ${optionHtml({
        name,
        value: SIDES.A,
        checked: side === SIDES.A,
        disabled: Boolean(locked),
        label: locked && locked === SIDES.A ? t.acompanhaA : t.ficarA,
        detail: a,
        describedBy: locked ? helpId : null,
      })}
      ${optionHtml({
        name,
        value: SIDES.B,
        checked: side === SIDES.B,
        disabled: Boolean(locked),
        label: locked && locked === SIDES.B ? t.acompanhaB : t.ficarB,
        detail: b,
        describedBy: locked ? helpId : null,
      })}
      ${both ? optionHtml({ name, value: SIDES.BOTH, checked: side === SIDES.BOTH, label: t.ficarDois, detail: both }) : ''}
    </div>
    ${locked ? html`<p class="conflict-field__help" id="${helpId}">ℹ️ ${t.acompanha}</p>` : ''}
  </fieldset>`;
}

/** Um conteúdo com diferenças: "Manter as duas cópias" e um campo por grupo diferente. */
function lessonHtml(lesson, choice, n) {
  const t = CONFLICT_TEXTS;
  const total = lesson.groups.length;
  return html`<fieldset class="conflict-group" data-conflict-lesson="${lesson.id}">
    <legend>
      <span>${fill('Conteúdo {n}', { n: lesson.numeroA })}</span> ·
      <span data-i18n-ignore>${lesson.a.titulo}</span> —
      <span>${total === 1 ? t.diferencas1 : fill(t.diferencas, { n: total })}</span>
    </legend>
    <label class="conflict-both">
      <input type="checkbox" data-conflict-both="${lesson.id}" ${choice.both ? html`checked` : ''}
        aria-describedby="conflict-both-${n}" />
      <span>${t.manterDois}</span>
    </label>
    <p class="field__help" id="conflict-both-${n}">${t.manterDoisAjuda}</p>
    ${
      choice.both
        ? ''
        : lesson.groups.map((group) =>
            fieldHtml({
              name: `licao-${n}-${group}`,
              label: GROUP_LABELS[group],
              a: lessonValue(group, lesson.a),
              b: lessonValue(group, lesson.b),
              side: followsText(lesson, group)
                ? choice.groups[LESSON_GROUPS.TEXT]
                : choice.groups[group],
              locked: followsText(lesson, group) ? choice.groups[LESSON_GROUPS.TEXT] : null,
            })
          )
    }
  </fieldset>`;
}

/** Fase 1: as diferenças do Caderno, dos conteúdos e das notas, e o que só existe numa cópia. */
function chooseHtml(comparison, choices) {
  const t = CONFLICT_TEXTS;
  const only = [
    ...comparison.onlyA.lessons.map((item) => ({ side: SIDES.A, kind: 'licao', item })),
    ...comparison.onlyB.lessons.map((item) => ({ side: SIDES.B, kind: 'licao', item })),
    ...comparison.onlyA.notes.map((item) => ({ side: SIDES.A, kind: 'nota', item })),
    ...comparison.onlyB.notes.map((item) => ({ side: SIDES.B, kind: 'nota', item })),
  ];
  if (!comparison.differs)
    return html`<p class="notebook-notice" role="note">${t.semDiferencas}</p>`;
  return html`${
    comparison.notebook.length
      ? html`<fieldset class="conflict-group" data-conflict-notebook>
          <legend>${t.caderno}</legend>
          ${comparison.notebook.map(({ field }) =>
            fieldHtml({
              name: `caderno-${field}`,
              label: FIELD_LABELS[field],
              a: notebookValue(field, comparison.copies.a),
              b: notebookValue(field, comparison.copies.b),
              side: choices.notebook[field],
            })
          )}
        </fieldset>`
      : ''
  }${comparison.lessons.map((lesson, n) => lessonHtml(lesson, choices.lessons[lesson.id], n))}${comparison.notes.map(
    (note, n) => html`<fieldset class="conflict-group" data-conflict-note="${note.id}">
      <legend>
        <span>${fill('Nota {n}', { n: note.numeroA })}</span> ·
        <span data-i18n-ignore>${note.a.titulo}</span>
      </legend>
      ${fieldHtml({
        name: `nota-${n}`,
        label: GROUP_LABELS[LESSON_GROUPS.TEXT],
        a: { user: snippet(`${note.a.titulo}: ${note.a.markdown}`) },
        b: { user: snippet(`${note.b.titulo}: ${note.b.markdown}`) },
        side: choices.notes[note.id],
        both: t.notaDoisAjuda,
      })}
    </fieldset>`
  )}${
    only.length
      ? html`<fieldset class="conflict-group" data-conflict-only>
          <legend>${t.exclusivos}</legend>
          ${only.map(
            ({ side, kind, item }) => html`<label class="conflict-only">
              <input
                type="checkbox"
                data-conflict-include="${onlyKey(side, kind, item.id)}"
                ${choices.include[onlyKey(side, kind, item.id)] ? html`checked` : ''}
              />
              ${letterHtml(side)}
              <span class="sr-only">${side === SIDES.A ? 'A' : 'B'}:</span>
              <span>${fill(kind === 'licao' ? 'Conteúdo {n}' : 'Nota {n}', { n: item.numero })}</span>
              · <span data-i18n-ignore>${item.titulo}</span>
            </label>`
          )}
        </fieldset>`
      : ''
  }`;
}

/** Fase 2: o resumo, os links que vão quebrar e o erro de validação. */
function summaryHtml(result) {
  const t = CONFLICT_TEXTS;
  const s = result.summary;
  const lines = [
    fill(t.conteudos, { n: s.lessons }),
    fill(t.iguais, { n: s.identical }),
    fill(t.comEscolhas, { n: s.withChoices }),
    fill(t.soDeA, { n: s.onlyA }),
    fill(t.soDeB, { n: s.onlyB }),
    fill(t.camposA, { n: s.fromA }),
    fill(t.camposB, { n: s.fromB }),
    fill(t.dois, { n: s.both }),
    fill(t.notas, { n: s.notes }),
    fill(t.dias, { n: s.studyDays }),
    fill(t.versao, { n: s.version }),
  ];
  return html`<ul class="conflict-summary" data-conflict-summary>
      ${lines.map((line) => html`<li>${line}</li>`)}
    </ul>
    ${
      s.brokenLinks.length
        ? html`<div class="notebook-notice" role="alert" data-conflict-broken>
            <p>⚠️ ${t.quebrado}</p>
            <ul>
              ${s.brokenLinks.map(
                (link) => html`<li data-i18n-ignore>${link.nota}: "${link.texto}"</li>`
              )}
            </ul>
          </div>`
        : ''
    }
    ${
      result.error
        ? html`<div class="notebook-notice" role="alert" data-conflict-error>
            <p><strong>${t.erro}</strong></p>
            <p>${result.error.message}</p>
          </div>`
        : ''
    }`;
}

/** Cabeçalho das duas fases: quem é A, quem é B, a base e a etapa atual. */
function headerHtml(copies, base, phase) {
  const t = CONFLICT_TEXTS;
  const copy = (side, data) => html`<li>
    ${letterHtml(side)}
    <span class="sr-only">${side === SIDES.A ? 'A' : 'B'}:</span>
    <span data-i18n-ignore>${data.fileName}</span> ·
    <span>${fill('Versão {n}', { n: data.versaoConteudo })}</span>
    ${base === side ? html` <span>${t.base}</span>` : ''}
  </li>`;
  return html`<ul class="conflict-header">
      ${copy(SIDES.A, copies.a)} ${copy(SIDES.B, copies.b)}
    </ul>
    <ol class="conflict-phases" aria-label="${t.fases}">
      <li ${phase === 1 ? html`aria-current="step"` : ''}>${t.faseEscolher}</li>
      <li ${phase === 2 ? html`aria-current="step"` : ''}>${t.faseResumo}</li>
    </ol>`;
}

/** Lê a escolha de um rádio ou caixa e atualiza `choices`. Devolve se a fase precisa redesenhar. */
function readChange(target, comparison, choices) {
  if (target.dataset.conflictBoth !== undefined) {
    choices.lessons[target.dataset.conflictBoth].both = target.checked;
    return true;
  }
  if (target.dataset.conflictInclude !== undefined) {
    choices.include[target.dataset.conflictInclude] = target.checked;
    return false;
  }
  const [kind, ...rest] = target.name.split('-');
  if (kind === 'caderno') choices.notebook[rest[0]] = target.value;
  else if (kind === 'nota') choices.notes[comparison.notes[Number(rest[0])].id] = target.value;
  else {
    const lesson = comparison.lessons[Number(rest[0])];
    choices.lessons[lesson.id].groups[rest[1]] = target.value;
    // O texto muda o que a revisão e a tradução acompanham.
    return rest[1] === LESSON_GROUPS.TEXT && lesson.textDiffers;
  }
  return false;
}

/**
 * Abre "Comparar as cópias". Resolve com o Caderno combinado e a base, ou `null` ao cancelar.
 * @param {{a: object, b: object}} copies as cópias (`copiesToCompare`)
 * @param {{newId?: () => string}} [options] gerador dos ids de "Manter as duas" (testes)
 * @returns {Promise<{caderno: object, base: string} | null>}
 */
export function openCompareCopies(copies, { newId } = {}) {
  const t = CONFLICT_TEXTS;
  const comparison = {
    ...compareNotebooks(copies.a.caderno, copies.b.caderno),
    copies: { a: copies.a.caderno, b: copies.b.caderno },
  };
  const choices = defaultChoices(comparison);
  let phase = 1;
  let result = null;
  const title = fill(t.dialogo, { titulo: copies.a.caderno.titulo });
  const body = () =>
    html`<div class="conflict-dialog" data-conflict-dialog data-phase="${phase}">
      ${headerHtml(copies, comparison.base, phase)}
      <div class="conflict-dialog__body" tabindex="-1" data-conflict-body>
        ${phase === 1 ? chooseHtml(comparison, choices) : summaryHtml(result)}
      </div>
      <div class="dialog__actions">
        ${
          phase === 1
            ? html`<button type="button" class="btn btn--ghost" data-close>${t.cancelar}</button>
                <button type="button" class="btn btn--primary" data-conflict-next>${t.verResumo}</button>`
            : html`<button type="button" class="btn btn--ghost" data-conflict-back>${t.voltar}</button>
                <button type="button" class="btn btn--ghost" data-close>${t.cancelar}</button>
                <button type="button" class="btn btn--primary" data-conflict-apply ${result.error ? html`disabled` : ''}>
                  ${t.aplicar}
                </button>`
        }
      </div>
    </div>`;
  let applied = false;
  const handle = openDialog({
    wide: true,
    titulo: title,
    body: body(),
    bind(dialog, close) {
      const root = dialog.querySelector('[data-conflict-dialog]');
      const redraw = (focusSelector) => {
        handle.update({ body: body(), titulo: phase === 1 ? title : t.resumo });
        dialog.querySelector(focusSelector).focus();
      };
      root.addEventListener('change', (e) => {
        if (readChange(e.target, comparison, choices)) {
          const name = e.target.name;
          redraw(
            name
              ? `input[name="${name}"]:checked`
              : `[data-conflict-both="${e.target.dataset.conflictBoth}"]`
          );
        }
      });
      root.querySelector('[data-conflict-next]')?.addEventListener('click', () => {
        result = mergeNotebooks(copies.a.caderno, copies.b.caderno, choices, {
          comparison,
          ...(newId ? { newId } : {}),
        });
        phase = 2;
        redraw('[data-conflict-body]');
      });
      root.querySelector('[data-conflict-back]')?.addEventListener('click', () => {
        phase = 1;
        redraw('[data-conflict-body]');
      });
      root.querySelector('[data-conflict-apply]')?.addEventListener('click', () => {
        applied = true;
        close('aplicar');
      });
    },
  });
  return handle.closed.then(() =>
    applied ? { caderno: result.caderno, base: comparison.base } : null
  );
}

/**
 * O botão de um Caderno no card, pelo id: o redesenho troca os botões, e a posição pode mudar.
 * @param {{state: object}} visit
 * @param {string} id
 * @param {string} [attribute] o atributo do botão; sem ele, "Editar Caderno"
 * @returns {HTMLElement|null} null sem o card na tela
 */
export function notebookButton(visit, id, attribute = 'data-edit-notebook') {
  const position = visit.state.notebooks.findIndex((entry) => entry.id === id);
  return document.querySelector(`[${attribute}="${position}"]`);
}

/** Troca o Caderno da visita pelo id (o índice pode ter mudado com o diálogo aberto). */
function replaceEntry(visit, id, update) {
  visit.state = {
    ...visit.state,
    notebooks: visit.state.notebooks.map((entry) => (entry.id === id ? update(entry) : entry)),
  };
}

/**
 * "Comparar e escolher" no conflito, ou "Comparar com" no aviso de versões: o diálogo e, se a
 * pessoa aplicar, o Caderno combinado no card, em memória. Se o Caderno mudou com o diálogo
 * aberto (fechado ou outro arquivo aberto), nada é aplicado.
 * @param {{state: object}} visit
 * @param {number} index
 * @param {string|undefined} fileName o arquivo de outra versão (sem conflito)
 * @param {() => void} onChange
 * @param {{compare?: typeof openCompareCopies}} [deps] injetável nos testes
 * @returns {Promise<boolean>} o Caderno combinado foi aplicado
 */
export async function compareOpenCopies(
  visit,
  index,
  fileName,
  onChange,
  { compare = openCompareCopies } = {}
) {
  const entry = visit.state.notebooks[index];
  const copies = copiesToCompare(entry, fileName);
  const chosen = await compare(copies);
  const current = visit.state.notebooks.find((item) => item.id === entry.id);
  if (!chosen || current !== entry) return false;
  replaceEntry(visit, entry.id, (item) =>
    applyCombinedCopies(item, chosen.caderno, { base: chosen.base, ...copies })
  );
  onChange();
  notebookButton(visit, entry.id)?.focus();
  toast.sucesso(CONFLICT_TEXTS.combinadas);
  return true;
}

/**
 * "Continuar só com A" ou "Continuar só com B": a outra cópia sai da memória. Descartar A com
 * mudanças ainda não baixadas pede confirmação.
 * @returns {Promise<boolean>} a escolha foi aplicada
 */
export async function keepOpenCopy(visit, index, side, onChange, { confirm = confirmDialog } = {}) {
  const entry = visit.state.notebooks[index];
  if (side === SIDES.B && entry.pendingDownload) {
    const ok = await confirm({
      titulo: CONFLICT_TEXTS.descartarTitulo,
      message: CONFLICT_TEXTS.descartarMensagem,
      confirmDialog: CONFLICT_TEXTS.soB,
      cancel: CONFLICT_TEXTS.voltar,
      perigo: true,
    });
    if (!ok || visit.state.notebooks.find((item) => item.id === entry.id) !== entry) return false;
  }
  replaceEntry(visit, entry.id, (item) => keepConflictSide(item, side));
  onChange();
  notebookButton(visit, entry.id)?.focus();
  toast.sucesso(CONFLICT_TEXTS.mantida);
  return true;
}
