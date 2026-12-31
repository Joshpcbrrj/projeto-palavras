/**
 * Cópias do mesmo Caderno na tela Revisar (Estabilização 09): o painel do conflito com as
 * saídas, o diálogo "Comparar as cópias" (fases, escolhas, travas, resumo, erro e cancelar), a
 * comparação manual entre versões, as ações bloqueadas e o envio no Gerenciar e no Incrementar.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));
const downloadedFiles = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => downloadedFiles.push({ blob, nome: name }),
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const openNotebooks = await import('../js/ui/openNotebooks.js');
const { clearNotebooks, notebookClick, notifyOpenNotebooks, openNotebookEntries } = openNotebooks;
const { compareOpenCopies, conflictPanelHtml, keepOpenCopy, openCompareCopies, CONFLICT_TEXTS } =
  await import('../js/ui/openNotebooks/conflict.js');
const { createNotebookFromMaterial } = await import('../js/study/notebook-material.js');
const { emptyOpenNotebooksState, registerOpenNotebook } =
  await import('../js/study/open-notebooks.js');
const { notebookEntry } = await import('../js/files/importer.js');
const { uploadState, UPLOAD_STATES } = await import('../js/services/uploaded-notebook.js');
const { uploadStateHtml } = await import('../js/ui/notebookActions.js');
const { openAddContent } = await import('../js/screens/content/add.js');
const { newContent } = await import('../js/study/content-editor.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { setNavigator } = await import('../js/core/nav.js');
const { NOTEBOOK_ACTIONS } = await import('../js/study/home-actions.js');

const DAY = new Date(2026, 11, 1, 9, 0);
const base = createNotebookFromMaterial(
  {
    tipo: 'palavras',
    titulo: 'Na estação',
    idioma: 'en-US',
    itens: ['ticket', 'train'],
    traducao: ['bilhete', 'trem'],
  },
  { titulo: 'Inglês', criador: 'Ana', hoje: DAY }
);
const copy = (changes = (b) => b) => changes(structuredClone(base));
const B = () =>
  copy((b) => {
    b.sessoes[0].titulo = 'Na estação de trem';
    b.sessoes[0].etiquetas = ['viagem'];
    return b;
  });

let root;
const dialogs = () => [...document.querySelectorAll('dialog')];
const dialog = () => dialogs().at(-1);
const $ = (selector) => root.querySelector(selector);
const jsonFile = (data, name) =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });
function choose(files) {
  const input = $('#filesInput');
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}
const remount = () => {
  root.replaceChildren();
  mountScreen(new ReviewScreen(), root);
};
async function openCopies(first = base, second = B(), names = ['a.json', 'b.json']) {
  choose([jsonFile(first, names[0])]);
  await vi.waitFor(() => expect(root.querySelector('li.material--notebook')).not.toBeNull());
  choose([jsonFile(second, names[1])]);
  await vi.waitFor(() => expect($('[data-conflict-panel]')).not.toBeNull());
}
const change = (input, checked) => {
  if (input.type === 'checkbox') input.checked = checked ?? !input.checked;
  else input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};
/** A visita do card, como `openNotebooks.js` a monta, para as ações exportadas. */
const visitOf = (state) => ({ state });

beforeEach(() => {
  setNavigator(() => {});
  settings.set('idiomaInterface', 'pt-BR');
  downloadedFiles.length = 0;
  _clearOpenMaterials();
  clearNotebooks();
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'aviso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  root = document.createElement('div');
  document.body.append(root);
  mountScreen(new ReviewScreen(), root);
});

afterEach(() => {
  dialogs().forEach((d) => d.remove());
  root.remove();
  _clearOpenMaterials();
  clearNotebooks();
  vi.restoreAllMocks();
});

