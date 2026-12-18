/**
 * Editor geral do conteúdo (Prompt 3, 1/2; Decisões 80e, 81f e 83): uma rota por tipo
 * (`#/conteudo/<tipo>`), gerada do catálogo. O tipo, o idioma, o título, os campos do tipo (a
 * data do Diário já preenchida), o corpo e a prévia "Como aparece no livro"; no celular, as
 * abas "Editar" e "Ver no livro". "Adicionar ao caderno" leva o conteúdo a um Caderno aberto,
 * a outro arquivo de Caderno ou a um Caderno novo. O conteúdo existe só nesta página: sair sem
 * adicionar pergunta antes ("Sair sem salvar?"). Nada é guardado no navegador.
 *
 * Só monta e liga: as regras ficam em `js/study/content-editor.js`.
 */

import { DEFAULT_LANGUAGE, LANGUAGES } from '../config.js';
import { render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { settings } from '../services/settings.js';
import {
  CONTENT_EDITOR_TEXTS,
  changeContentType,
  contentChanged,
  contentLesson,
  newContent,
} from '../study/content-editor.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { confirmDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { openAddContent } from './content/add.js';
import { editorHtml, fieldsHtml, previewHtml, typeTitleHtml } from './content/form.js';

/** Idioma inicial do conteúdo: o de estudo escolhido nas telas (ou o padrão do app). */
const startLanguage = () => {
  const language = settings.get('idiomaOrigem');
  return LANGUAGES[language] ? language : DEFAULT_LANGUAGE;
};

const uiLanguage = () => settings.get('idiomaInterface');

export class ContentEditorScreen {
  /**
   * @param {string} type o tipo da rota (`editorTypes`)
   * @param {object} [params] parâmetros da navegação (sem uso por ora)
   * @param {object} [deps] injetáveis para testes: `add` (o diálogo), `confirmLeave`, `go`
   *   e `hoje`
   */
  constructor(
    type,
    _params = {},
    {
      add = openAddContent,
      confirmLeave = () =>
        confirmDialog({
          titulo: CONTENT_EDITOR_TEXTS.sairTitulo,
          message: CONTENT_EDITOR_TEXTS.sairMensagem,
          confirmDialog: CONTENT_EDITOR_TEXTS.sairConfirmar,
          cancel: CONTENT_EDITOR_TEXTS.continuar,
          perigo: true,
        }),
      go = () => navigate(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`),
      hoje = () => new Date(),
    } = {}
  ) {
    this.deps = { add, confirmLeave, go, hoje };
    this.content = newContent(type, { idioma: startLanguage(), hoje: hoje() });
    this.initial = this.content;
    this.saved = false;
    this.onBeforeUnload = (event) => {
      if (!this.dirty()) return;
      event.preventDefault();
      event.returnValue = '';
    };
  }

  /** Há algo escrito que ainda não entrou num Caderno. */
  dirty() {
    return !this.saved && contentChanged(this.content, this.initial);
  }

  build(root) {
    this.root = root;
    render(root, editorHtml(this.content));
    const form = root.querySelector('[data-content-form]');
    form.addEventListener('input', () => this.read());
    form.addEventListener('change', (e) => {
      if (e.target.matches('[data-content-type]')) this.changeType(e.target.value);
      else this.read();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    root.querySelector('[data-content-add]').addEventListener('click', () => this.add());
    root
      .querySelectorAll('[data-content-view-button]')
      .forEach((button) =>
        button.addEventListener('click', () => this.showView(button.dataset.contentViewButton))
      );
    window.addEventListener('beforeunload', this.onBeforeUnload);
  }

  unmount() {
    window.removeEventListener('beforeunload', this.onBeforeUnload);
  }

  /** Pergunta antes de sair com conteúdo que ainda não entrou num Caderno. */
  canLeave() {
    return this.dirty() ? this.deps.confirmLeave() : true;
  }

  /** Lê o formulário para o conteúdo e atualiza a prévia. */
  read() {
    const r = this.root;
    const campos = { ...this.content.campos };
    r.querySelectorAll('[data-content-field]').forEach((input) => {
      campos[input.dataset.contentField] = input.value;
    });
    this.content = {
      ...this.content,
      idioma: r.querySelector('[data-content-language]').value,
      titulo: r.querySelector('[data-content-title]').value,
      texto: r.querySelector('[data-content-text]').value,
      campos,
    };
    this.saved = false;
    this.drawPreview();
  }

  /** Troca o tipo: os campos do tipo novo, com os escritos guardados (Decisão 55d). */
  changeType(type) {
    this.read();
    this.content = changeContentType(this.content, type, { hoje: this.deps.hoje() });
    const r = this.root;
    render(r.querySelector('[data-content-fields]'), fieldsHtml(this.content));
    render(r.querySelector('[data-content-type-title]'), typeTitleHtml(type));
    this.drawPreview();
  }

  drawPreview() {
    render(this.root.querySelector('[data-content-preview]'), previewHtml(this.content));
  }

  /** "Editar" ou "Ver no livro" (as abas do celular). */
  showView(view) {
    this.root.querySelector('[data-content-view]').dataset.contentView = view;
    this.root.querySelectorAll('[data-content-view-button]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.contentViewButton === view));
    });
  }

  /** Valida o conteúdo e abre "Adicionar ao caderno". */
  async add() {
    this.read();
    const status = this.root.querySelector('[data-content-status]');
    status.textContent = '';
    try {
      contentLesson(this.content);
    } catch (error) {
      // `contentLesson` só lança o erro do Caderno (conteúdo vazio, campo inválido).
      const message = notebookErrorMessage(error, uiLanguage());
      status.textContent = message;
      toast.erro(message);
      return;
    }
    if (!(await this.deps.add(this.content, { hoje: this.deps.hoje }))) return;
    this.saved = true;
    this.deps.go();
  }
}
