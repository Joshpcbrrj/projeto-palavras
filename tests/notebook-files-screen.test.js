/**
 * Tela Revisar, arquivos do Caderno (P10): lembrete, avisos de escolha, oferta do jeito
 * separado, versões diferentes do mesmo Caderno e painel de download. Nada disso aparece
 * para quem usa só materiais avulsos, sem Caderno.
 */
import { montarTela } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

const baixados = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  baixarArquivo: (blob, nome) => baixados.push({ blob, nome }),
}));

const { ReviewScreen, LEMBRETE_CADERNO, AVISO_ARQUIVOS_VERSAO_3, _limparMateriaisAbertos } =
  await import('../js/screens/ReviewScreen.js');
const { TIPOS, IDIOMAS_INTERFACE } = await import('../js/config.js');
const { criarNovoCaderno, incrementarSessao } = await import('../js/study/notebook.js');
const { TEXTOS_ARQUIVOS_CADERNO } = await import('../js/study/notebook-content.js');
const { lerMarcadorCaderno } = await import('../js/study/notebook-copy.js');
const { gerarEpubCaderno } = await import('../js/epub/notebook.js');
const { criarPacote } = await import('../js/pdf/format.js');
const { toast } = await import('../js/ui/toast.js');
const { traduzir } = await import('../js/services/i18n.js');
const { copiaCompletaEpub } = await import('./helpers/notebook-copy.js');

let raiz;

const v1 = criarNovoCaderno(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', itens: ['ticket'] } },
  { hoje: new Date(2026, 11, 3) }
);
const v2 = incrementarSessao(
  v1,
  { conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] } },
  { hoje: new Date(2026, 11, 4) }
);

const arquivoJson = (dados, nome = 'caderno.json') =>
  new File([JSON.stringify(dados)], nome, { type: 'application/json' });

async function arquivoEpub(caderno, nome, completo = false) {
  const copia = completo ? await copiaCompletaEpub(caderno) : undefined;
  const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync, copia });
  return new File([bytes], nome, { type: 'application/epub+zip' });
}

function escolher(seletor, arquivos) {
  const entrada = raiz.querySelector(seletor);
  Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
  entrada.dispatchEvent(new Event('change'));
}

const abertos = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
const texto = () => raiz.textContent.replace(/\s+/g, ' ');
const painel = () => raiz.querySelector('[data-download-caderno]');

function marcar(seletor, marcado = true) {
  const campo = painel().querySelector(seletor);
  campo.checked = marcado;
  campo.dispatchEvent(new Event('change', { bubbles: true }));
}

const botoesPainel = () =>
  [...painel().querySelectorAll('[data-baixar]')].map((b) => b.dataset.baixar);

beforeEach(() => {
  _limparMateriaisAbertos();
  baixados.length = 0;
  for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, tipo).mockImplementation(() => {});
  }
  raiz = document.createElement('div');
  document.body.append(raiz);
  montarTela(new ReviewScreen(), raiz);
});

afterEach(() => {
  raiz.remove();
  vi.restoreAllMocks();
});

describe('sem Caderno', () => {
  test('lições avulsas não mostram nenhum aviso de arquivos do Caderno', async () => {
    expect(raiz.querySelector('.lembrete-caderno')).toBeNull();
    const material = criarPacote({ tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] });
    escolher('#entradaArquivos', [arquivoJson(material, 'm.json')]);
    await abertos();
    expect(raiz.querySelector('.lembrete-caderno')).toBeNull();
    expect(raiz.querySelector('[data-download-caderno]')).toBeNull();
    expect(raiz.querySelector('.caderno-aviso')).toBeNull();
    expect(texto()).not.toContain('arquivo principal');
    expect(texto()).not.toContain(TEXTOS_ARQUIVOS_CADERNO.separados);
    expect(toast.aviso).not.toHaveBeenCalled();
  });
});

