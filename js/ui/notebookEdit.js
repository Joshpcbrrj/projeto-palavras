/**
 * Diálogo "Editar lição" do Caderno (fases P5d e P5e), aberto pelo botão "Editar" de cada
 * lição na lista "Cadernos abertos" da tela Revisar.
 *
 * - Palavras e Frases: editar significado, nota e contexto (só Palavras), remover itens (com
 *   confirmação) e acrescentar itens, um por linha.
 * - Texto: acrescentar parágrafos no fim; com tradução alinhada, uma tradução por trecho novo.
 * - A variante da lição (Decisão 22), só nos idiomas com mais de uma variante.
 *
 * Ao salvar, a versão nova abre para download com o evento "lição editada" (aviso de
 * revisões pendentes na tela, no PDF e no EPUB). O arquivo enviado nunca é alterado.
 */

import { TYPES } from '../config.js';
import { html } from '../core/dom.js';
import { EDIT_MESSAGES, editLesson, filledLines, newPassages } from '../study/notebook-edit.js';
import { STUDY_EVENTS } from '../study/notebook-study.js';
import { selectableVariants } from '../study/notebook-material.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  variantSelectHtml,
  showNotebookError,
  showNewVersion,
} from './notebookActions.js';
import { openDialog, confirmDialog } from './dialog.js';
import { toast } from './toast.js';

/** Textos fixos do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const EDIT_LESSON_TEXTS = Object.freeze({
  titulo: 'Editar lição',
  itens: 'Itens da lição',
  significado: 'Significado',
  nota: 'Nota',
  contexto: 'Contexto',
  remover: 'Remover',
  acrescentar: 'Acrescentar itens (um por linha)',
  ajudaAcrescentar:
    'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.',
  paragrafos: 'Acrescentar parágrafos no fim',
  ajudaParagrafos: 'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.',
  traducaoNovos: 'Tradução dos trechos novos (uma por linha)',
  trechos: 'Trechos novos: {n}',
  ajudaVariante: 'Trocar a variante mantém o progresso. O idioma do Caderno não muda.',
  ajudaRevisao: 'Editar não é revisar: a etapa e a data de revisão da lição não mudam.',
  salvar: 'Salvar edição',
  tituloRemover: 'Remover itens?',
  confirmarRemover: 'Remover itens',
  removerUm:
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.',
  removerVarios:
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.',
  editada: 'Lição editada.',
  seloEditado: 'Editado no app, ainda não baixado',
});

/** Campo editável → lista do pacote, na ordem dos itens. */
const LISTAS = Object.freeze({ significado: 'significados', nota: 'notas', contexto: 'contextos' });

const valorOriginal = (conteudo, campo, indice) => conteudo[LISTAS[campo]]?.[indice] ?? '';

/** Itens da lição, com os campos editáveis e a caixa "Remover". */
function htmlEdicaoItens(conteudo) {
  const t = EDIT_LESSON_TEXTS;
  const campos = ['significado', 'nota', ...(conteudo.tipo === TYPES.PALAVRAS ? ['contexto'] : [])];
  return html`<p class="campo__rotulo">${t.itens}</p>
    <ol class="licao-itens" data-itens-licao>
      ${conteudo.itens.map(
        (item, indice) => html`<li class="licao-item" data-item-licao="${indice}">
          <span class="licao-item__texto" data-i18n-ignore>${item}</span>
          ${campos.map(
            (campo) => html`<label class="campo">
              <span class="campo__rotulo">${t[campo]}</span>
              <input
                class="input"
                data-campo="${campo}"
                maxlength="1000"
                value="${valorOriginal(conteudo, campo, indice)}"
              />
            </label>`
          )}
          <label class="licao-item__remover"
            ><input type="checkbox" data-remover /> <span>${t.remover}</span></label
          >
        </li>`
      )}
    </ol>
    <label class="campo">
      <span class="campo__rotulo">${t.acrescentar}</span>
      <textarea class="input" rows="3" data-novos-itens></textarea>
      <span class="campo__ajuda">${t.ajudaAcrescentar}</span>
    </label>`;
}

/** Parágrafos novos de uma lição de Texto e, com tradução alinhada, a tradução deles. */
function htmlEdicaoTexto(conteudo) {
  const t = EDIT_LESSON_TEXTS;
  return html`<label class="campo">
      <span class="campo__rotulo">${t.paragrafos}</span>
      <textarea class="input" rows="6" data-novos-paragrafos></textarea>
      <span class="campo__ajuda">${t.ajudaParagrafos}</span>
    </label>
    ${
      conteudo.traducaoAlinhada
        ? html`<label class="campo">
            <span class="campo__rotulo">${t.traducaoNovos}</span>
            <textarea class="input" rows="4" data-traducao-novos></textarea>
            <span class="campo__ajuda" data-contagem-trechos aria-live="polite"
              >${t.trechos.replace('{n}', '0')}</span
            >
          </label>`
        : ''
    }`;
}

