/**
 * Editor geral do conteúdo (Prompt 3, 1/2; Decisões 80e, 81f e 83): uma rota por tipo
 * (`#/conteudo/<tipo>`), gerada do catálogo. O tipo, o idioma, o título, os campos do tipo (a
 * data do Diário já preenchida), o corpo e a prévia "Como aparece no livro"; no celular, as
 * abas "Editar" e "Ver no livro". "Adicionar ao caderno" leva o conteúdo a um Caderno aberto,
 * a outro arquivo de Caderno ou a um Caderno novo. "Salvar avulso" baixa o conteúdo em JSON, PDF
 * ou EPUB (1b); um conteúdo reaberto de um arquivo chega em `params.conteudo` (o pacote), e o de
 * Idiomas fica com o corpo só para leitura, com "Estudar agora" (D8). O conteúdo existe só nesta
 * página: sair sem salvar nem adicionar pergunta antes ("Sair sem salvar?"). Nada é guardado no
 * navegador.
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
  contentFromPackage,
  contentPackage,
  languageRoute,
  newContent,
} from '../study/content-editor.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { confirmDialog } from '../ui/dialog.js';
import { openProgress } from '../ui/homeActions.js';
import { toast } from '../ui/toast.js';
import { openAddContent } from './content/add.js';
import { saveContent } from './content/save.js';
import { editorHtml, fieldsHtml, previewHtml, typeTitleHtml } from './content/form.js';

/** Idioma inicial do conteúdo: o de estudo escolhido nas telas (ou o padrão do app). */
const startLanguage = () => {
  const language = settings.get('idiomaOrigem');
  return LANGUAGES[language] ? language : DEFAULT_LANGUAGE;
};

const uiLanguage = () => settings.get('idiomaInterface');

export class ContentEditorScreen {
  /**
   * @param {string} type o tipo da rota (`contentRoutes`)
   * @param {{conteudo?: object}} [params] `conteudo`: o pacote aberto em "Abrir conteúdo salvo"
   * @param {object} [deps] injetáveis para testes: `add` (o diálogo), `confirmLeave`, `go`,
   *   `save` (o download), `study`, `redirect` e `hoje`
   */
  constructor(
    type,
    params = {},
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
      save = saveContent,
      study = (material) => openProgress({ material }),
      redirect = (route) => setTimeout(() => navigate(route)),
      hoje = () => new Date(),
    } = {}
  ) {
    this.deps = { add, confirmLeave, go, save, study, redirect, hoje };
    const pkg = params.conteudo;
    // Os tipos de Idiomas só abrem no editor com um arquivo; sem ele, vão à tela de estudo.
    this.content = pkg
      ? contentFromPackage(pkg)
      : languageRoute(type)
        ? null
        : newContent(type, { idioma: startLanguage(), hoje: hoje() });
    this.type = type;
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
    return Boolean(this.content) && !this.saved && contentChanged(this.content, this.initial);
  }

  build(root) {
    this.root = root;
    if (!this.content) {
      this.deps.redirect(languageRoute(this.type));
      return;
    }
    render(root, editorHtml(this.content));
    const form = root.querySelector('[data-content-form]');
    form.addEventListener('input', () => this.read());
    form.addEventListener('change', (e) => {
      if (e.target.matches('[data-content-type]')) this.changeType(e.target.value);
      else this.read();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    root.querySelector('[data-content-add]').addEventListener('click', () => this.add());
    const toggle = root.querySelector('[data-content-save-toggle]');
    const formats = root.querySelector('#contentSaveFormats');
    toggle.addEventListener('click', () => {
      formats.hidden = !formats.hidden;
      toggle.setAttribute('aria-expanded', String(!formats.hidden));
    });
    formats
      .querySelectorAll('[data-content-save]')
      .forEach((button) =>
        button.addEventListener('click', () => this.save(button.dataset.contentSave))
      );
    root.querySelector('[data-content-study]')?.addEventListener('click', () => this.study());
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

  /** Mostra a recusa do conteúdo (vazio, campo inválido) na tela e num aviso. */
  showError(error) {
    const message = notebookErrorMessage(error, uiLanguage());
    this.root.querySelector('[data-content-status]').textContent = message;
    toast.erro(message);
  }

  /** O pacote do conteúdo, já validado; recusado, mostra o motivo e devolve null. */
  package() {
    this.read();
    this.root.querySelector('[data-content-status]').textContent = '';
    try {
      return contentPackage(this.content);
    } catch (error) {
      // `contentPackage` só lança o erro do Caderno (conteúdo vazio, campo inválido).
      this.showError(error);
      return null;
    }
  }

  /** "Salvar avulso" (Decisão 81a): baixa o arquivo e marca o conteúdo como salvo. */
  async save(format) {
    const pkg = this.package();
    if (!pkg) return;
    let name;
    try {
      name = await this.deps.save(format, pkg, { hoje: this.deps.hoje() });
    } catch (error) {
      console.error(error);
      toast.erro(error.message);
      return;
    }
    // O próximo download mantém o `id` e a data de criação deste.
    this.content = { ...this.content, pacote: pkg };
    this.initial = this.content;
    this.saved = true;
    toast.sucesso(CONTENT_EDITOR_TEXTS.avulsoSalvo.replace('{x}', name));
  }

  /** "Estudar agora" (Idiomas): a tela de estudo com o material, como o Marcador abre. */
  study() {
    const pkg = this.package();
    if (pkg) this.deps.study(pkg);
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
    if (!this.package()) return;
    if (!(await this.deps.add(this.content, { hoje: this.deps.hoje }))) return;
    this.saved = true;
    this.deps.go();
  }
}
