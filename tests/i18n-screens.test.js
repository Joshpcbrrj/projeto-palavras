/**
 * Auditoria de tradução: monta as telas reais, aplica o idioma da interface e acusa
 * qualquer texto que continue em alfabeto latino. O russo serve de detector (toda
 * tradução é em cirílico); a paridade de chaves estende o resultado aos demais idiomas.
 * O material do usuário usa o marcador "zzq" e não conta.
 */
import { montarTela } from './helpers/screens.js';
import { readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ lerArquivo: vi.fn(), criarMotor: vi.fn(), gerarMp3: vi.fn() }));
vi.mock('../js/pdf/importer.js', async (importOriginal) => ({
  ...(await importOriginal()),
  lerArquivo: mocks.lerArquivo,
}));
vi.mock('../js/audio/export/index.js', () => ({
  criarMotor: mocks.criarMotor,
  gerarMp3: mocks.gerarMp3,
}));

const { IDIOMAS, IDIOMAS_BASE, IDIOMAS_INTERFACE } = await import('../js/config.js');
const { MenuScreen } = await import('../js/screens/MenuScreen.js');
const { StudyScreen } = await import('../js/screens/StudyScreen.js');
const { TextScreen } = await import('../js/screens/TextScreen.js');
const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { aplicarIdiomaInterface, chavesDoCatalogo, traduzir } =
  await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { criarPacote, criarRevisao } = await import('../js/pdf/format.js');
const { dataISO, somarDias } = await import('../js/core/utils.js');
const { abrirExportacaoMp3 } = await import('../js/ui/mp3Dialog.js');
const { confirmar } = await import('../js/ui/dialog.js');
const { definirNavegador } = await import('../js/core/nav.js');

// Nomes próprios, siglas, formatos e unidades que ficam iguais em qualquer idioma.
const UNIVERSAIS =
  /Aprendendo Palavras|Number 3… window|\b(?:API|txt|MP3|PDF|EPUB|TXT|MD|SRT|VTT|JSON|TSV|Anki|Kokoro|WebGPU|WASM|Workers?|YouGlish|MIT|Chrome|Edge|Safari|Enter|Esc|Escape|Heart|Bella|Michael|Puck|Emma|George|MB|min|shadowing|Shadowing)\b/g;

let raiz;
let tela;

function textosVisiveis() {
  const textos = [];
  const nos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (nos.nextNode()) textos.push(nos.currentNode.nodeValue);
  for (const elemento of document.body.querySelectorAll('*')) {
    for (const atributo of ['aria-label', 'placeholder', 'title', 'alt']) {
      textos.push(elemento.getAttribute(atributo) || '');
    }
  }
  return textos;
}