/** Edição montada a partir do diálogo: só o que mudou. */
function lerEdicao(dialogo, conteudo) {
  // Sem a caixa (tradução, num Texto sem tradução alinhada), o valor fica indefinido.
  const valor = (seletor) => dialogo.querySelector(seletor)?.value;
  const variante = dialogo.querySelector('#cadernoVariante')?.value;
  const edicao = variante ? { variante } : {};
  if (conteudo.tipo === TYPES.TEXTO) {
    return {
      ...edicao,
      paragrafos: valor('[data-novos-paragrafos]'),
      traducaoParagrafos: valor('[data-traducao-novos]'),
    };
  }
  const campos = [];
  const remover = [];
  for (const linha of dialogo.querySelectorAll('[data-item-licao]')) {
    const indice = Number(linha.dataset.itemLicao);
    if (linha.querySelector('[data-remover]').checked) {
      remover.push(indice);
      continue;
    }
    const mudou = {};
    for (const entrada of linha.querySelectorAll('[data-campo]')) {
      const { campo } = entrada.dataset;
      if (entrada.value.trim() !== valorOriginal(conteudo, campo, indice)) {
        mudou[campo] = entrada.value;
      }
    }
    if (Object.keys(mudou).length) campos.push({ indice, ...mudou });
  }
  return {
    ...edicao,
    campos,
    remover,
    acrescentar: filledLines(valor('[data-novos-itens]')),
  };
}

/** Confirmação antes de apagar itens. */
function confirmarRemocao(total) {
  const t = EDIT_LESSON_TEXTS;
  return confirmDialog({
    titulo: t.tituloRemover,
    mensagem: total === 1 ? t.removerUm : t.removerVarios.replace('{n}', String(total)),
    confirmar: t.confirmarRemover,
    perigo: true,
  });
}

/**
 * Abre o diálogo "Editar lição".
 * @param {object} caderno Caderno aberto (validado)
 * @param {string} idLicao `id` da lição
 * @param {object} [opcoes]
 * @param {() => Date} [opcoes.hoje]
 * @param {(caderno: object) => void} [opcoes.aoSalvar] recebe o Caderno editado
 * @param {object} [opcoes.opcoesDownload] repassadas a `mostrarNovaVersao` (testes)
 * @returns {Promise<object|null>} o Caderno editado, ou null se cancelado
 */
export function openEditLesson(
  caderno,
  idLicao,
  { hoje = () => new Date(), aoSalvar, opcoesDownload } = {}
) {
  const t = EDIT_LESSON_TEXTS;
  const posicao = caderno.sessoes.findIndex((sessao) => sessao.id === idLicao);
  if (posicao < 0) {
    toast.erro(EDIT_MESSAGES.semLicao);
    return Promise.resolve(null);
  }
  const sessao = caderno.sessoes[posicao];
  const { conteudo } = sessao;
  let editado = null;
  const { fechado } = openDialog({
    largo: true,
    titulo: t.titulo,
    corpo: html`<p class="campo__ajuda">
        <strong>Lição ${posicao + 1}</strong> ·
        <span data-i18n-ignore>${sessao.titulo}</span>
      </p>
      ${variantSelectHtml(conteudo)}
      ${
        selectableVariants(conteudo.idioma).length
          ? html`<p class="campo__ajuda">${t.ajudaVariante}</p>`
          : ''
      }
      ${conteudo.tipo === TYPES.TEXTO ? htmlEdicaoTexto(conteudo) : htmlEdicaoItens(conteudo)}
      <p class="campo__ajuda">${t.ajudaRevisao}</p>
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>
          ${CREATE_NOTEBOOK_TEXTS.cancelar}
        </button>
        <button type="button" class="btn btn--primario" data-salvar-edicao>${t.salvar}</button>
      </div>`,
    ligar(dialogo, fechar) {
      // Com tradução alinhada, a contagem diz quantas traduções os parágrafos novos pedem.
      const contagem = dialogo.querySelector('[data-contagem-trechos]');
      if (contagem) {
        dialogo.querySelector('[data-novos-paragrafos]').addEventListener('input', (e) => {
          const total = newPassages(conteudo, e.target.value);
          contagem.textContent = t.trechos.replace('{n}', String(total));
        });
      }
      dialogo.querySelector('[data-salvar-edicao]').addEventListener('click', async () => {
        const edicao = lerEdicao(dialogo, conteudo);
        if (edicao.remover?.length && !(await confirmarRemocao(edicao.remover.length))) return;
        const momento = hoje();
        try {
          editado = editLesson(caderno, idLicao, edicao, { hoje: momento });
        } catch (erro) {
          showNotebookError(dialogo, erro);
          return;
        }
        fechar();
        toast.sucesso(t.editada);
        aoSalvar?.(editado);
        showNewVersion(editado, {
          hoje: momento,
          evento: STUDY_EVENTS.licaoEditada,
          opcoesDownload,
        });
      });
    },
  });
  return fechado.then(() => editado);
}
