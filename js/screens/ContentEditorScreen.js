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
 * Parte 1c (Decisões 83a e 85): editar um conteúdo do Caderno (`params.edicao`: o Caderno aberto
 * e a lição), com "Salvar no Caderno", as etiquetas, a tradução de cada trecho e a volta ao card;
 * e o conteúdo novo do "Novo conteúdo" (`params.destino`: o Caderno já escolhido).
 *
 * Só monta e liga: as regras ficam em `js/study/content-editor.js`.
 */

import { DEFAULT_LANGUAGE, LANGUAGES, LESSON_TYPES } from '../config.js';
import { render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { settings } from '../services/settings.js';
import {
  contentFromLesson,
  editTypes,
  missingTranslations,
  saveContentEdit,
} from '../study/content-edit.js';
import { needsMixed } from '../study/notebook-type-change.js';
import { lessonType, notebookType, perLessonLanguage } from '../study/notebook-types.js';
import { carriedTranslations, translationRows } from '../study/passage-translations.js';
import {
  CONTENT_EDITOR_TEXTS,
  changeContentType,
  contentChanged,
  contentFromExcerpt,
  contentFromPackage,
  contentPackage,
  contentRoute,
  languageRoute,
  newContent,
} from '../study/content-editor.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { SAVE_CONTEXTS, SAVE_STATES, SAVE_STATUS_TEXTS, saveStatus } from '../study/save-status.js';
import { backOrigin } from '../ui/backLink.js';
import { confirmDialog } from '../ui/dialog.js';
import { showSaveStatus } from '../ui/saveStatus.js';
import { openProgress } from '../ui/homeActions.js';
import { tagsEditor } from '../ui/lessonDetailsForm.js';
import { openNotebookEntries, saveOpenContentEdit } from '../ui/openNotebooks.js';
import { bindContentNote } from '../ui/noteToolbar.js';
import { markTranslations, readTranslations, translationsHtml } from '../ui/passageTranslations.js';
import { NO_CHANGE, askTurnMixed } from '../ui/restrictedType.js';
import { toast } from '../ui/toast.js';
import { openAddContent } from './content/add.js';
import { saveContent } from './content/save.js';
import {
  editorHtml,
  fieldsHtml,
  previewHtml,
  studyButtonHtml,
  translationAreaHtml,
  typeTitleHtml,
} from './content/form.js';

/** O card dos Cadernos abertos, na tela Revisar. */
const NOTEBOOKS_ROUTE = `${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`;

/**
 * Acima deste tamanho (um livro inteiro vindo de um arquivo), a prévia espera uma pausa na
 * digitação: redesenhá-la a cada tecla dobraria a demora.
 */
const LONG_TEXT = 100_000;
const PREVIEW_WAIT = 300;

/** Idioma inicial do conteúdo: o de estudo escolhido nas telas (ou o padrão do app). */
const startLanguage = () => {
  const language = settings.get('idiomaOrigem');
  return LANGUAGES[language] ? language : DEFAULT_LANGUAGE;
};

const uiLanguage = () => settings.get('idiomaInterface');

export class ContentEditorScreen {
  /**
   * @param {string} type o tipo da rota (`contentRoutes`)
   * @param {{conteudo?: object, edicao?: {caderno: string, licao: string}, destino?: string,
   *   trecho?: object}}
   *   [params] `conteudo`: o pacote aberto em "Abrir conteúdo salvo"; `edicao`: o conteúdo do
   *   Caderno aberto a editar; `destino`: o Caderno do "Novo conteúdo";
   *   `trecho`: o que veio do visualizador de arquivos (`contentFromExcerpt`)
   * @param {object} [deps] injetáveis para testes: `add` (o diálogo), `confirmLeave`, `go`,
   *   `save` (o download), `study`, `redirect`, `hoje`, `notebooks` (os Cadernos abertos),
   *   `saveEdit`, `askMixed`, `confirmMissing` e `back` (a volta ao card depois de salvar)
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
      go = () => navigate(NOTEBOOKS_ROUTE),
      save = saveContent,
      study = (material, unsaved) => openProgress({ material, unsaved }),
      redirect = (route) => setTimeout(() => navigate(route)),
      hoje = () => new Date(),
      notebooks = openNotebookEntries,
      saveEdit = saveOpenContentEdit,
      askMixed = askTurnMixed,
      confirmMissing = (n) =>
        confirmDialog({
          titulo: CONTENT_EDITOR_TEXTS.faltaTitulo,
          message: (n === 1
            ? CONTENT_EDITOR_TEXTS.faltaUm
            : CONTENT_EDITOR_TEXTS.faltaVarios
          ).replace('{n}', String(n)),
          confirmDialog: CONTENT_EDITOR_TEXTS.salvarSemTraducao,
          cancel: CONTENT_EDITOR_TEXTS.completar,
        }),
      back = (licao) => navigate(NOTEBOOKS_ROUTE, { licao }),
    } = {}
  ) {
    this.deps = {
      add,
      confirmLeave,
      go,
      save,
      study,
      redirect,
      hoje,
      notebooks,
      saveEdit,
      askMixed,
      confirmMissing,
      back,
    };
    const pkg = params.conteudo;
    this.destino = params.destino;
    this.type = type;
    if (params.edicao) {
      this.openEdit(params.edicao);
    } else {
      // Os tipos de Idiomas só abrem no editor com um arquivo; sem ele, vão à tela de estudo.
      this.content = pkg
        ? contentFromPackage(pkg)
        : languageRoute(type)
          ? null
          : newContent(type, {
              idioma: this.targetLanguage() ?? startLanguage(),
              idiomaDestino: settings.get('idiomaDestino'),
              hoje: hoje(),
            });
      if (this.content && this.destino) this.content = { ...this.content, etiquetas: [] };
      this.leaveTo = languageRoute(type);
    }
    this.initial = this.content;
    // O trecho de um arquivo ainda não foi salvo: sair sem salvar pergunta.
    if (params.trecho) {
      const idioma = params.trecho.idioma || startLanguage();
      this.content = {
        ...contentFromExcerpt(type, { ...params.trecho, idioma }, { hoje: hoje() }),
        idiomaDestino: this.content.idiomaDestino,
      };
    }
    this.saved = false;
    this.onBeforeUnload = (event) => {
      if (!this.dirty()) return;
      event.preventDefault();
      event.returnValue = '';
    };
  }

  /**
   * O idioma do conteúdo novo para um Caderno de Idiomas: o do último conteúdo dele, porque o
   * Caderno só aceita o próprio idioma (Decisão 22).
   */
  targetLanguage() {
    const notebook = this.deps.notebooks().find((e) => e.id === this.destino)?.caderno;
    if (!notebook || perLessonLanguage(notebook)) return undefined;
    return notebook.sessoes.at(-1)?.conteudo.idioma;
  }

  /**
   * O conteúdo do Caderno a editar. Com o Caderno fechado (a página recarregada, por exemplo),
   * a tela leva ao card.
   */
  openEdit({ caderno: notebookId, licao: lessonId }) {
    const entry = this.deps.notebooks().find((e) => e.id === notebookId);
    const lesson = entry?.caderno.sessoes.find((session) => session.id === lessonId);
    this.content = lesson ? contentFromLesson(entry.caderno, lessonId) : null;
    this.leaveTo = NOTEBOOKS_ROUTE;
    if (!this.content) return;
    this.edit = {
      cadernoId: notebookId,
      caderno: entry.caderno.titulo,
      notebook: entry.caderno,
      numero: this.content.licao.numero,
      tipoOriginal: lessonType(lesson),
    };
    this.types = editTypes();
  }

  /** O editor veio de um Caderno: a edição ou o "Novo conteúdo" dele. */
  inNotebook() {
    return Boolean(this.edit || this.destino);
  }

  /** Há algo escrito que ainda não entrou num Caderno. */
  dirty() {
    return (
      Boolean(this.content) &&
      !this.saved &&
      (Boolean(this.tags?.hasDraft()) || contentChanged(this.content, this.initial))
    );
  }

  build(root) {
    this.root = root;
    if (!this.content) {
      this.deps.redirect(this.leaveTo);
      return;
    }
    const fromNotebook = this.inNotebook();
    // O cartão fica em Idiomas; o arquivo aberto pela tela inicial volta para ela.
    const fromLanguages =
      this.type === LESSON_TYPES.TRANSLATED && backOrigin(contentRoute(this.type)) === undefined;
    render(
      root,
      editorHtml(this.content, { edit: this.edit, fromNotebook, fromLanguages, types: this.types })
    );
    const tagsHost = root.querySelector('[data-content-tags]');
    if (tagsHost) {
      const entry = this.deps
        .notebooks()
        .find((e) => e.id === (this.edit?.cadernoId ?? this.destino));
      this.tags = tagsEditor(tagsHost, {
        etiquetas: this.content.etiquetas,
        notebook: entry?.caderno,
        onChange: (etiquetas) => {
          this.content = { ...this.content, etiquetas };
          this.saved = false;
          this.warnDuringSave();
          this.drawStatus();
        },
      });
    }
    this.drawTranslations();
    bindContentNote(root);
    const form = root.querySelector('[data-content-form]');
    form.addEventListener('input', (e) => {
      this.warnDuringSave();
      if (e.target.matches('[data-new-tag]')) return;
      const before = translationRows(this.content);
      this.read();
      if (e.target.matches('[data-content-text]')) this.changeText(before);
      else if (e.target.matches('[data-content-translation]')) this.markMissing();
    });
    form.addEventListener('change', (e) => {
      if (e.target.matches('[data-content-type]')) this.changeType(e.target.value);
      else this.read();
      // O idioma muda a divisão do texto em trechos.
      if (e.target.matches('[data-content-language]')) this.drawTranslations();
      if (this.exporting && contentChanged(this.content, this.exporting)) this.warnDuringSave();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    root.querySelector('[data-content-add]')?.addEventListener('click', () => this.add());
    root
      .querySelector('[data-content-save-notebook]')
      ?.addEventListener('click', () => this.saveToNotebook());
    form.addEventListener('input', () => this.drawStatus());
    form.addEventListener('change', () => this.drawStatus());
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
    root.querySelector('[data-content-study-slot]').addEventListener('click', (e) => {
      if (e.target.closest('[data-content-study]')) this.study();
    });
    root
      .querySelectorAll('[data-content-view-button]')
      .forEach((button) =>
        button.addEventListener('click', () => this.showView(button.dataset.contentViewButton))
      );
    window.addEventListener('beforeunload', this.onBeforeUnload);
    this.drawStatus();
  }

  /**
   * O estado do salvamento (Estabilização 11): gerando, com alterações pendentes, com o último
   * arquivo gerado ou sem alterações. Só existe nesta página.
   */
  status() {
    const context = this.edit ? SAVE_CONTEXTS.EDIT : SAVE_CONTEXTS.EDITOR;
    if (this.exporting) return saveStatus(SAVE_STATES.PREPARING, { context });
    if (this.dirty()) return saveStatus(SAVE_STATES.PENDING, { context });
    if (this.generated) return saveStatus(SAVE_STATES.GENERATED, { nome: this.generated, context });
    return saveStatus(SAVE_STATES.CLEAN, { context });
  }

  drawStatus() {
    showSaveStatus(this.root.querySelector('[data-save-status]'), this.status());
  }

  unmount() {
    this.exporting = null;
    clearTimeout(this.previewing);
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

  warnDuringSave() {
    if (!this.exporting || this.warned) return;
    this.warned = true;
    toast.info(CONTENT_EDITOR_TEXTS.editsDuringSave);
  }

  /** A geração usa o estado do início, mesmo que a pessoa continue escrevendo. */
  async save(format) {
    if (this.exporting) return;
    const pkg = this.package();
    if (!pkg) return;
    const snapshot = this.content;
    this.exporting = snapshot;
    this.warned = false;
    const buttons = this.root.querySelectorAll('[data-content-save], [data-content-save-toggle]');
    for (const button of buttons) button.disabled = true;
    this.drawStatus();
    let name;
    let failed = false;
    try {
      name = await this.deps.save(format, pkg, { hoje: this.deps.hoje() });
    } catch (error) {
      failed = true;
      console.error(error);
      if (this.exporting) toast.erro(error.message);
    }
    // A tela saiu durante a geração (`unmount`): nada mais a mostrar.
    if (this.exporting !== snapshot) return;
    this.exporting = null;
    for (const button of buttons) button.disabled = false;
    if (!failed) {
      // O próximo download mantém o `id` e a data de criação deste. Ao editar um conteúdo do
      // Caderno, o arquivo avulso é uma cópia: a edição continua pendente até "Salvar no Caderno".
      if (!this.edit) {
        this.content = { ...this.content, pacote: pkg };
        // As etiquetas pertencem só ao Caderno. O avulso não quita essa pendência.
        this.initial = { ...snapshot, pacote: pkg };
        if (this.destino) this.initial.etiquetas = [];
      }
      this.generated = name;
      // O navegador recebeu o pedido de download; o app não sabe se o aparelho gravou.
      toast.sucesso(SAVE_STATUS_TEXTS.avisoGerado.replace('{nome}', () => name));
    }
    this.drawStatus();
  }

  /** "Estudar agora" (Idiomas): a tela de estudo com o material, como o Marcador abre. */
  study() {
    const pkg = this.package();
    // A navegação pelo app não passa por `canLeave`: a tela de estudo é que pergunta ao sair.
    if (pkg) this.deps.study(pkg, contentChanged(this.content, this.initial));
  }

  /** Lê o formulário para o conteúdo e atualiza a prévia. */
  read() {
    const r = this.root;
    const campos = { ...this.content.campos };
    r.querySelectorAll('[data-content-field]').forEach((input) => {
      campos[input.dataset.contentField] = input.value;
    });
    const traducoes = { ...this.content.traducoes, ...readTranslations(r) };
    const target = r.querySelector('#contentTargetLanguage')?.value;
    this.content = {
      ...this.content,
      idioma: r.querySelector('[data-content-language]').value,
      titulo: r.querySelector('[data-content-title]').value,
      texto: r.querySelector('[data-content-text]').value,
      notaConteudo: r.querySelector('[data-content-note]').value,
      campos,
      traducoes,
      ...(target ? { idiomaDestino: target } : {}),
    };
    this.saved = false;
    clearTimeout(this.previewing);
    if (this.content.texto.length <= LONG_TEXT) this.drawPreview();
    else this.previewing = setTimeout(() => this.drawPreview(), PREVIEW_WAIT);
  }

  /** Troca o tipo: os campos do tipo novo, com os escritos guardados (Decisão 55d). */
  changeType(type) {
    this.read();
    this.content = changeContentType(this.content, type, { hoje: this.deps.hoje() });
    const r = this.root;
    render(r.querySelector('[data-content-fields]'), fieldsHtml(this.content));
    // Ao editar, o título da barra é o da lição, sem o tipo.
    const title = r.querySelector('[data-content-type-title]');
    if (title) render(title, typeTitleHtml(type));
    render(
      r.querySelector('[data-content-study-slot]'),
      studyButtonHtml(this.content, { inNotebook: this.inNotebook() })
    );
    render(r.querySelector('[data-content-translation-area]'), translationAreaHtml(this.content));
    this.drawTranslations();
    this.drawPreview();
  }

  /** O texto mudou: no "Texto com tradução", o trecho corrigido fica com a tradução dele. */
  changeText(before) {
    if (this.guided()) {
      const carried = carriedTranslations(before, translationRows(this.content));
      this.content = { ...this.content, traducoes: { ...this.content.traducoes, ...carried } };
    }
    this.drawTranslations();
  }

  /** O tipo que pede a tradução de cada trecho desde o começo (Decisão 125). */
  guided() {
    return this.content.tipo === LESSON_TYPES.TRANSLATED;
  }

  /** A contagem e as marcas do que falta, enquanto a pessoa escreve a tradução. */
  markMissing() {
    if (!this.guided()) return;
    const host = this.root.querySelector('[data-content-translations]');
    markTranslations(host, translationRows(this.content));
  }

  /** Os trechos com a tradução de cada um (D2), no conteúdo que a tem. */
  drawTranslations() {
    const host = this.root.querySelector('[data-content-translations]');
    if (!host) return;
    render(host, translationsHtml(translationRows(this.content), { guided: this.guided() }));
  }

  drawPreview() {
    clearTimeout(this.previewing);
    render(
      this.root.querySelector('[data-content-preview]'),
      previewHtml(this.content, this.edit?.notebook)
    );
  }

  /** "Editar" ou "Ver no livro" (as abas do celular). */
  showView(view) {
    this.root.querySelector('[data-content-view]').dataset.contentView = view;
    this.root.querySelectorAll('[data-content-view-button]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.contentViewButton === view));
    });
  }

  /** As etiquetas do campo, com a digitada; recusada, mostra o motivo e devolve null. */
  readTags() {
    try {
      return this.tags.read();
    } catch (error) {
      this.showError(error);
      return null;
    }
  }

  /** Valida o conteúdo e abre "Adicionar ao caderno". */
  async add() {
    if (!this.package()) return;
    let content = this.content;
    if (this.tags) {
      const etiquetas = this.readTags();
      if (!etiquetas) return;
      content = { ...content, etiquetas };
    }
    if (!(await this.deps.add(content, { hoje: this.deps.hoje, destino: this.destino }))) return;
    this.saved = true;
    this.deps.go();
  }

  /**
   * "Salvar no Caderno" (parte 1c): a edição vira a versão nova do Caderno aberto, com o aviso
   * de tipo restrito (E12) e, se faltar tradução, a escolha entre completar e salvar sem a
   * tradução alinhada (D2). Depois, a volta ao card, com o foco no conteúdo (D1).
   */
  async saveToNotebook() {
    this.read();
    this.root.querySelector('[data-content-status]').textContent = '';
    const etiquetas = this.readTags();
    if (!etiquetas) return;
    const content = { ...this.content, etiquetas };
    const { cadernoId: notebookId, tipoOriginal: originalType } = this.edit;
    const entry = this.deps.notebooks().find((e) => e.id === notebookId);
    if (!entry) {
      this.showError(new Error(CONTENT_EDITOR_TEXTS.fechado));
      return;
    }
    const answer =
      content.tipo !== originalType && needsMixed(entry.caderno, content.tipo)
        ? await this.deps.askMixed(notebookType(entry.caderno), content.tipo)
        : NO_CHANGE;
    if (!answer) return;
    // O "Texto com tradução" pode ser salvo antes do fim, sem perder o que já foi escrito.
    const missing = this.guided() ? 0 : missingTranslations(content);
    if (missing && !(await this.deps.confirmMissing(missing))) {
      [...this.root.querySelectorAll('[data-content-translation]')]
        .find((input) => !input.value.trim())
        .focus();
      return;
    }
    let notebook;
    try {
      notebook = saveContentEdit(entry.caderno, content.licao.id, content, {
        hoje: this.deps.hoje(),
        turnMixed: answer.turnMixed,
        semTraducao: missing > 0,
      });
    } catch (error) {
      this.showError(error);
      return;
    }
    this.deps.saveEdit(notebookId, notebook);
    this.saved = true;
    toast.sucesso(CONTENT_EDITOR_TEXTS.editado);
    this.deps.back({ caderno: notebookId, licao: content.licao.id });
  }
}