describe('aviso dos arquivos avulsos da versão 3 (Decisões 24 e 51)', () => {
  const aviso = () => raiz.querySelector('[data-aviso-versao-3]');

  test('não aparece sem arquivo aberto', () => {
    expect(aviso()).toBeNull();
  });

  test('aparece no topo com um JSON avulso do app e some ao limpar', async () => {
    const material = criarPacote({ tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] });
    escolher('#entradaArquivos', [arquivoJson(material, 'm.json')]);
    await abertos();
    expect(aviso().textContent).toContain(AVISO_ARQUIVOS_VERSAO_3);
    expect(aviso().getAttribute('role')).toBe('note');
    expect(raiz.querySelector('.tela').firstElementChild.contains(aviso())).toBe(true);
    raiz.querySelector('#btnLimparLista').click();
    expect(aviso()).toBeNull();
  });

  test('não aparece com texto livre nem só com um Caderno', async () => {
    escolher('#entradaArquivos', [new File(['Hello there.'], 'notas.txt', { type: 'text/plain' })]);
    await abertos();
    escolher('#entradaArquivos', [arquivoJson(v2)]);
    await abertos(2);
    expect(raiz.querySelector('.lembrete-caderno')).not.toBeNull();
    expect(aviso()).toBeNull();
  });

  test('o aviso está nos oito idiomas e não cita os Cadernos como perdidos', () => {
    expect(AVISO_ARQUIVOS_VERSAO_3).toContain('4.0.0');
    expect(AVISO_ARQUIVOS_VERSAO_3).toContain('os Cadernos serão convertidos');
    for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
      const traduzido = traduzir(AVISO_ARQUIVOS_VERSAO_3, idioma);
      expect(traduzido, idioma).not.toBe(AVISO_ARQUIVOS_VERSAO_3);
      expect(traduzido, idioma).toContain('4.0.0');
    }
  });
});

