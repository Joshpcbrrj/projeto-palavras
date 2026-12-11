// @vitest-environment node
/**
 * Sumário com datas e calendário de estudo do Caderno (P9c): dados puros, montagem
 * traduzida e o mesmo conteúdo no PDF e no EPUB.
 */
import { readFileSync } from 'node:fs';
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test } from 'vitest';
import { IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { formatarDataCurta, formatarDataExtenso } from '../js/core/utils.js';
import { montarArquivosEpubCaderno } from '../js/epub/notebook.js';
import { gerarDocumentoCaderno } from '../js/pdf/notebook.js';
import { traduzir } from '../js/services/i18n.js';
import { criarNovoCaderno, incrementarSessao, validarCaderno } from '../js/study/notebook.js';
import {
  MARCA_ESTUDO,
  montarCalendario,
  montarConteudoCaderno,
} from '../js/study/notebook-content.js';
import {
  MARCAS_REVISAO,
  PRIMEIRO_DIA_SEMANA,
  SEMANAS_CALENDARIO,
  calendarioEstudo,
  marcasRevisao,
} from '../js/study/notebook-study.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const dia = (ano, mes, d) => new Date(ano, mes - 1, d, 12, 0);
const HOJE = dia(2026, 12, 3);

const palavras = {
  conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', titulo: 'Viagem', itens: ['ticket'] },
};
const frases = {
  titulo: 'No hotel',
  conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.'] },
};
const texto = {
  titulo: 'Notícia',
  conteudo: { tipo: TIPOS.TEXTO, idioma: 'en-US', texto: 'The train left early.' },
};

/**
 * Estudo em 1, 2 e 3 de dezembro. Lição 1 revisa em 2/12 (atrasada em 3/12), lição 2 em
 * 3/12 (para hoje) e lição 3, criada em 3/12, em 4/12 (futura).
 */
function cadernoBase({ ultimaRevisao = null } = {}) {
  let caderno = criarNovoCaderno({ titulo: 'Inglês', idioma: 'en-US' }, palavras, {
    hoje: dia(2026, 12, 1),
  });
  caderno = incrementarSessao(caderno, frases, { hoje: dia(2026, 12, 2) });
  caderno = incrementarSessao(caderno, texto, { hoje: HOJE });
  return validarCaderno({ ...caderno, ultimaRevisao });
}

/** Caderno mínimo para os cálculos puros. */
const minimo = (diasEstudo, revisoes = [], ultimaRevisao = null) => ({
  diasEstudo,
  ultimaRevisao,
  sessoes: revisoes.map((dataRevisao, i) => ({ id: `s${i + 1}`, dataRevisao })),
});

describe('marcasRevisao', () => {
  test('atrasada, para hoje e futura, com pendente quando hoje tem estudo sem revisão', () => {
    const marcas = marcasRevisao(cadernoBase(), { hoje: HOJE });
    expect([...marcas.values()]).toEqual([
      [MARCAS_REVISAO.atrasada, MARCAS_REVISAO.pendente],
      [MARCAS_REVISAO.hoje, MARCAS_REVISAO.pendente],
      [],
    ]);
  });

  test('sem pendente quando a última revisão no app é de hoje', () => {
    const marcas = marcasRevisao(cadernoBase({ ultimaRevisao: '2026-12-03' }), { hoje: HOJE });
    expect([...marcas.values()]).toEqual([['atrasada'], ['hoje'], []]);
  });

  test('sem pendente quando hoje não tem dia de estudo', () => {
    const c = minimo(['2026-12-01'], ['2026-12-02', '2026-12-10', '2026-12-20']);
    expect([...marcasRevisao(c, { hoje: dia(2026, 12, 10) }).values()]).toEqual([
      ['atrasada'],
      ['hoje'],
      [],
    ]);
  });

  test('lições futuras nunca levam pendente', () => {
    const c = minimo(['2026-12-10'], ['2026-12-11']);
    expect([...marcasRevisao(c, { hoje: dia(2026, 12, 10) }).values()]).toEqual([[]]);
  });
});

describe('calendarioEstudo', () => {
  test('12 semanas completas, a última com hoje e os dias seguintes como futuros', () => {
    const c = minimo(['2026-12-01', '2026-12-03', '2026-12-05']);
    const cal = calendarioEstudo(c, { hoje: HOJE, idiomaInterface: 'pt-BR' });
    expect(SEMANAS_CALENDARIO).toBe(12);
    expect(cal.semanas).toHaveLength(12);
    expect(cal.semanas.every((semana) => semana.length === 7)).toBe(true);
    // 3/12/2026 é quinta-feira; em português a semana vai de domingo a sábado.
    expect(cal.fim).toBe('2026-12-05');
    expect(cal.inicio).toBe('2026-09-13');
    expect(cal.hoje).toBe('2026-12-03');
    const ultima = cal.semanas.at(-1);
    expect(ultima.map((d) => d.data)).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
    expect(ultima.map((d) => d.estudou)).toEqual([false, false, true, false, true, false, false]);
    expect(ultima.filter((d) => d.hoje).map((d) => d.data)).toEqual(['2026-12-03']);
    expect(ultima.map((d) => d.futuro)).toEqual([false, false, false, false, false, true, true]);
    // Um dia futuro no histórico (relógio adiantado) não aparece como estudado.
    expect(ultima[6].estudou).toBe(false);
    expect(cal.semanas.flat().filter((d) => d.hoje)).toHaveLength(1);
  });

  test('dias seguidos, sem repetir nem pular datas', () => {
    const cal = calendarioEstudo(minimo([]), { hoje: HOJE });
    const datas = cal.semanas.flat().map((d) => d.data);
    expect(new Set(datas).size).toBe(84);
    for (let i = 1; i < datas.length; i++) {
      const anterior = new Date(`${datas[i - 1]}T12:00`);
      const atual = new Date(`${datas[i]}T12:00`);
      expect(Math.round((atual - anterior) / 86400000), datas[i]).toBe(1);
    }
  });

  test.each(Object.entries(PRIMEIRO_DIA_SEMANA))(
    'primeiro dia da semana em %s',
    (idioma, primeiro) => {
      const cal = calendarioEstudo(minimo([]), { hoje: HOJE, idiomaInterface: idioma });
      expect(cal.primeiroDiaSemana).toBe(primeiro);
      for (const semana of cal.semanas) {
        expect(new Date(`${semana[0].data}T12:00`).getDay()).toBe(primeiro);
      }
      expect(cal.fim).toBe(primeiro === 1 ? '2026-12-06' : '2026-12-05');
    }
  );

  test('domingo e segunda conforme o idioma, e todos os idiomas da interface na tabela', () => {
    expect(Object.keys(PRIMEIRO_DIA_SEMANA).sort()).toEqual(Object.keys(IDIOMAS_INTERFACE).sort());
    expect(PRIMEIRO_DIA_SEMANA['pt-BR']).toBe(0);
    expect(PRIMEIRO_DIA_SEMANA['fr-FR']).toBe(1);
  });

  test('hoje no primeiro dia da semana: a última semana tem seis dias futuros', () => {
    const domingo = dia(2026, 12, 6);
    const ultima = calendarioEstudo(minimo([]), {
      hoje: domingo,
      idiomaInterface: 'pt-BR',
    }).semanas.at(-1);
    expect(ultima[0]).toMatchObject({ data: '2026-12-06', hoje: true, futuro: false });
    expect(ultima.filter((d) => d.futuro)).toHaveLength(6);
  });

  test('virada de mês e de ano', () => {
    const c = minimo(['2026-12-31', '2027-01-01', '2027-01-02']);
    const cal = calendarioEstudo(c, { hoje: dia(2027, 1, 6), idiomaInterface: 'pt-BR' });
    expect(cal.inicio).toBe('2026-10-18');
    expect(cal.fim).toBe('2027-01-09');
    const virada = cal.semanas.find((semana) => semana.some((d) => d.data === '2027-01-01'));
    expect(virada.map((d) => d.data)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(virada.filter((d) => d.estudou).map((d) => d.data)).toEqual([
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  test('número de semanas configurável', () => {
    expect(calendarioEstudo(minimo([]), { hoje: HOJE, semanas: 4 }).semanas).toHaveLength(4);
  });
});

describe('montarCalendario', () => {
  test('textos, cabeçalho, marca de estudo e rótulos completos em português', () => {
    const c = minimo(['2026-12-01', '2026-12-03']);
    const cal = montarCalendario(c, { hoje: HOJE, idiomaInterface: 'pt-BR' });
    expect(cal.titulo).toBe('Calendário de estudo');
    expect(cal.periodo).toBe(
      `Período: de ${formatarDataCurta('2026-09-13', 'pt-BR')} a ${formatarDataCurta('2026-12-05', 'pt-BR')}`
    );
    expect(cal.legenda).toBe('x = dia de estudo · em destaque = hoje');
    expect(cal.cabecalho).toHaveLength(7);
    expect(cal.cabecalho[0]).toMatch(/^dom/);
    const ultima = cal.semanas.at(-1).dias;
    expect(ultima.map((d) => d.numero)).toEqual(['29', '30', '1', '2', '3', '4', '5']);
    expect(ultima.map((d) => d.marca)).toEqual(['', '', MARCA_ESTUDO, '', 'x', '', '']);
    expect(ultima[2].rotulo).toBe('terça-feira, 1 de dezembro de 2026: estudou');
    expect(ultima[3].rotulo).toBe('quarta-feira, 2 de dezembro de 2026: não estudou');
    expect(ultima[4].rotulo).toBe('Hoje, quinta-feira, 3 de dezembro de 2026: estudou');
    expect(ultima[5].rotulo).toBe('sexta-feira, 4 de dezembro de 2026: dia que ainda não chegou');
  });

  test('mês na primeira linha e onde um mês começa, com o ano na primeira linha e em janeiro', () => {
    const cal = montarCalendario(minimo([]), { hoje: dia(2027, 1, 6), idiomaInterface: 'pt-BR' });
    const meses = cal.semanas.map((s) => s.mes);
    const comNome = meses.map((mes, i) => [i, mes]).filter(([, mes]) => mes);
    // Começa em 18/10/2026; 1/11 abre a linha 2, 1/12 cai na linha 6 e 1/1/2027 na 10.
    expect(comNome.map(([i]) => i)).toEqual([0, 2, 6, 10]);
    expect(comNome[0][1]).toMatch(/out.*2026/);
    expect(comNome[1][1]).toMatch(/^nov/);
    expect(comNome[1][1]).not.toMatch(/\d/);
    expect(comNome[2][1]).toMatch(/^dez/);
    expect(comNome[3][1]).toMatch(/jan.*2027/);
  });

  test.each(Object.keys(IDIOMAS_INTERFACE))('textos traduzidos em %s', (idioma) => {
    const cal = montarCalendario(minimo(['2026-12-01']), { hoje: HOJE, idiomaInterface: idioma });
    const { inicio, fim } = calendarioEstudo(minimo([]), { hoje: HOJE, idiomaInterface: idioma });
    expect(cal.legenda.startsWith('x = ')).toBe(true);
    expect(cal.periodo).toContain(formatarDataCurta(inicio, idioma));
    expect(cal.periodo).toContain(formatarDataCurta(fim, idioma));
    expect(cal.periodo).not.toMatch(/\{(inicio|fim)\}/);
    const rotulos = cal.semanas.flatMap((s) => s.dias.map((d) => d.rotulo)).join('\n');
    expect(rotulos).toContain(formatarDataExtenso('2026-12-01', idioma));
    if (idioma !== 'pt-BR') {
      for (const pt of ['Calendário', 'Período: de ', 'dia de estudo', 'estudou', 'Hoje,']) {
        expect(
          `${cal.titulo} ${cal.periodo} ${cal.legenda} ${rotulos}`,
          `${idioma}: ${pt}`
        ).not.toContain(pt);
      }
    }
  });
});

describe('sumário com datas', () => {
  const LICAO_1 = {
    'pt-BR': 'Lição 1',
    'en-US': 'Lesson 1',
    'es-ES': 'Lección 1',
    'fr-FR': 'Leçon 1',
    'ja-JP': 'レッスン 1',
    'zh-CN': '第 1 课',
    'ru-RU': 'Урок 1',
    'it-IT': 'Lezione 1',
  };

  test.each(Object.keys(IDIOMAS_INTERFACE))('rótulo, data por extenso e marcas em %s', (idioma) => {
    const { sessoes } = montarConteudoCaderno(cadernoBase(), {
      hoje: HOJE,
      idiomaInterface: idioma,
    });
    expect(sessoes[0].rotulo).toBe(LICAO_1[idioma]);
    expect(sessoes[2].rotulo).toBe(traduzir('Lição 3', idioma));
    expect(sessoes[0].revisarEm).toContain(formatarDataExtenso('2026-12-02', idioma));
    expect(sessoes[0].revisarEm).not.toContain('{data}');
    expect(sessoes[0].marcas.map((m) => m.texto)).toEqual([
      traduzir('Atrasada', idioma),
      traduzir('Pendente', idioma),
    ]);
    expect(sessoes[1].marcas.map((m) => m.texto)).toEqual([
      traduzir('Para hoje', idioma),
      traduzir('Pendente', idioma),
    ]);
    expect(sessoes[2].marcas).toEqual([]);
    if (idioma !== 'pt-BR') {
      expect(sessoes[0].revisarEm).not.toContain('Revisar');
      expect(traduzir('Pendente', idioma)).not.toBe('Pendente');
      expect(traduzir('Hoje', idioma)).not.toBe('Hoje');
    }
  });

  test('a data de revisão leva o dia da semana', () => {
    const { sessoes } = montarConteudoCaderno(cadernoBase(), { hoje: HOJE });
    expect(sessoes.map((s) => s.revisarEm)).toEqual([
      'Revisar em quarta-feira, 2 de dezembro de 2026',
      'Revisar em quinta-feira, 3 de dezembro de 2026',
      'Revisar em sexta-feira, 4 de dezembro de 2026',
    ]);
  });
});

async function abrirPdf(caderno, opcoes = {}) {
  const { doc } = gerarDocumentoCaderno(caderno, {
    jsPDF,
    rasterizar: null,
    hoje: HOJE,
    ...opcoes,
  });
  const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

const itensDaPagina = async (pdf, numero) =>
  (await (await pdf.getPage(numero)).getTextContent()).items
    .map((item) => item.str.trim())
    .filter(Boolean);

/** Sequência de textos da grade: cabeçalho e, em cada semana, o mês, os números e os "x". */
const tokensDaGrade = (cal) => [
  ...cal.cabecalho,
  ...cal.semanas.flatMap((s) => [
    ...(s.mes ? [s.mes] : []),
    ...s.dias.flatMap((d) => (d.marca ? [d.numero, d.marca] : [d.numero])),
  ]),
];

function documentoEpub(caderno, arquivo, opcoes = {}) {
  const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, ...opcoes });
  return new JSDOM(arquivos[`OEBPS/${arquivo}`], { contentType: 'application/xhtml+xml' }).window
    .document;
}

describe('calendário e sumário no PDF e no EPUB', () => {
  const caderno = cadernoBase();
  const calendario = montarCalendario(caderno, { hoje: HOJE, idiomaInterface: 'pt-BR' });

  test('PDF: calendário em página própria, antes do sumário, com o "x" nos dias de estudo', async () => {
    const pdf = await abrirPdf(caderno);
    const itens = await itensDaPagina(pdf, 3);
    expect(itens[0]).toBe('CALENDÁRIO DE ESTUDO');
    expect(itens[1]).toBe(calendario.periodo);
    const fimDaGrade = itens.indexOf(calendario.legenda);
    expect(fimDaGrade).toBeGreaterThan(2);
    expect(itens.slice(2, fimDaGrade)).toEqual(tokensDaGrade(calendario));
    expect(itens.filter((t) => t === 'x')).toHaveLength(3);
    expect((await itensDaPagina(pdf, 4))[0]).toBe('Sumário');
  });

  test('EPUB: o mesmo calendário em tabela, com cabeçalhos, rótulos e hoje em destaque', () => {
    const documento = documentoEpub(caderno, 'painel.xhtml');
    const tabela = documento.querySelector('table.calendario');
    expect(tabela).not.toBeNull();
    // O mês é um texto só ("set. de 2026"); o dia separa o número do "x".
    const tokens = [...tabela.querySelectorAll('th, td')]
      .flatMap((celula) =>
        celula.classList.contains('dia')
          ? celula.textContent.split(/\s+/)
          : [celula.textContent.trim()]
      )
      .filter(Boolean);
    expect(tokens).toEqual(tokensDaGrade(calendario));
    expect(tabela.querySelectorAll('th[scope="col"]')).toHaveLength(7);
    const dias = tabela.querySelectorAll('td.dia');
    expect(dias).toHaveLength(84);
    expect([...dias].every((td) => td.getAttribute('title'))).toBe(true);
    const hoje = tabela.querySelector('td.hoje');
    expect(hoje.getAttribute('title')).toBe('Hoje, quinta-feira, 3 de dezembro de 2026: estudou');
    expect(hoje.querySelector('strong').textContent).toBe('3');
    expect(tabela.querySelectorAll('td.estudou')).toHaveLength(3);
    expect(tabela.querySelectorAll('td.futuro')).toHaveLength(2);
    const textos = [...documento.querySelectorAll('.painel-nota')].map((p) => p.textContent);
    expect(textos).toEqual(expect.arrayContaining([calendario.periodo, calendario.legenda]));
    // O calendário é a última seção, logo antes do sumário (nav).
    const titulos = [...documento.querySelectorAll('h2')].map((h) => h.textContent);
    expect(titulos.at(-1)).toBe('CALENDÁRIO DE ESTUDO');
  });

  test('PDF e EPUB em russo mostram o mesmo período', async () => {
    const opcoes = { idiomaInterface: 'ru-RU' };
    const cal = montarCalendario(caderno, { hoje: HOJE, ...opcoes });
    const documento = documentoEpub(caderno, 'painel.xhtml', opcoes);
    const notas = [...documento.querySelectorAll('.painel-nota')].map((p) => p.textContent);
    expect(notas).toContain(cal.periodo);
    expect(documento.querySelectorAll('td.dia')).toHaveLength(84);
    const pdf = await abrirPdf(caderno, opcoes);
    // Sem rasterizador, o cirílico vira "?", mas as datas, os números e os "x" continuam.
    const itens = await itensDaPagina(pdf, 3);
    expect(itens.filter((t) => t === 'x')).toHaveLength(3);
    expect(itens.join(' ')).toContain('2026');
  });

  test('PDF: sumário com "Lição {n} · Modo · nome", a data e as marcas, e os links', async () => {
    const pdf = await abrirPdf(caderno);
    const pagina = (await itensDaPagina(pdf, 4)).join(' ');
    const esperado = [
      'Lição 1 · Palavras · Viagem',
      'Revisar em quarta-feira, 2 de dezembro de 2026',
      'ATRASADA',
      'PENDENTE',
      'Lição 2 · Frases · No hotel',
      'Revisar em quinta-feira, 3 de dezembro de 2026',
      'PARA HOJE',
      'PENDENTE',
      'Lição 3 · Texto · Notícia',
      'Revisar em sexta-feira, 4 de dezembro de 2026',
    ];
    let posicao = -1;
    for (const trecho of esperado) {
      const achado = pagina.indexOf(trecho, posicao + 1);
      expect(achado, trecho).toBeGreaterThan(posicao);
      posicao = achado;
    }
    expect(pagina.split('PENDENTE')).toHaveLength(3);
    const links = (await (await pdf.getPage(4)).getAnnotations()).filter(
      (a) => a.subtype === 'Link' && a.dest
    );
    const destinos = [];
    for (const link of links) {
      const destino =
        typeof link.dest === 'string' ? await pdf.getDestination(link.dest) : link.dest;
      destinos.push((await pdf.getPageIndex(destino[0])) + 1);
    }
    expect(destinos).toEqual([5, 6, 7]);
  });

  test('PDF em japonês: marcas e calendário pelo rasterizador, etiqueta na largura do texto', () => {
    const PIXEL =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const textos = [];
    const rasterizar = (texto, { larguraMm }) => {
      textos.push(texto);
      return { imagem: PIXEL, larguraMm, larguraTextoMm: 8, alturaMm: 3 };
    };
    const etiquetas = [];
    function JsPDFComRegistro(...args) {
      const doc = new jsPDF(...args);
      const original = doc.roundedRect.bind(doc);
      doc.roundedRect = (x, y, largura, altura, ...resto) => {
        if (altura === 4.6) etiquetas.push(largura);
        return original(x, y, largura, altura, ...resto);
      };
      return doc;
    }
    gerarDocumentoCaderno(caderno, {
      jsPDF: JsPDFComRegistro,
      rasterizar,
      hoje: HOJE,
      idiomaInterface: 'ja-JP',
    });
    expect(textos).toEqual(
      expect.arrayContaining(['遅れ', '未復習', '学習カレンダー'.toUpperCase()])
    );
    // Quatro etiquetas (atrasada + pendente, para hoje + pendente), cada uma com 8 + 3 mm.
    expect(etiquetas).toEqual([11, 11, 11, 11]);
  });

  test('PDF: sem marcas de pendente quando a revisão de hoje foi concluída', async () => {
    const revisado = cadernoBase({ ultimaRevisao: '2026-12-03' });
    const pagina = (await itensDaPagina(await abrirPdf(revisado), 4)).join(' ');
    expect(pagina).toContain('ATRASADA');
    expect(pagina).toContain('PARA HOJE');
    expect(pagina).not.toContain('PENDENTE');
  });

  test('EPUB: sumário com as mesmas linhas e marcas dentro do link', () => {
    const documento = documentoEpub(caderno, 'nav.xhtml');
    const links = [...documento.querySelectorAll('nav#toc a')].slice(2);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'sessao-1.xhtml',
      'sessao-2.xhtml',
      'sessao-3.xhtml',
    ]);
    expect(links.map((a) => a.querySelector('.titulo-sessao').textContent)).toEqual([
      'Lição 1 · Palavras · Viagem',
      'Lição 2 · Frases · No hotel',
      'Lição 3 · Texto · Notícia',
    ]);
    expect(links[0].querySelector('.detalhe').textContent).toBe(
      'Revisar em quarta-feira, 2 de dezembro de 2026'
    );
    const marcas = (a) =>
      [...a.querySelectorAll('.marca')].map((m) => [m.className, m.textContent]);
    expect(marcas(links[0])).toEqual([
      ['marca marca-atrasada', 'Atrasada'],
      ['marca marca-pendente', 'Pendente'],
    ]);
    expect(marcas(links[1])).toEqual([
      ['marca marca-hoje', 'Para hoje'],
      ['marca marca-pendente', 'Pendente'],
    ]);
    expect(marcas(links[2])).toEqual([]);
    // Cada item do sumário só tem o link (estrutura exigida pelo EPUB).
    for (const li of documento.querySelectorAll('nav#toc li')) {
      expect([...li.children].map((filho) => filho.localName)).toEqual(['a']);
    }
  });

  test.each(Object.keys(IDIOMAS_INTERFACE))('EPUB: sumário com "Lição {n}" em %s', (idioma) => {
    const documento = documentoEpub(caderno, 'nav.xhtml', { idiomaInterface: idioma });
    const primeiro = documento.querySelectorAll('nav#toc a')[2];
    expect(primeiro.querySelector('.titulo-sessao').textContent).toMatch(
      new RegExp(`^${traduzir('Lição 1', idioma)} · `)
    );
    expect(primeiro.querySelector('.detalhe').textContent).toContain(
      formatarDataExtenso('2026-12-02', idioma)
    );
  });

  test('todos os documentos XHTML do EPUB continuam bem formados', () => {
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE });
    for (const [nome, conteudo] of Object.entries(arquivos)) {
      if (!nome.endsWith('.xhtml')) continue;
      const documento = new JSDOM(conteudo, { contentType: 'application/xhtml+xml' }).window
        .document;
      expect(documento.querySelector('parsererror'), nome).toBeNull();
    }
  });
});

describe('calendário no app: estilos do tema', () => {
  const css = readFileSync(new URL('../css/screens.css', import.meta.url), 'utf8');
  const regras = css.slice(css.indexOf('.calendario-estudo {'), css.indexOf('.material__acoes'));

  test('usa só os tokens de css/base.css, para o tema escuro funcionar', () => {
    expect(regras).toContain('var(--primaria)');
    expect(regras).toContain('var(--superficie)');
    expect(regras).toContain('var(--texto');
    expect(regras).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  });
});