function semTraducao() {
  aplicarIdiomaInterface('ru-RU');
  const sobras = textosVisiveis()
    .map((texto) => texto.replace(/\s+/g, ' ').trim())
    .filter((texto) =>
      /\p{Script=Latin}{2,}/u.test(texto.replace(/\S*zzq[^\s”"]*/giu, '').replace(UNIVERSAIS, ''))
    );
  aplicarIdiomaInterface('pt-BR');
  return [...new Set(sobras)];
}

const $ = (seletor) => document.querySelector(seletor);
const clicar = (seletor) => $(seletor).click();
function preencher(seletor, valor, evento = 'input') {
  const campo = $(seletor);
  campo.value = valor;
  campo.dispatchEvent(new Event(evento, { bubbles: true }));
}
function marcar(seletor) {
  const campo = $(seletor);
  campo.checked = !campo.checked;
  campo.dispatchEvent(new Event('change', { bubbles: true }));
}
function montar(nova) {
  tela?.desmontar?.();
  document.body.innerHTML = '<main id="app"></main>';
  raiz = $('#app');
  tela = nova;
  montarTela(tela, raiz);
  return tela;
}

beforeEach(() => {
  HTMLElement.prototype.scrollTo ||= () => {};
  localStorage.clear();
  settings._resetar();
  _limparMateriaisAbertos();
  definirNavegador(vi.fn());
  mocks.lerArquivo.mockReset();
  document.body.innerHTML = '';
});

afterEach(() => {
  tela?.desmontar?.();
  tela = null;
  vi.useRealTimers();
});

const idiomas = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');

describe('catálogos dos oito idiomas', () => {
  const todas = [...new Set(idiomas.flatMap(chavesDoCatalogo))];

  test.each(idiomas)('%s tem todas as chaves presentes nos outros idiomas', (idioma) => {
    const presentes = new Set(chavesDoCatalogo(idioma));
    expect(todas.filter((chave) => !presentes.has(chave))).toEqual([]);
  });

  test('há um catálogo em js/i18n/ para cada idioma da interface, menos o pt-BR', () => {
    const arquivos = readdirSync('js/i18n')
      .map((nome) => nome.replace(/\.js$/, ''))
      .sort();
    expect(arquivos).toEqual([...idiomas].sort());
  });

  // Os idiomas novos (Prompt 38: grego, latim, turco, indonésio, malaio, tailandês e o
  // laosiano como tradução) precisam do nome traduzido em todos os catálogos.
  test.each(idiomas)('%s traduz o nome de todos os idiomas de estudo', (idioma) => {
    const nomes = [...Object.values(IDIOMAS), ...Object.values(IDIOMAS_BASE)].map((i) => i.nome);
    const presentes = new Set(chavesDoCatalogo(idioma));
    expect(nomes.filter((nome) => !presentes.has(nome))).toEqual([]);
  });

  test.each(idiomas)('%s preserva os marcadores de valores das chaves', (idioma) => {
    const marcadores = (texto) => (texto.match(/\{\w+\}/g) || []).sort();
    const divergentes = chavesDoCatalogo(idioma).filter(
      (chave) => String(marcadores(traduzir(chave, idioma))) !== String(marcadores(chave))
    );
    expect(divergentes).toEqual([]);
  });

  test('textos com números e nomes mantêm os valores em todos os idiomas', () => {
    for (const idioma of idiomas) {
      expect(traduzir('Estudar palavras capturadas (3)', idioma)).toContain('(3)');
      expect(traduzir('Estudar palavras capturadas (3)', idioma)).not.toContain('capturadas (');
      expect(traduzir('"zzq.pdf" não é um JSON válido.', idioma)).toContain('zzq.pdf');
      expect(traduzir('Ouvir zzqalpha', idioma)).toContain('zzqalpha');
    }
    expect(traduzir('Não foi possível gerar o PDF. Não há conteúdo para exportar.', 'en-US')).toBe(
      'Could not generate the PDF. There is no content to export.'
    );
    expect(traduzir('🔊 Ouvir 🇺🇸', 'en-US')).toBe('🔊 Listen 🇺🇸');
  });
});

describe('telas sem texto em português depois de trocar o idioma', () => {
  test('menu', () => {
    montar(new MenuScreen());
    expect(semTraducao()).toEqual([]);
  });

  test.each(['palavras', 'frases'])('estudo de %s: entrada do material', async (tipo) => {
    vi.useFakeTimers();
    montar(new StudyScreen(tipo));
    expect(semTraducao()).toEqual([]);
    for (const valor of ['!!!', 'zzqalpha.', 'zzqalpha. zzqbeta.']) {
      preencher('#textoEntrada', valor);
      await vi.advanceTimersByTimeAsync(200);
      expect(semTraducao()).toEqual([]);
    }
  });

  test('flashcards de palavras: configuração, sessão e resultado', () => {
    montar(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        contextos: ['zzqcontext zzqalpha', ''],
      })
    );
    expect(semTraducao()).toEqual([]);
    clicar('#btnIniciar');
    expect(semTraducao()).toEqual([]);
    clicar('#btnPausar');
    expect(semTraducao()).toEqual([]);
    clicar('#btnEncerrar');
    expect(semTraducao()).toEqual([]);
    clicar('#btnLista');
    clicar('[data-favorito]');
    expect(semTraducao()).toEqual([]);
  });

  test('quiz de palavras', () => {
    montar(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        significados: ['zzqone', 'zzqtwo'],
      })
    );
    marcar('#cfgQuiz');
    expect(semTraducao()).toEqual([]);
    clicar('#btnIniciar');
    expect(semTraducao()).toEqual([]);
    clicar('[data-quiz-opcao]');
    expect(semTraducao()).toEqual([]);
  });

  test('escuta ativa de frases com shadowing e resultado', async () => {
    montar(new StudyScreen('frases', { itens: ['zzqalpha.', 'zzqbeta.'] }));
    marcar('#cfgEscutaAtiva');
    marcar('#cfgShadowing');
    expect(semTraducao()).toEqual([]);
    clicar('#btnIniciar');
    expect(semTraducao()).toEqual([]);
    clicar('#btnOuvir');
    await vi.waitFor(() => expect($('#btnRevelar').disabled).toBe(false));
    expect(semTraducao()).toEqual([]);
    clicar('#btnRevelar');
    expect(semTraducao()).toEqual([]);
    clicar('[data-escuta="revisar"]');
    clicar('#btnEncerrar');
    expect(semTraducao()).toEqual([]);
  });

  test('ditado: comparação da resposta', () => {
    montar(new StudyScreen('frases', { itens: ['zzqalpha zzqbeta.'] }));
    marcar('#cfgDitado');
    clicar('#btnIniciar');
    expect(semTraducao()).toEqual([]);
    preencher('#ditadoResposta', 'zzqalpha');
    clicar('#btnVerificarDitado');
    expect(semTraducao()).toEqual([]);
  });

  test('material reaberto com revisão', () => {
    const material = criarPacote({
      tipo: 'frases',
      titulo: 'zzqtitle',
      idioma: 'en-US',
      itens: ['zzqalpha.'],
      revisao: criarRevisao({ intervaloDias: 3 }),
    });
    montar(new StudyScreen('frases', { itens: material.itens, material }));
    expect(semTraducao()).toEqual([]);
    clicar('#btnIniciar');
    clicar('#btnProximo');
    expect(semTraducao()).toEqual([]);
  });

  test('leitor de textos: editor, leitura, repetição, lacuna e exportação', () => {
    montar(new TextScreen());
    expect(semTraducao()).toEqual([]);
    clicar('#btnIrOuvir');
    expect(semTraducao()).toEqual([]);
    preencher('#textoConteudo', 'Zzqalpha zzqbeta. Zzqgamma zzqdelta.');
    preencher('#textoTraducaoAlinhada', 'zzqone');
    expect(semTraducao()).toEqual([]);
    preencher('#textoTraducaoAlinhada', 'zzqone\nzzqtwo');
    expect(semTraducao()).toEqual([]);
    clicar('#btnIrOuvir');
    expect(semTraducao()).toEqual([]);
    clicar('#btnMarcarTrecho');
    clicar('#btnLoopB');
    expect(semTraducao()).toEqual([]);
    clicar('#btnLoopA');
    expect(semTraducao()).toEqual([]);
    clicar('#btnLoopB');
    expect(semTraducao()).toEqual([]);
    clicar('#btnLimparLoop');
    clicar('#btnLoopSelecao');
    $('#btnLoopSelecao').disabled = false;
    clicar('#btnLoopSelecao');
    expect(semTraducao()).toEqual([]);
    clicar('#btnClozeFrase');
    clicar('#clozeVerificar');
    expect(semTraducao()).toEqual([]);
    preencher('#clozeResposta', 'zzqwrong');
    clicar('#clozeVerificar');
    expect(semTraducao()).toEqual([]);
    clicar('#clozeRevelar');
    expect(semTraducao()).toEqual([]);
    tela.selecaoVocabulario = { palavra: 'zzqalpha', contexto: 'Zzqalpha zzqbeta.' };
    tela.capturarPalavraSelecionada();
    expect(semTraducao()).toEqual([]);
    tela.selecaoVocabulario = { palavra: 'zzqalpha', contexto: 'Zzqalpha zzqbeta.' };
    tela.capturarPalavraSelecionada();
    expect(semTraducao()).toEqual([]);
    marcar('#leitorShadowing');
    clicar('#btnRevelarTexto');
    expect(semTraducao()).toEqual([]);
  });

  test('revisão de arquivos: lista vazia, materiais, fila de hoje e combinação', async () => {
    montar(new ReviewScreen());
    expect(semTraducao()).toEqual([]);
    const ontem = dataISO(somarDias(new Date(), -3));
    const lista = (titulo) =>
      criarPacote({
        tipo: 'palavras',
        titulo,
        idioma: 'en-US',
        itens: ['zzqalpha', 'zzqbeta'],
        contextos: ['zzqcontext', ''],
        significados: ['zzqmeaning', ''],
        notas: ['zzqnote', ''],
        progresso: [{ revisadoEm: ontem, revisarEm: ontem, nivel: 'fraca' }, null],
      });
    mocks.lerArquivo
      .mockResolvedValueOnce([{ ...lista('zzqfirst'), nomeArquivo: 'zzqa.pdf', origem: 'legado' }])
      .mockResolvedValueOnce([
        { ...lista('zzqsecond'), nomeArquivo: 'zzqb.pdf', origem: 'texto-livre' },
      ])
      .mockResolvedValueOnce([
        {
          ...criarPacote({
            tipo: 'texto',
            titulo: 'zzqthird',
            idioma: 'en-US',
            texto: 'zzqalpha zzqbeta.',
            revisao: criarRevisao({ intervaloDias: 1 }),
          }),
          nomeArquivo: 'zzqc.pdf',
        },
      ])
      .mockRejectedValueOnce(new Error('"zzqd.json" não é um JSON válido.'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await tela.abrir(['a', 'b', 'c', 'd'].map((n) => new File([''], `zzq${n}.pdf`)));
    expect(semTraducao()).toEqual([]);
    clicar('[data-combinar-pdf]');
    expect(semTraducao()).toEqual([]);
  });

  test.each([
    ['palavras', { tipo: 'palavras', idioma: 'fr-FR', itens: ['zzqalpha'] }],
    ['diálogo', { tipo: 'texto', idioma: 'en-US', texto: 'Zzqa: zzqalpha.\nZzqb: zzqbeta.' }],
  ])('diálogo de MP3: %s', (_, conteudo) => {
    abrirExportacaoMp3({ titulo: 'zzqtitle', ...conteudo });
    expect(semTraducao()).toEqual([]);
  });

  test.each([
    'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    '3 arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.',
    'Gerar um único PDF com 4 palavras de 2 arquivos?',
    'Gerar um único PDF com 4 frases de 2 arquivos?',
    '2 palavras encontrada(s), sem repetições.',
    '1 frase encontrada(s), sem repetições.',
    '≈ 2 min para 4 palavras',
    'Frase 1 de 2',
    '📋 Ocultar palavras',
    '📋 Ocultar frases',
    '12 palavras · 3 frases · ≈ 2 min de leitura',
    '3 traduções alinhadas ao texto.',
    'Informe exatamente 3 linhas não vazias, uma por frase do texto.',
    '2 frase(s) marcada(s) para destacar no PDF.',
    'Início A marcado na frase 2.',
    'Nenhuma frase encontrada no texto.',
    'Nenhuma palavra encontrada no texto.',
    'Nenhuma voz de zzq instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.',
    '4 voz(es) disponível(is). ★ indica vozes mais naturais.',
    '4 voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.',
    'Em 7 dias',
    'Em 7 dias (recomendado)',
    'Revisar em 7 dias',
    'Revisão atrasada há 7 dias',
    'Repetir cada frase',
    'Repetir cada palavra',
    '2,5 s (tempo para repetir)',
    'Preparando a voz…',
    'Preparando a voz… 40%',
    'Gerando trecho 2 de 9…',
    'Motor selecionado: WASM. A síntese, preparação e codificação ocorrem em Workers.',
    'Modelo pronto; gerando o áudio…',
    'Montando o arquivo MP3…',
    '✕ Cancelar',
    'Gerando o PDF e preparando a voz…',
    'Traduzindo para o PDF e preparando a voz…',
    'Desempenho desta geração (medido apenas nesta página)',
    'Modelo frio: 4.0 s · síntese 2.0 s · preparação 0.5 s · codificação 0.7 s · total 7.2 s.',
    'Modelo quente: 0.0 s · síntese 2.0 s · preparação 0.5 s · codificação 0.7 s · total 3.2 s.',
    'Arquivos abertos (3)',
    '3 arquivos abertos.',
    'Revisar fracas (2)',
    'Revisar vencidas (2)',
    'Nenhuma palavra encontrada.',
    'Nenhuma frase encontrada.',
    'Pausa entre frases (segundos)',
    'Pausa entre palavras (segundos)',
    'Falar cada palavra automaticamente',
    'Falar cada frase automaticamente',
    'Todas (3)',
    'Para revisar (1)',
    'Entendi (1)',
    'Estudadas (3)',
  ])('mensagem montada em tempo de execução: %s', (mensagem) => {
    const aviso = document.createElement('p');
    aviso.textContent = mensagem;
    document.body.append(aviso);
    expect(semTraducao()).toEqual([]);
  });

  test('o conteúdo do usuário não é traduzido, mesmo quando coincide com um rótulo', () => {
    montar(
      new StudyScreen('palavras', {
        itens: ['zzqalpha', 'zzqbeta'],
        significados: ['Cancelar', 'Salvar'],
      })
    );
    marcar('#cfgQuiz');
    clicar('#btnIniciar');
    aplicarIdiomaInterface('en-US');
    const opcoes = [...document.querySelectorAll('[data-quiz-opcao]')].map((o) =>
      o.textContent.trim()
    );
    aplicarIdiomaInterface('pt-BR');
    expect(opcoes.sort()).toEqual(['Cancelar', 'Salvar']);
  });

  test('a instrução do cartão acompanha a troca de idioma durante a sessão', () => {
    montar(new StudyScreen('frases', { itens: ['zzqalpha.'] }));
    marcar('#cfgEscutaAtiva');
    clicar('#btnIniciar');
    aplicarIdiomaInterface('en-US');
    const emIngles = $('#flashcardTexto').textContent;
    aplicarIdiomaInterface('pt-BR');
    expect(emIngles).toBe(traduzir('Ouça a frase e tente compreendê-la.', 'en-US'));
    expect($('#flashcardTexto').textContent).toBe('Ouça a frase e tente compreendê-la.');
  });

  test('diálogo de confirmação', () => {
    confirmar({ titulo: 'Exportar PDF combinado', mensagem: '', confirmar: 'Gerar PDF' });
    expect(semTraducao()).toEqual([]);
  });
});
