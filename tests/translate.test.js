/**
 * Tradução no fim do PDF: tradutores, estrutura preservada, formato do pacote e
 * reaproveitamento de traduções já feitas.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/pdf/exporter.js', async (original) => ({
  ...(await original()),
  exportPdf: vi.fn(async () => 'gerado.pdf'),
}));

const { getTranslator, browserTranslator, translateItems, translateText } =
  await import('../js/pdf/translate.js');
const { createPackage } = await import('../js/contracts/package.js');
const { NO_TRANSLATOR_NOTICE, addTranslation, exportMaterialPdf, knownTranslations } =
  await import('../js/services/export.js');
const { exportPdf } = await import('../js/pdf/exporter.js');
const { settings } = await import('../js/services/settings.js');

beforeEach(() => {
  localStorage.clear();
  settings._reset();
  exportPdf.mockClear();
});

/** API Translator do navegador, falsa: traduz para "[texto]". */
function apiTranslator(availability = 'available') {
  return {
    availability: vi.fn(async () => availability),
    create: vi.fn(async () => ({ translate: vi.fn(async (t) => `[${t}]`) })),
  };
}

describe('tradutores', () => {
  test('material em português não precisa de tradutor; os demais usam o nativo quando disponível', async () => {
    expect(await getTranslator({ idioma: 'pt-BR', api: apiTranslator() })).toBeNull();
    expect((await getTranslator({ idioma: 'en-US', api: apiTranslator() })).nome).toBe(
      'Tradutor do navegador'
    );
  });

  test('tradutor do navegador: indisponível → null; demora demais → erro claro', async () => {
    expect(await browserTranslator('en-US', { api: apiTranslator('unavailable') })).toBeNull();
    expect(await browserTranslator('en-US', { api: undefined })).toBeNull();
    const slow = { availability: async () => 'downloadable', create: () => new Promise(() => {}) };
    await expect(browserTranslator('en-US', { api: slow, limitMs: 10 })).rejects.toThrow(
      /baixando/
    );
  });

  test('mantém idioma de origem e destino separados ao criar o tradutor', async () => {
    const api = apiTranslator();
    await getTranslator({ idioma: 'en-US', idiomaDestino: 'es-ES', api });
    expect(api.availability).toHaveBeenCalledWith({
      sourceLanguage: 'en',
      targetLanguage: 'es',
    });
    expect(api.create).toHaveBeenCalledWith({
      sourceLanguage: 'en',
      targetLanguage: 'es',
    });
  });

  test('texto: cada parágrafo e título vira uma linha traduzida, no mesmo lugar', async () => {
    const translator = await browserTranslator('en-US', { api: apiTranslator() });
    const text = 'First paragraph.\n\nA title\n\nSecond paragraph.';
    expect(await translateText(text, translator)).toBe(
      '[First paragraph.]\n\n[A title]\n\n[Second paragraph.]'
    );
  });

  test('listas: um item traduzido para cada item, na mesma ordem', async () => {
    const translator = await browserTranslator('en-US', { api: apiTranslator() });
    expect(await translateItems(['cat', 'dog'], translator)).toEqual(['[cat]', '[dog]']);
  });
});

describe('formato do pacote', () => {
  test('texto guarda a tradução completa', () => {
    const p = createPackage({ tipo: 'texto', texto: 'Hello.', traducao: 'Olá.' });
    expect(p.traducao).toBe('Olá.');
  });

  test('listas guardam uma tradução por item, alinhada mesmo se houver itens vazios', () => {
    const p = createPackage({
      tipo: 'palavras',
      itens: ['cat', ' ', 'dog'],
      traducao: ['gato', '', 'cão'],
    });
    expect(p.itens).toEqual(['cat', 'dog']);
    expect(p.traducao).toEqual(['gato', 'cão']);
  });

  test('tradução que não corresponde item a item é descartada', () => {
    const p = createPackage({ tipo: 'palavras', itens: ['cat', 'dog'], traducao: ['gato'] });
    expect(p).not.toHaveProperty('traducao');
  });
});