describe('painel do conflito', () => {
  test('A e B com o arquivo, a origem e as contagens; as outras ações ficam suspensas', async () => {
    await openCopies();
    const panel = $('[data-conflict-panel]');
    expect(panel.querySelector('.conflict-copy--a').textContent).toContain('a.json');
    expect(panel.querySelector('.conflict-copy--a').textContent).toContain('Cópia já aberta');
    expect(panel.querySelector('.conflict-copy--b').textContent).toContain('Aberta depois');
    expect(panel.textContent).toContain('1 conteúdo');
    expect($('[data-new-lesson]')).toBeNull();
    expect($('[data-notebook-download]')).toBeNull();
    expect(toast.aviso).toHaveBeenCalledWith(CONFLICT_TEXTS.aviso);
  });

  test('"Continuar só com A" fica com a cópia já aberta, e o card volta', async () => {
    await openCopies();
    $('[data-conflict-keep="a"]').click();
    await vi.waitFor(() => expect($('[data-conflict-panel]')).toBeNull());
    expect(openNotebookEntries()[0].caderno.sessoes[0].titulo).toBe('Na estação');
    expect($('[data-new-lesson]')).not.toBeNull();
    expect(toast.sucesso).toHaveBeenCalledWith(CONFLICT_TEXTS.mantida);
    // O botão usado saiu: o foco segue para a primeira ação do mesmo Caderno.
    expect(document.activeElement).toBe($('[data-edit-notebook="0"]'));
  });

  test('"Continuar só com B" pede confirmação quando A tem mudanças não baixadas', async () => {
    const pendingVisit = visitOf(
      registerOpenNotebook(
        {
          ...registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(base, 'a.json')),
        },
        notebookEntry(B(), 'b.json')
      )
    );
    pendingVisit.state.notebooks[0] = { ...pendingVisit.state.notebooks[0], pendingDownload: true };
    const onChange = vi.fn();
    expect(await keepOpenCopy(pendingVisit, 0, 'b', onChange, { confirm: async () => false })).toBe(
      false
    );
    expect(pendingVisit.state.notebooks[0].conflict).toBeDefined();
    // Confirmado, mas o Caderno mudou com o diálogo aberto: nada muda.
    const changed = await keepOpenCopy(pendingVisit, 0, 'b', onChange, {
      confirm: async () => {
        pendingVisit.state = {
          ...pendingVisit.state,
          notebooks: [{ ...pendingVisit.state.notebooks[0] }],
        };
        return true;
      },
    });
    expect(changed).toBe(false);
    expect(await keepOpenCopy(pendingVisit, 0, 'b', onChange, { confirm: async () => true })).toBe(
      true
    );
    expect(pendingVisit.state.notebooks[0].caderno.sessoes[0].titulo).toBe('Na estação de trem');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('"Continuar só com B" sem mudanças pendentes não pergunta', async () => {
    await openCopies();
    $('[data-conflict-keep="b"]').click();
    await vi.waitFor(() => expect($('[data-conflict-panel]')).toBeNull());
    expect(openNotebookEntries()[0].caderno.sessoes[0].titulo).toBe('Na estação de trem');
    expect(dialogs()).toHaveLength(0);
  });

  test('cópias idênticas não mostram o painel', async () => {
    choose([jsonFile(base, 'a.json')]);
    await vi.waitFor(() => expect(root.querySelector('li.material--notebook')).not.toBeNull());
    choose([jsonFile(base, 'a (1).json')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(2));
    expect($('[data-conflict-panel]')).toBeNull();
  });
});

describe('ações bloqueadas no conflito', () => {
  test('editar pela tela inicial, revisar, adicionar e salvar a edição recusam', async () => {
    await openCopies();
    expect(await openNotebooks.runNotebookAction(NOTEBOOK_ACTIONS.EDIT, 0)).toBe(false);
    expect(toast.aviso).toHaveBeenCalledWith(CONFLICT_TEXTS.bloqueado);
    expect(() =>
      openNotebooks.recordOpenLessonReview(base.id, base.sessoes[0].id, { remembered: true })
    ).toThrow(CONFLICT_TEXTS.bloqueado);
    expect(() => openNotebooks.addContentToNotebook(0, {})).toThrow(CONFLICT_TEXTS.bloqueado);
    expect(openNotebooks.saveOpenContentEdit(base.id, base)).toBe(false);
  });

  test('"Adicionar ao caderno" não lista o Caderno em conflito', async () => {
    await openCopies();
    const content = { ...newContent('palavras', { idioma: 'en-US' }), itens: ['apple'] };
    openAddContent(content);
    const choices = dialog().querySelector('[data-content-choices]');
    expect(choices.textContent).not.toContain('Inglês');
  });

  test('notificar sem conflito não mostra o aviso', () => {
    notifyOpenNotebooks({});
    expect(toast.aviso).not.toHaveBeenCalled();
  });

  test('um botão que não é do card não é tratado', () => {
    expect(notebookClick(document.createElement('button'), () => {})).toBe(false);
  });
});

describe('diálogo "Comparar as cópias"', () => {
  test('escolhe por campo, revê o resumo, volta, aplica e baixa a versão nova', async () => {
    await openCopies();
    $('[data-conflict-compare]').click();
    const d = dialog();
    expect(d.querySelector('[aria-current="step"]').textContent).toBe('1. Escolher');
    const titleB = d.querySelector('[data-conflict-lesson] input[name$="-titulo"][value="b"]');
    change(titleB);
    d.querySelector('[data-conflict-next]').click();
    expect(dialog().querySelector('[data-conflict-summary]').textContent).toContain(
      'Escolhas de B: 1'
    );
    expect(document.activeElement).toBe(dialog().querySelector('[data-conflict-body]'));
    dialog().querySelector('[data-conflict-back]').click();
    expect(
      dialog().querySelector('[data-conflict-lesson] input[name$="-titulo"][value="b"]').checked
    ).toBe(true);
    dialog().querySelector('[data-conflict-next]').click();
    dialog().querySelector('[data-conflict-apply]').click();
    await vi.waitFor(() => expect(root.querySelector('[data-combined-badge]')).not.toBeNull());
    expect(toast.sucesso).toHaveBeenCalledWith(CONFLICT_TEXTS.combinadas);
    root.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const saved = JSON.parse(await downloadedFiles[0].blob.text());
    expect(saved.versaoConteudo).toBe(base.versaoConteudo + 1);
    expect(saved.sessoes[0].titulo).toBe('Na estação de trem');
    expect(saved.sessoes[0].etiquetas).toBeUndefined();
    await vi.waitFor(() => expect(root.querySelector('[data-combined-badge]')).toBeNull());
  });

  test('cancelar não muda nada', async () => {
    await openCopies();
    $('[data-conflict-compare]').click();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    expect($('[data-conflict-panel]')).not.toBeNull();
    expect(openNotebookEntries()[0].conflict).toBeDefined();
  });

  test('o Caderno que mudou com o diálogo aberto não recebe a combinação', async () => {
    const state = registerOpenNotebook(
      registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(base, 'a.json')),
      notebookEntry(B(), 'b.json')
    );
    const visit = visitOf(state);
    const onChange = vi.fn();
    const applied = await compareOpenCopies(visit, 0, undefined, onChange, {
      compare: async () => {
        visit.state = { ...visit.state, notebooks: [{ ...visit.state.notebooks[0] }] };
        return { caderno: base, base: 'a' };
      },
    });
    expect(applied).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('manter as duas cópias, trocar o texto e as travas da revisão e da tradução', () => {
    const b = copy((x) => {
      x.sessoes[0].conteudo.itens = ['ticket', 'platform'];
      x.sessoes[0].conteudo.traducao = ['bilhete', 'plataforma'];
      x.sessoes[0].dataRevisao = '2026-12-30';
      return x;
    });
    const result = openCompareCopies(
      {
        a: { fileName: 'a.json', versaoConteudo: 1, caderno: base },
        b: { fileName: 'b.json', versaoConteudo: 1, caderno: b },
      },
      { newId: () => 'copia' }
    );
    const d = dialog();
    const locked = d.querySelectorAll('input[disabled]');
    expect(locked.length).toBe(4);
    expect(d.textContent).toContain('Acompanha o texto (A)');
    change(d.querySelector('input[name$="-texto"][value="b"]'));
    expect(dialog().textContent).toContain('Acompanha o texto (B)');
    expect(document.activeElement).toBe(dialog().querySelector('input[name$="-texto"]:checked'));
    change(dialog().querySelector('[data-conflict-both]'));
    expect(dialog().querySelectorAll('[data-conflict-field^="licao"]')).toHaveLength(0);
    expect(document.activeElement).toBe(dialog().querySelector('[data-conflict-both]'));
    dialog().querySelector('[data-conflict-next]').click();
    expect(dialog().textContent).toContain('Mantidos os dois: 1');
    dialog().querySelector('[data-conflict-apply]').click();
    return result.then((chosen) => {
      expect(chosen.base).toBe('a');
      expect(chosen.caderno.sessoes.map((l) => l.id)).toEqual([base.sessoes[0].id, 'copia']);
    });
  });

  test('campos do Caderno, notas, exclusivos e valores de cada grupo', async () => {
    const a = {
      ...structuredClone(base),
      revisao: { modo: 'intervalo', dias: 1 },
      notasAtivas: false,
      imagemCapa: 'data:image/png;base64,AAAA',
      notas: [
        {
          id: 'n1',
          titulo: 'Diário',
          markdown: 'Ver [a lição](#licao:' + base.sessoes[0].id + ')',
          dataCriacao: '2026-12-01',
          dataEdicao: '2026-12-01',
          edicoes: 0,
        },
        {
          id: 'n2',
          titulo: 'Só A',
          markdown: 'x'.repeat(120),
          dataCriacao: '2026-12-01',
          dataEdicao: '2026-12-01',
          edicoes: 0,
        },
      ],
    };
    a.sessoes[0].campos = { autor: 'Ana' };
    a.sessoes[0].estudar = false;
    a.sessoes[0].extra = 1;
    a.sessoes[0].conteudo.progresso = [
      { revisadoEm: '2026-12-01', revisarEm: '2026-12-02', nivel: 'forte' },
      null,
    ];
    const b = structuredClone(a);
    b.titulo = 'Inglês 2';
    delete b.criador;
    b.idioma = 'xx';
    b.tipo = 'musica';
    b.revisao = { modo: 'intervalo', dias: 9 };
    delete b.notasAtivas;
    delete b.imagemCapa;
    b.notas = [
      { ...a.notas[0], markdown: 'Mudou' },
      { ...a.notas[0], id: 'n3', titulo: 'Só B' },
    ];
    b.sessoes[0].tipo = 'desconhecido';
    b.sessoes[0].conteudo.itens = ['ticket'];
    b.sessoes[0].etiquetas = ['viagem'];
    delete b.sessoes[0].horaCriacao;
    delete b.sessoes[0].campos;
    delete b.sessoes[0].estudar;
    b.sessoes[0].extra = 2;
    b.sessoes[0].dataRevisao = null;
    b.sessoes[0].conteudo.progresso = [null, null];
    delete b.sessoes[0].conteudo.traducao;
    b.sessoes[0].conteudo.titulo = 'Na estação';
    const textLesson = {
      ...structuredClone(a.sessoes[0]),
      id: 'texto',
      modo: 'texto',
      titulo: 'Só em B',
      conteudo: {
        ...a.sessoes[0].conteudo,
        itens: undefined,
        texto: 'Uma linha.',
        traducaoAlinhada: ['Uma.'],
      },
    };
    b.sessoes.push(textLesson);
    const textA = { ...structuredClone(textLesson), titulo: 'Texto de A' };
    a.sessoes.push({
      ...textA,
      id: 'texto2',
      conteudo: {
        ...textA.conteudo,
        traducaoAlinhada: undefined,
        traducao: 'Tudo.',
        marcacoesTexto: [0],
      },
    });
    b.sessoes.push({
      ...textA,
      id: 'texto2',
      conteudo: {
        ...textA.conteudo,
        traducaoAlinhada: undefined,
        traducao: 'Outra.',
        texto: 'Outra linha.',
        marcacoesTexto: [],
      },
    });
    const result = openCompareCopies({
      a: { fileName: 'a.json', versaoConteudo: 1, caderno: a },
      b: { fileName: 'b.json', versaoConteudo: 2, caderno: { ...b, versaoConteudo: 2 } },
    });
    const d = dialog();
    const text = d.textContent.replace(/\s+/g, ' ');
    for (const piece of [
      '(base)',
      'Inglês 2',
      'Com capa',
      'Sem capa',
      'Desligada',
      'Ligada',
      'A cada 1 dia',
      'A cada 9 dias',
      'Música',
      'xx',
      'Sem etiquetas',
      'autor: Ana',
      'Sem campos',
      'Sem tradução',
      'Fora do estudo',
      'Sem data de revisão',
      'Itens marcados: 1',
      'Como está nesta cópia',
      'Só numa das cópias',
      'Só em B',
      'Só A',
      'Só B',
      'Nota 1',
      '1 itens',
      '1 linhas',
    ]) {
      expect(text, piece).toContain(piece);
    }
    // Cada grupo do caderno, das notas e o exclusivo trocam a escolha.
    change(d.querySelector('input[name="caderno-titulo"][value="a"]'));
    change(d.querySelector('input[name="nota-0"][value="ambos"]'));
    change(d.querySelector('[data-conflict-include]'), false);
    change(d.querySelector('input[name$="-etiquetas"][value="a"]'));
    d.querySelector('[data-conflict-next]').click();
    // O idioma "xx" não existe: o resultado é recusado, e "Aplicar" fica indisponível.
    expect(dialog().querySelector('[data-conflict-error]')).not.toBeNull();
    expect(dialog().querySelector('[data-conflict-apply]').disabled).toBe(true);
    dialog().querySelector('[data-close]').click();
    expect(await result).toBeNull();
  });

  test('o link que vai quebrar aparece no resumo', async () => {
    const a = {
      ...structuredClone(base),
      notas: [
        {
          id: 'n1',
          titulo: 'Diário',
          markdown: 'Ver [a lição](#licao:extra)',
          dataCriacao: '2026-12-01',
          dataEdicao: '2026-12-01',
          edicoes: 0,
        },
      ],
    };
    a.sessoes.push({ ...structuredClone(a.sessoes[0]), id: 'extra', titulo: 'Extra' });
    const b = structuredClone(base);
    b.notas = structuredClone(a.notas);
    const result = openCompareCopies({
      a: { fileName: 'a.json', versaoConteudo: 1, caderno: a },
      b: { fileName: 'b.json', versaoConteudo: 1, caderno: b },
    });
    change(dialog().querySelector('[data-conflict-include]'), false);
    dialog().querySelector('[data-conflict-next]').click();
    expect(dialog().querySelector('[data-conflict-broken]').textContent).toContain('Diário');
    dialog().querySelector('[data-close]').click();
    expect(await result).toBeNull();
  });

  test('cópias sem diferença por campo: o aviso e a versão nova', async () => {
    const result = openCompareCopies({
      a: { fileName: 'a.json', versaoConteudo: 1, caderno: base },
      b: { fileName: 'b.json', versaoConteudo: 2, caderno: { ...base, versaoConteudo: 2 } },
    });
    expect(dialog().textContent).toContain(CONFLICT_TEXTS.semDiferencas);
    dialog().querySelector('[data-conflict-next]').click();
    expect(dialog().textContent).toContain('A versão nova sai como versão 3 quando você baixar.');
    dialog().querySelector('[data-conflict-apply]').click();
    expect((await result).base).toBe('b');
  });
});

describe('detalhes do painel e do diálogo', () => {
  test('o painel conta os conteúdos e marca as mudanças pendentes de A', () => {
    const two = copy((b) => {
      b.sessoes.push({ ...structuredClone(b.sessoes[0]), id: 'dois', titulo: 'Dois' });
      return b;
    });
    const state = registerOpenNotebook(
      registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(base, 'a.json')),
      notebookEntry(two, 'b.json')
    );
    const box = document.createElement('div');
    box.innerHTML = String(conflictPanelHtml({ ...state.notebooks[0], pendingDownload: true }, 0));
    expect(box.querySelector('.conflict-copy--b').textContent).toContain('2 conteúdos');
    expect(box.querySelector('.conflict-copy--a .badge').textContent).toBe(CONFLICT_TEXTS.pendente);
  });

  test('uma diferença só, o modo de revisão da escada e o trecho longo da nota', async () => {
    const note = {
      id: 'n1',
      titulo: 'Diário',
      markdown: 'x'.repeat(120),
      dataCriacao: '2026-12-01',
      dataEdicao: '2026-12-01',
      edicoes: 0,
    };
    const a = { ...structuredClone(base), notas: [note] };
    const b = {
      ...structuredClone(base),
      revisao: { modo: 'nenhum' },
      notas: [{ ...note, markdown: 'y' }],
    };
    b.sessoes[0].titulo = 'Outro';
    a.sessoes.push({ ...structuredClone(a.sessoes[0]), id: 'so-a', titulo: 'Só A' });
    const result = openCompareCopies({
      a: { fileName: 'a.json', versaoConteudo: 1, caderno: a },
      b: { fileName: 'b.json', versaoConteudo: 1, caderno: b },
    });
    const text = dialog().textContent.replace(/\s+/g, ' ');
    expect(text).toContain('1 diferença');
    expect(text).toContain('Escada');
    expect(text).toContain('Sem revisão');
    expect(text).toContain('…');
    // A caixa desmarcada continua desmarcada depois de redesenhar.
    change(dialog().querySelector('[data-conflict-include]'), false);
    change(dialog().querySelector('[data-conflict-both]'));
    expect(dialog().querySelector('[data-conflict-include]').checked).toBe(false);
    dialog().querySelector('[data-close]').click();
    expect(await result).toBeNull();
  });

  test('a ação muda só o Caderno do conflito, com outro Caderno aberto', async () => {
    const other = notebookEntry({ ...structuredClone(base), id: 'outro' }, 'outro.json');
    const state = registerOpenNotebook(
      registerOpenNotebook(
        registerOpenNotebook(emptyOpenNotebooksState(), other),
        notebookEntry(base, 'a.json')
      ),
      notebookEntry(B(), 'b.json')
    );
    const visit = visitOf(state);
    expect(await keepOpenCopy(visit, 1, 'a', () => {})).toBe(true);
    expect(visit.state.notebooks[0]).toBe(state.notebooks[0]);
    expect(visit.state.notebooks[1].conflict).toBeUndefined();
  });
});

describe('comparação manual entre versões', () => {
  test('o aviso de versões oferece "Comparar com", e a combinação sai com a versão nova', async () => {
    const newer = { ...B(), versaoConteudo: base.versaoConteudo + 1 };
    choose([jsonFile(base, 'v1.json')]);
    await vi.waitFor(() => expect(root.querySelector('li.material--notebook')).not.toBeNull());
    choose([jsonFile(newer, 'v2.json')]);
    await vi.waitFor(() => expect($('[data-compare-version]')).not.toBeNull());
    expect($('[data-compare-version]').textContent).toContain('Comparar com "v1.json"');
    $('[data-compare-version]').click();
    dialog().querySelector('[data-conflict-next]').click();
    dialog().querySelector('[data-conflict-apply]').click();
    await vi.waitFor(() => expect($('[data-combined-badge]')).not.toBeNull());
    expect($('[data-compare-version]')).toBeNull();
    remount();
    expect($('[data-combined-badge]')).not.toBeNull();
  });
});

describe('Gerenciar e Incrementar', () => {
  test('duas cópias diferentes da mesma versão são recusadas com a orientação', () => {
    const state = registerOpenNotebook(
      registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(base, 'a.json')),
      notebookEntry(B(), 'b.json')
    );
    const upload = uploadState(state);
    expect(upload).toEqual({ state: UPLOAD_STATES.CONFLICT, versao: base.versaoConteudo });
    const box = document.createElement('div');
    box.innerHTML = String(uploadStateHtml(upload, []));
    expect(box.querySelector('[data-upload-conflict]').textContent).toContain(
      `na versão ${base.versaoConteudo}`
    );
  });
});

describe('a Nota do conteúdo e o texto de um arquivo real (Prompt 3, parte 2b)', () => {
  const poemBase = createNotebookFromMaterial(
    {
      tipo: 'texto',
      titulo: 'Mar',
      idioma: 'pt-BR',
      texto: 'O mar\nvai e vem.',
      notaConteudo: 'Ler em voz alta.',
    },
    { titulo: 'Poemas', hoje: DAY }
  );

  test('um Texto diferente nas duas cópias abre a comparação, com o começo do texto e a Nota', () => {
    const b = structuredClone(poemBase);
    b.sessoes[0].conteudo.texto = 'O mar\nnão para.\nNunca.';
    delete b.sessoes[0].notaConteudo;
    openCompareCopies({
      a: { fileName: 'a.json', versaoConteudo: 1, caderno: poemBase },
      b: { fileName: 'b.json', versaoConteudo: 1, caderno: b },
    });
    const field = (name) =>
      dialog().querySelector(`[data-conflict-field$="-${name}"]`).textContent.replace(/\s+/g, ' ');
    expect(field('texto')).toContain('2 linhas · O mar · vai e vem.');
    expect(field('texto')).toContain('3 linhas · O mar · não para. · Nunca.');
    expect(field('nota')).toContain('Nota');
    expect(field('nota')).toContain('Ler em voz alta.');
    expect(field('nota')).toContain('Sem Nota');
  });
});