describe('com Caderno', () => {
  test('lembrete fixo no topo da tela, que some ao limpar os cadernos', async () => {
    escolher('#entradaArquivos', [arquivoJson(v2)]);
    await abertos();
    const lembrete = raiz.querySelector('.lembrete-caderno');
    expect(lembrete.textContent).toContain(LEMBRETE_CADERNO);
    // No topo: antes da área de abrir arquivos.
    expect(raiz.querySelector('.tela').firstElementChild.contains(lembrete)).toBe(true);
    raiz.querySelector('#btnLimparCadernos').click();
    expect(raiz.querySelector('.lembrete-caderno')).toBeNull();
  });

  test('o lembrete aparece também com só um Caderno leve aguardando o JSON', async () => {
    escolher('#entradaEpub', [await arquivoEpub(v2, 'leve.epub')]);
    await abertos();
    expect(raiz.querySelector('.lembrete-caderno')).not.toBeNull();
  });

  test('painel de download: separados por padrão, aviso só ao escolher só o Caderno', async () => {
    escolher('#entradaArquivos', [arquivoJson(v2)]);
    await abertos();
    expect(raiz.querySelector('[data-oferta-separados]')).toBeNull();
    const aviso = painel().querySelector('[data-aviso-separados]');
    expect(aviso.hidden).toBe(true);
    expect(botoesPainel()).toEqual(['zip', 'json', 'pdf']);

    marcar('input[value="so-caderno"]');
    expect(aviso.hidden).toBe(false);
    expect(aviso.textContent).toContain(TEXTOS_ARQUIVOS_CADERNO.separados);
    // O JSON puro continua com botão próprio no "só o Caderno" (Decisão 21h).
    expect(botoesPainel()).toEqual(['zip', 'json', 'pdf']);

    marcar('input[value="pdf"]', false);
    expect(botoesPainel()).toEqual(['json']);
    expect(painel().textContent).toContain('Escolha pelo menos um formato do Caderno.');

    marcar('input[value="separados"]');
    expect(aviso.hidden).toBe(true);
    expect(botoesPainel()).toEqual(['zip', 'json']);
  });

  test('"Baixar tudo (ZIP)" e o botão por arquivo usam o mesmo nome-base', async () => {
    escolher('#entradaArquivos', [arquivoJson(v2)]);
    await abertos();
    marcar('input[value="pdf"]', false);
    marcar('input[value="epub"]');
    painel().querySelector('[data-baixar="zip"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    painel().querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));

    const [zip, json] = baixados;
    // No "só o Caderno", o ZIP leva só o Caderno completo, e o JSON tem botão próprio.
    marcar('input[value="so-caderno"]');
    painel().querySelector('[data-baixar="zip"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(3));
    painel().querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(4));
    const soCaderno = fflate.unzipSync(new Uint8Array(await baixados[2].blob.arrayBuffer()));
    expect(Object.keys(soCaderno).map((n) => n.split('.').pop())).toEqual(['epub']);
    expect(baixados[3].nome.endsWith('.json')).toBe(true);

    const base = zip.nome.replace(/\.zip$/, '');
    expect(json.nome).toBe(`${base}.json`);
    const conteudo = fflate.unzipSync(new Uint8Array(await zip.blob.arrayBuffer()));
    expect(Object.keys(conteudo)).toEqual([`${base}.json`, `${base}.epub`]);
    expect(toast.sucesso).toHaveBeenCalledWith(`Arquivo baixado: ${zip.nome}`);
  });

  test('Caderno completo: repete o aviso e oferece o JSON e o Caderno leve', async () => {
    escolher('#entradaEpub', [await arquivoEpub(v2, 'completo.epub', true)]);
    await abertos();
    const esperado = `Você abriu um Caderno completo. ${TEXTOS_ARQUIVOS_CADERNO.separados}`;
    expect(toast.aviso).toHaveBeenCalledWith(esperado);
    const oferta = raiz.querySelector('[data-oferta-separados]');
    expect(oferta.textContent.replace(/\s+/g, ' ')).toContain(esperado);

    oferta.querySelector('[data-baixar-separados]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    const conteudo = fflate.unzipSync(new Uint8Array(await baixados[0].blob.arrayBuffer()));
    const nomes = Object.keys(conteudo);
    expect(nomes.map((n) => n.split('.').pop())).toEqual(['json', 'epub']);
    // O EPUB oferecido é o leve, no mesmo formato do arquivo aberto.
    const epub = fflate.unzipSync(conteudo[nomes[1]]);
    expect(lerMarcadorCaderno(new TextDecoder().decode(epub['OEBPS/content.opf'])).modo).toBe(
      'leve'
    );
  });

  test('JSON e Caderno do mesmo id com versões diferentes: avisa qual é o mais recente', async () => {
    escolher('#entradaArquivos', [arquivoJson(v1, 'antigo.json')]);
    await abertos();
    escolher('#entradaEpub', [await arquivoEpub(v2, 'novo-leve.epub')]);
    await abertos(2);
    const aviso = raiz.querySelector('[data-aviso-versoes]').textContent.replace(/\s+/g, ' ');
    expect(aviso).toContain('O mais recente é "novo-leve.epub", versão 2.');
    expect(aviso).toContain('O JSON da versão 2 não está aberto');
  });

  test('o Caderno mostrado é o mais recente com os dados, em qualquer ordem', async () => {
    escolher('#entradaEpub', [await arquivoEpub(v2, 'novo.epub', true)]);
    await abertos();
    escolher('#entradaArquivos', [arquivoJson(v1, 'antigo.json')]);
    await abertos(2);
    expect(raiz.querySelector('.material--caderno').textContent).toContain('Versão 2');
    const aviso = raiz.querySelector('[data-aviso-versoes]').textContent;
    expect(aviso).toContain('O mais recente é "novo.epub", versão 2.');
    expect(aviso).not.toContain('não está aberto');
  });

  test('os textos novos da tela estão nos oito idiomas', () => {
    const textos = [
      LEMBRETE_CADERNO,
      `Você abriu um Caderno completo. ${TEXTOS_ARQUIVOS_CADERNO.separados}`,
      'Baixar agora o JSON e o Caderno leve (ZIP)',
      'Há arquivos deste Caderno com versões diferentes. O mais recente é "a.pdf", versão 3.',
      'O JSON da versão 3 não está aberto: abra-o para revisar a versão mais recente.',
      'Baixar arquivos do Caderno',
      'Como guardar',
      'JSON e Caderno leve, separados (recomendado)',
      'Só o Caderno completo',
      'Formatos do Caderno',
      'Baixar tudo (ZIP)',
      'Baixar JSON',
      'Baixar PDF',
      'Baixar EPUB',
      'Escolha pelo menos um formato do Caderno.',
      'Gerando arquivos…',
      'Arquivo baixado: c.zip',
      'Não foi possível baixar os arquivos do Caderno.',
    ];
    for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
      for (const t of textos) expect(traduzir(t, idioma), `${idioma}: ${t}`).not.toBe(t);
    }
    expect(traduzir(textos[3], 'en-US')).toBe(
      'Some files of this notebook have different versions. The most recent is "a.pdf", version 3.'
    );
  });
});
