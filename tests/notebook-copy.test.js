// @vitest-environment node
/**
 * Cópia do Caderno no PDF e no EPUB (P10): Caderno leve (só a identificação) e completo
 * (cópia compactada com soma SHA-256), reabertura, recusas e identificação visível.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test } from 'vitest';
import { APP, IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { traduzir } from '../js/services/i18n.js';
import {
  ARQUIVO_COPIA_CADERNO,
  PROPRIEDADE_CADERNO,
  gerarArquivoEpubCaderno,
  gerarEpubCaderno,
  montarArquivosEpubCaderno,
} from '../js/epub/notebook.js';
import { interpretarEpub } from '../js/epub/importer.js';
import { gerarDocumentoCaderno, gerarPdfCaderno } from '../js/pdf/notebook.js';
import { ARQUIVOS_CADERNO, entradaCadernoSemMarcador, interpretarPdf } from '../js/pdf/importer.js';
import {
  ErroCaderno,
  MENSAGENS_CADERNO,
  TAMANHO_MAXIMO_CADERNO,
  consumirAvisoCopiaQuebrada,
  criarNovoCaderno,
  incrementarSessao,
  registrarCopiaQuebrada,
  validarCaderno,
} from '../js/study/notebook.js';
import {
  IDENTIFICACAO_VISIVEL,
  MARCADOR_CADERNO,
  MODOS_CADERNO,
  abrirCopiaCaderno,
  copiaLeve,
  decodificarCaderno,
  lerIdentificacaoVisivel,
  lerMarcadorCaderno,
  prepararCopiaCaderno,
  somaSha256,
  textoIdentificacao,
} from '../js/study/notebook-copy.js';
import { TEXTOS_ARQUIVOS_CADERNO, montarPainel } from '../js/study/notebook-content.js';
import { copiaCompletaEpub, copiaCompletaPdf } from './helpers/notebook-copy.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);
// O importador de EPUB lê o OPF com o DOMParser, que o ambiente node não tem.
globalThis.DOMParser ??= new JSDOM().window.DOMParser;

const HOJE = new Date(2026, 11, 5, 10, 30);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const comFflate = { carregarZip: async () => fflate };

const palavras = {
  conteudo: {
    tipo: TIPOS.PALAVRAS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    significados: ['bilhete', 'estação'],
  },
};
const texto = (n) => ({
  conteudo: {
    tipo: TIPOS.TEXTO,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: n }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
  },
});

function cadernoCom(...sessoes) {
  let caderno = criarNovoCaderno({ titulo: 'Inglês', idioma: 'en-US' }, sessoes[0], {
    hoje: new Date(2026, 11, 3),
  });
  for (const sessao of sessoes.slice(1)) {
    caderno = incrementarSessao(caderno, sessao, { hoje: new Date(2026, 11, 4) });
  }
  return caderno;
}

const caderno = cadernoCom(palavras, texto(40));
const identificacao = { id: caderno.id, versaoConteudo: 2, data: '2026-12-05' };

function pdfBytes(c, opcoes = {}) {
  const { doc } = gerarDocumentoCaderno(c, { jsPDF, rasterizar: null, hoje: HOJE, ...opcoes });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

async function abrirPdf(bytes) {
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

async function keywordsDo(bytes) {
  return (await (await abrirPdf(bytes)).getMetadata()).info.Keywords;
}

async function textoDaPagina(bytes, numero) {
  const pagina = await (await abrirPdf(bytes)).getPage(numero);
  return (await pagina.getTextContent()).items.map((item) => item.str).join(' ');
}

const zipar = (arquivos) =>
  fflate.zipSync(
    Object.fromEntries(
      Object.entries(arquivos).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
    )
  );

describe('Caderno leve', () => {
  test('o marcador leva só a identificação, sem a cópia', () => {
    const copia = copiaLeve(caderno, { hoje: HOJE });
    expect(copia).toEqual({
      modo: MODOS_CADERNO.LEVE,
      identificacao,
      marcador: `${APP.id}:caderno:v1:leve:${caderno.id}:2:2026-12-05`,
      json: null,
    });
  });

  test('PDF leve: só a identificação nas propriedades e reabre pedindo o JSON', async () => {
    const bytes = pdfBytes(caderno);
    expect(await keywordsDo(bytes)).toBe(copiaLeve(caderno, { hoje: HOJE }).marcador);
    expect(await interpretarPdf(bytes, 'leve.pdf', pdfjsLib)).toEqual({
      formato: 'caderno',
      id: caderno.id,
      caderno: null,
      nomeArquivo: 'leve.pdf',
      arquivo: ARQUIVOS_CADERNO.LEVE,
      identificacao,
    });
  });

  test('EPUB leve: sem caderno.json e reabre pedindo o JSON', async () => {
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE });
    expect(arquivos[ARQUIVO_COPIA_CADERNO]).toBeUndefined();
    expect(arquivos['OEBPS/content.opf']).not.toContain('caderno.json');
    const aberto = await interpretarEpub(zipar(arquivos), 'leve.epub', {
      unzipSync: fflate.unzipSync,
    });
    expect(aberto).toMatchObject({ caderno: null, arquivo: 'leve', identificacao });
  });

  test('o arquivo leve é bem menor que o completo', async () => {
    const leve = await gerarPdfCaderno(caderno, { hoje: HOJE, rasterizar: null, ...pdfLibs() });
    const completo = await gerarPdfCaderno(caderno, {
      modo: MODOS_CADERNO.COMPLETO,
      hoje: HOJE,
      rasterizar: null,
      ...pdfLibs(),
    });
    expect(leve.bytes.length).toBeLessThan(completo.bytes.length);
  });
});

function pdfLibs() {
  return { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };
}

describe('Caderno completo', () => {
  test('PDF: cópia compactada e soma SHA-256 do JSON no marcador', async () => {
    const copia = await copiaCompletaPdf(caderno, HOJE);
    const marcador = lerMarcadorCaderno(copia.marcador);
    const json = JSON.stringify(validarCaderno(caderno));
    const bytes = new TextEncoder().encode(json);
    expect(marcador.modo).toBe(MODOS_CADERNO.COMPLETO);
    expect(marcador.identificacao).toEqual(identificacao);
    expect(marcador.soma).toBe(await somaSha256(bytes));
    const descompactado = fflate.inflateSync(
      Uint8Array.from(atob(marcador.dados), (c) => c.charCodeAt(0))
    );
    expect(new TextDecoder().decode(descompactado)).toBe(json);
    // Compactada, a cópia ocupa menos que o JSON em base64 sem compressão (formato anterior).
    expect(marcador.dados.length).toBeLessThan(btoa(String.fromCharCode(...bytes)).length / 2);
  });

  test('PDF: ida e volta idêntica, com gerarPdfCaderno', async () => {
    const { bytes } = await gerarPdfCaderno(caderno, {
      modo: MODOS_CADERNO.COMPLETO,
      hoje: HOJE,
      rasterizar: null,
      ...pdfLibs(),
    });
    const aberto = await interpretarPdf(bytes, 'c.pdf', pdfjsLib, comFflate);
    expect(aberto).toMatchObject({ caderno, arquivo: 'completo', identificacao });
  });

  test('EPUB: cópia em OEBPS/caderno.json, declarada no manifesto, com a soma no OPF', async () => {
    const copia = await copiaCompletaEpub(caderno, HOJE);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, copia });
    const json = arquivos[ARQUIVO_COPIA_CADERNO];
    expect(JSON.parse(json)).toEqual(caderno);
    const opf = arquivos['OEBPS/content.opf'];
    expect(opf).toContain(
      '<item id="caderno-dados" href="caderno.json" media-type="application/json"/>'
    );
    const soma = await somaSha256(new TextEncoder().encode(json));
    expect(opf).toContain(
      `<meta property="${PROPRIEDADE_CADERNO}">${MARCADOR_CADERNO}completo:${caderno.id}:2:2026-12-05:${soma}</meta>`
    );
    // O caderno.json não entra na ordem de leitura.
    expect(opf).not.toContain('idref="caderno-dados"');
  });

  test('EPUB: ida e volta idêntica, com gerarArquivoEpubCaderno', async () => {
    const { bytes } = await gerarArquivoEpubCaderno(caderno, {
      modo: MODOS_CADERNO.COMPLETO,
      hoje: HOJE,
      carregarZip: async () => fflate,
    });
    const aberto = await interpretarEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(aberto).toMatchObject({ caderno, arquivo: 'completo', identificacao });
  });

  test('Caderno com capa e escrita não latina volta idêntico nos dois formatos', async () => {
    const japones = criarNovoCaderno(
      { titulo: '日本語のノート', idioma: 'ja-JP', imagemCapa: PIXEL, criador: 'Ana' },
      {
        conteudo: { tipo: TIPOS.FRASES, idioma: 'ja-JP', itens: ['こんにちは。', 'Привет & <ok>'] },
      }
    );
    const pdf = await gerarPdfCaderno(japones, {
      modo: MODOS_CADERNO.COMPLETO,
      rasterizar: null,
      ...pdfLibs(),
    });
    expect((await interpretarPdf(pdf.bytes, 'j.pdf', pdfjsLib, comFflate)).caderno).toEqual(
      japones
    );
    const epub = await gerarArquivoEpubCaderno(japones, {
      modo: MODOS_CADERNO.COMPLETO,
      carregarZip: async () => fflate,
    });
    const doEpub = await interpretarEpub(epub.bytes, 'j.epub', { unzipSync: fflate.unzipSync });
    expect(doEpub.caderno).toEqual(japones);
  });
});

const quebrada = (nomeArquivo, motivo, ident = identificacao) => ({
  formato: 'caderno',
  id: caderno.id,
  caderno: null,
  nomeArquivo,
  arquivo: ARQUIVOS_CADERNO.QUEBRADO,
  identificacao: ident,
  motivo,
});

describe('cópia quebrada na reabertura (Prompt 11)', () => {
  test('PDF com a cópia alterada (soma diferente) vira a cópia quebrada', async () => {
    const copia = await copiaCompletaPdf(caderno, HOJE);
    const outra = await copiaCompletaPdf(cadernoCom(palavras), HOJE);
    // Soma do Caderno original com a cópia de outro Caderno.
    const marcador = `${copia.marcador.split(':').slice(0, 8).join(':')}:${outra.marcador.split(':').pop()}`;
    const bytes = pdfBytes(caderno, { copia: { ...copia, marcador } });
    expect(await interpretarPdf(bytes, 'x.pdf', pdfjsLib, comFflate)).toEqual(
      quebrada('x.pdf', 'copiaAlterada')
    );
  });

  test('EPUB com caderno.json editado vira a cópia quebrada', async () => {
    const copia = await copiaCompletaEpub(caderno, HOJE);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, copia });
    arquivos[ARQUIVO_COPIA_CADERNO] = arquivos[ARQUIVO_COPIA_CADERNO].replace('Inglês', 'Ingles');
    expect(
      await interpretarEpub(zipar(arquivos), 'x.epub', { unzipSync: fflate.unzipSync })
    ).toEqual(quebrada('x.epub', 'copiaAlterada'));
  });

  test('cópia ausente: EPUB completo sem caderno.json e PDF completo sem os dados', async () => {
    const copia = await copiaCompletaEpub(caderno, HOJE);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, copia });
    delete arquivos[ARQUIVO_COPIA_CADERNO];
    expect(
      await interpretarEpub(zipar(arquivos), 'x.epub', { unzipSync: fflate.unzipSync })
    ).toEqual(quebrada('x.epub', 'copiaAusente'));

    // No PDF, o marcador do EPUB (soma sem os dados) também é uma cópia ausente.
    const bytes = pdfBytes(caderno, { copia: { ...copia, json: null } });
    expect(await interpretarPdf(bytes, 'x.pdf', pdfjsLib, comFflate)).toEqual(
      quebrada('x.pdf', 'copiaAusente')
    );
    // Marcador completo sem a soma: lido, e a abertura diz que a cópia está ausente.
    const semSoma = lerMarcadorCaderno(`${MARCADOR_CADERNO}completo:${caderno.id}:2:2026-12-05`);
    expect(semSoma).toMatchObject({ modo: 'completo', soma: null, identificacao });
    await expect(abrirCopiaCaderno(semSoma)).rejects.toMatchObject({ motivo: 'copiaAusente' });
  });

  test('cópia do EPUB acima do tamanho máximo é recusada antes da soma', async () => {
    const marcador = { modo: MODOS_CADERNO.COMPLETO, identificacao, soma: 'x', dados: null };
    const json = new Uint8Array(TAMANHO_MAXIMO_CADERNO + 1);
    await expect(abrirCopiaCaderno(marcador, { json })).rejects.toThrow(MENSAGENS_CADERNO.grande);
  });

  test('cópia ausente: PDF completo sem marcador, com a identificação visível (impresso de novo)', async () => {
    const copia = await copiaCompletaPdf(caderno, HOJE);
    const { doc } = gerarDocumentoCaderno(caderno, { jsPDF, rasterizar: null, hoje: HOJE, copia });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await interpretarPdf(bytes, 'impresso.pdf', pdfjsLib)).toEqual(
      quebrada('impresso.pdf', 'copiaAusente')
    );
  });

  test('Caderno leve impresso de novo continua leve (não havia cópia a perder)', async () => {
    const { doc } = gerarDocumentoCaderno(caderno, { jsPDF, rasterizar: null, hoje: HOJE });
    doc.setProperties({ keywords: 'impresso como PDF' });
    const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
    expect(await interpretarPdf(bytes, 'impresso.pdf', pdfjsLib)).toMatchObject({
      caderno: null,
      arquivo: ARQUIVOS_CADERNO.LEVE,
      identificacao,
    });
  });

  test('cópia ausente: EPUB completo convertido, sem o marcador no OPF', async () => {
    const copia = await copiaCompletaEpub(caderno, HOJE);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, copia });
    arquivos['OEBPS/content.opf'] = arquivos['OEBPS/content.opf'].replace(
      /<meta property="ap:caderno">[^<]*<\/meta>\n/,
      ''
    );
    delete arquivos[ARQUIVO_COPIA_CADERNO];
    expect(
      await interpretarEpub(zipar(arquivos), 'convertido.epub', { unzipSync: fflate.unzipSync })
    ).toEqual(quebrada('convertido.epub', 'copiaAusente'));
  });

  test('identificação lida depois de conversão: espaços a mais e palavra partida na linha', () => {
    // Como o Calibre escreve a linha ao passar o EPUB para PDF.
    const convertido = `aprendendo-palavras  ·  ${caderno.id}  ·  v2  ·  2026-12-05  ·  compl\neto\nCALENDÁRIO`;
    expect(lerIdentificacaoVisivel(convertido)).toEqual({ identificacao, modo: 'completo' });
    const leve = `Nota.\naprendendo-palavras · ${caderno.id.slice(0, 10)}\n${caderno.id.slice(10)} · v2 · 2026-12-05 · le\nve`;
    expect(lerIdentificacaoVisivel(leve)).toEqual({ identificacao, modo: 'leve' });
  });

  test('o EPUB não parte a identificação em qualquer letra (sem break-all)', () => {
    const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE });
    expect(arquivos['OEBPS/estilo.css']).not.toContain('break-all');
  });

  test('identificação visível sem o modo (arquivo anterior ao Prompt 11) conta como completo', () => {
    const linhaAntiga = `${APP.id} · ${caderno.id} · v2 · 2026-12-05`;
    expect(entradaCadernoSemMarcador(linhaAntiga, 'a.pdf')).toEqual(
      quebrada('a.pdf', 'copiaAusente')
    );
    expect(entradaCadernoSemMarcador('sem identificação', 'a.pdf')).toBeNull();
  });
});

describe('recusas na reabertura', () => {
  test('cópia compactada corrompida também é recusada como alterada', async () => {
    const copia = lerMarcadorCaderno((await copiaCompletaPdf(caderno, HOJE)).marcador);
    await expect(
      abrirCopiaCaderno({ ...copia, dados: 'AAAA' }, { inflateSync: fflate.inflateSync })
    ).rejects.toThrow(MENSAGENS_CADERNO.copiaAlterada);
  });

  test('soma certa mas identificação de outro Caderno é recusada', async () => {
    const copia = lerMarcadorCaderno((await copiaCompletaPdf(caderno, HOJE)).marcador);
    await expect(
      abrirCopiaCaderno(
        { ...copia, identificacao: { ...copia.identificacao, versaoConteudo: 9 } },
        { inflateSync: fflate.inflateSync }
      )
    ).rejects.toThrow(MENSAGENS_CADERNO.copiaAlterada);
  });

  test('marcadores inválidos, de outra versão ou acima de 20 MB são recusados', async () => {
    expect(lerMarcadorCaderno('')).toBeNull();
    expect(lerMarcadorCaderno('aprendendo-palavras:v3:abc')).toBeNull();
    expect(await decodificarCaderno('texto sem marcador')).toBeNull();
    expect(() => lerMarcadorCaderno(`${APP.id}:caderno:v2:leve:a:1:2026-12-05`)).toThrow(
      MENSAGENS_CADERNO.versao
    );
    expect(() => lerMarcadorCaderno(`${MARCADOR_CADERNO}e30=`)).toThrow(
      MENSAGENS_CADERNO.corrompido
    );
    expect(() =>
      lerMarcadorCaderno(`${MARCADOR_CADERNO}leve:a:1:2026-12-05:${'0'.repeat(64)}`)
    ).toThrow(MENSAGENS_CADERNO.corrompido);
    // Uma cópia forjada que descompacta para mais de 20 MB não esgota a memória.
    const enorme = fflate.deflateSync(new Uint8Array(21 * 1024 * 1024));
    let binario = '';
    for (let i = 0; i < enorme.length; i += 0x8000) {
      binario += String.fromCharCode(...enorme.subarray(i, i + 0x8000));
    }
    await expect(
      abrirCopiaCaderno(
        { modo: 'completo', identificacao, soma: '0'.repeat(64), dados: btoa(binario) },
        { inflateSync: fflate.inflateSync }
      )
    ).rejects.toThrow(MENSAGENS_CADERNO.grande);
  });

  test('preparar a cópia exige modo, formato e compactação conhecidos', async () => {
    await expect(prepararCopiaCaderno(caderno, { modo: 'outro' })).rejects.toThrow('Modo');
    await expect(
      prepararCopiaCaderno(caderno, { modo: MODOS_CADERNO.COMPLETO, formato: 'docx' })
    ).rejects.toThrow('Formato');
    await expect(
      prepararCopiaCaderno(caderno, { modo: MODOS_CADERNO.COMPLETO, formato: 'pdf' })
    ).rejects.toThrow('fflate');
    const copia = lerMarcadorCaderno((await copiaCompletaPdf(caderno, HOJE)).marcador);
    await expect(abrirCopiaCaderno(copia)).rejects.toThrow('fflate');
    expect(() =>
      gerarDocumentoCaderno(caderno, { jsPDF, copia: { marcador: 'x', json: '{}' } })
    ).toThrow('marcador');
  });

  test('o id do Caderno só aceita caracteres latinos simples', () => {
    expect(() => validarCaderno({ ...caderno, id: 'id com espaço' })).toThrow(ErroCaderno);
    expect(() => validarCaderno({ ...caderno, id: 'ノート' })).toThrow(
      MENSAGENS_CADERNO.corrompido
    );
    expect(() => validarCaderno({ ...caderno, id: 'a'.repeat(101) })).toThrow(ErroCaderno);
    expect(validarCaderno({ ...caderno, id: 'id-1.a_B' }).id).toBe('id-1.a_B');
  });
});

describe('identificação visível e textos dos arquivos', () => {
  const linha = textoIdentificacao(identificacao);

  test('formato da identificação, sem rótulo traduzido e com o modo', () => {
    expect(linha).toBe(`aprendendo-palavras · ${caderno.id} · v2 · 2026-12-05 · leve`);
    expect(lerIdentificacaoVisivel(`antes ${linha} depois`)).toEqual({
      identificacao,
      modo: MODOS_CADERNO.LEVE,
    });
    expect(lerIdentificacaoVisivel(textoIdentificacao(identificacao, 'completo')).modo).toBe(
      MODOS_CADERNO.COMPLETO
    );
    expect(lerIdentificacaoVisivel('nada aqui')).toBeNull();
    expect(IDENTIFICACAO_VISIVEL.test(linha)).toBe(true);
  });

  test('painel: avisos do Caderno completo e do leve, com a identificação no fim', async () => {
    const completo = montarPainel(validarCaderno(caderno), {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
      copia: await copiaCompletaPdf(caderno, HOJE),
    }).secoes.find((s) => s.id === 'arquivos');
    expect(completo.avisos).toEqual([TEXTOS_ARQUIVOS_CADERNO.separados]);
    expect(completo.notas).toEqual([
      TEXTOS_ARQUIVOS_CADERNO.principalCompleto,
      TEXTOS_ARQUIVOS_CADERNO.naoConverter,
    ]);
    expect(completo.identificacao).toBe(textoIdentificacao(identificacao, 'completo'));
    const leve = montarPainel(validarCaderno(caderno), {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    }).secoes.find((s) => s.id === 'arquivos');
    expect(leve.avisos).toEqual([]);
    expect(leve.notas).toEqual([
      TEXTOS_ARQUIVOS_CADERNO.principalLeve,
      TEXTOS_ARQUIVOS_CADERNO.reabrirLeve,
    ]);
    expect(leve.identificacao).toBe(linha);
  });

  // O PDF desenha como imagem o texto fora do Latin-1: a identificação precisa continuar texto.
  test.each(['ja-JP', 'zh-CN', 'ru-RU', 'pt-BR'])(
    '%s: a identificação é texto no PDF e no EPUB',
    async (idiomaInterface) => {
      const rasterizados = [];
      const rasterizar = (t) => {
        rasterizados.push(t);
        return { imagem: PIXEL, larguraMm: 20, alturaMm: 5 };
      };
      const bytes = pdfBytes(caderno, { rasterizar, idiomaInterface });
      expect(rasterizados.some((t) => t.includes(caderno.id))).toBe(false);
      expect(await textoDaPagina(bytes, 2)).toContain(linha);

      const { arquivos } = montarArquivosEpubCaderno(caderno, { hoje: HOJE, idiomaInterface });
      expect(arquivos['OEBPS/painel.xhtml']).toContain(`<p class="painel-id">${linha}</p>`);
    }
  );

  test('PDF depois de uma cópia quebrada: o aviso reforçado é texto no painel', async () => {
    const quebrado = consumirAvisoCopiaQuebrada(registrarCopiaQuebrada(caderno, { hoje: HOJE }));
    const pagina = (await textoDaPagina(pdfBytes(quebrado), 2)).replace(/\s+/g, ' ');
    expect(pagina).toContain(MENSAGENS_CADERNO.avisoCopiaQuebrada);
    const semAviso = (await textoDaPagina(pdfBytes(caderno), 2)).replace(/\s+/g, ' ');
    expect(semAviso).not.toContain(MENSAGENS_CADERNO.avisoCopiaQuebrada);
  });

  test('os textos dos arquivos estão nos oito idiomas', () => {
    const textos = [
      ...Object.values(TEXTOS_ARQUIVOS_CADERNO),
      MENSAGENS_CADERNO.copiaAlterada,
      MENSAGENS_CADERNO.copiaAusente,
      MENSAGENS_CADERNO.dependeDoJson,
      'Aguardando o JSON',
    ];
    for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
      for (const t of textos) expect(traduzir(t, idioma), `${idioma}: ${t}`).not.toBe(t);
    }
  });
});

describe('EPUB do Caderno completo com gerarEpubCaderno', () => {
  test('aceita a cópia preparada e mantém o mimetype primeiro', async () => {
    const copia = await copiaCompletaEpub(caderno, HOJE);
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync, hoje: HOJE, copia });
    const nomes = Object.keys(fflate.unzipSync(bytes));
    expect(nomes[0]).toBe('mimetype');
    expect(nomes).toContain(ARQUIVO_COPIA_CADERNO);
  });
});