describe('exportação com tradução', () => {
  const words = { tipo: 'palavras', titulo: 'Casa', idioma: 'en-US', itens: ['cat', 'dog'] };

  test('acrescenta a tradução de cada item ao PDF (ligada por padrão)', async () => {
    const steps = [];
    const r = await exportMaterialPdf(words, {
      api: apiTranslator(),
      onStep: (e) => steps.push(e),
    });
    expect(r.pacote.traducao).toEqual(['[cat]', '[dog]']);
    expect(r.aviso).toBe('');
    expect(steps).toEqual(['Traduzindo…', 'Gerando PDF…']);
  });

  test('usa o idioma de destino fornecido para traduzir o material', async () => {
    const api = apiTranslator();
    const result = await exportMaterialPdf(words, { api, idiomaDestino: 'es-ES' });
    expect(api.create).toHaveBeenCalledWith({
      sourceLanguage: 'en',
      targetLanguage: 'es',
    });
    expect(result.pacote).toMatchObject({
      idiomaOrigem: 'en-US',
      idiomaDestino: 'es-ES',
    });
  });

  test('não reutiliza tradução de um idioma de destino diferente', async () => {
    const pkg = createPackage({
      ...words,
      traducao: ['gato', 'cão'],
      idiomaDestino: 'pt-BR',
    });
    const api = apiTranslator();
    const result = await addTranslation(pkg, { api, idiomaDestino: 'es-ES' });
    expect(result.pacote.traducao).toEqual(['[cat]', '[dog]']);
    expect(result.pacote.idiomaDestino).toBe('es-ES');
  });

  test('não reutiliza tradução conhecida de outro destino', () => {
    settings.set('idiomaDestino', 'es-ES');
    const materials = [
      createPackage({
        tipo: 'palavras',
        idioma: 'en-US',
        idiomaDestino: 'pt-BR',
        itens: ['cat'],
        traducao: ['gato'],
      }),
    ];
    expect(knownTranslations(...materials)).toEqual(new Map());
  });

  test('texto: a tradução completa vai para o pacote', async () => {
    const r = await exportMaterialPdf(
      { tipo: 'texto', idioma: 'en-US', texto: 'Hello.\n\nBye.' },
      { api: apiTranslator() }
    );
    expect(r.pacote.traducao).toBe('[Hello.]\n\n[Bye.]');
  });

  test('reaproveita traduções conhecidas e traduz só o que falta', async () => {
    const api = apiTranslator();
    const known = knownTranslations(
      createPackage({ tipo: 'palavras', itens: ['cat'], traducao: ['gato'] })
    );
    const { pacote: pkg } = await addTranslation(createPackage(words), { known, api });
    expect(pkg.traducao).toEqual(['gato', '[dog]']);
    const translator = await api.create.mock.results[0].value;
    expect(translator.translate).toHaveBeenCalledTimes(1);
  });

  test('tudo já traduzido: não chama nenhum tradutor', async () => {
    const api = apiTranslator();
    const known = new Map([
      ['cat', 'gato'],
      ['dog', 'cão'],
    ]);
    const { pacote: pkg } = await addTranslation(createPackage(words), { known, api });
    expect(pkg.traducao).toEqual(['gato', 'cão']);
    expect(api.create).not.toHaveBeenCalled();
  });

  test('não tenta traduzir um pacote que já tem todas as traduções', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['cat', 'dog'],
      traducao: ['gato', 'cão'],
    });
    const api = apiTranslator();
    await expect(addTranslation(pkg, { api })).resolves.toEqual({ pacote: pkg, aviso: '' });
    expect(api.create).not.toHaveBeenCalled();
  });

  test('propaga cancelamento e usa mensagem genérica quando uma falha não tem mensagem', async () => {
    const pkg = createPackage(words);
    const cancellation = new DOMException('cancelado', 'AbortError');
    const canceledApi = {
      availability: async () => 'available',
      create: async () => {
        throw cancellation;
      },
    };
    await expect(addTranslation(pkg, { api: canceledApi })).rejects.toBe(cancellation);

    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const apiWithoutMessage = {
      availability: async () => 'available',
      create: async () => {
        throw {};
      },
    };
    const result = await addTranslation(pkg, { api: apiWithoutMessage });
    expect(result.aviso).toContain('erro desconhecido');
    expect(logError).toHaveBeenCalledOnce();
    logError.mockRestore();
  });

  test('reaproveita apenas traduções conhecidas não vazias', () => {
    expect(
      knownTranslations(
        null,
        { itens: ['cat'], traducao: 'não é uma lista' },
        { itens: ['cat', 'dog'], traducao: ['', 'cão'] }
      )
    ).toEqual(new Map([['dog', 'cão']]));
  });

  test('mantém itens sem tradução e o pacote original se os dados não puderem ser normalizados', async () => {
    const pkg = createPackage(words);
    const apiWithEmptyItem = {
      availability: async () => 'available',
      create: async () => ({
        translate: async (text) => (text === 'cat' ? '' : '[dog]'),
      }),
    };
    const result = await addTranslation(pkg, { api: apiWithEmptyItem });
    expect(result.pacote.traducao).toEqual(['', '[dog]']);

    const invalid = { tipo: 'desconhecido', idioma: '', itens: ['cat'] };
    const api = apiTranslator();
    await expect(addTranslation(invalid, { api })).resolves.toMatchObject({
      pacote: invalid,
      aviso: '',
    });
  });

  test('português não é traduzido; sem tradutor ou com erro, o PDF sai e o app avisa', async () => {
    const pt = await exportMaterialPdf({ ...words, idioma: 'pt-BR' });
    expect(pt.aviso).toBe('');
    expect(pt.pacote).not.toHaveProperty('traducao');

    const withoutTranslator = await exportMaterialPdf(words);
    expect(withoutTranslator.aviso).toBe(NO_TRANSLATOR_NOTICE);

    const failure = { create: vi.fn(async () => Promise.reject(new Error('falha local'))) };
    const withError = await exportMaterialPdf(words, { api: failure });
    expect(withError.aviso).toContain('falha local');
    expect(exportPdf).toHaveBeenCalledTimes(3);
  });

  test('com a opção desligada, o PDF sai sem tradução (mesmo de um PDF que já tinha)', async () => {
    settings.set('incluirTraducao', false);
    const api = apiTranslator();
    const r = await exportMaterialPdf({ ...words, traducao: ['gato', 'cão'] }, { api });
    expect(r.pacote).not.toHaveProperty('traducao');
    expect(api.create).not.toHaveBeenCalled();
  });
});
