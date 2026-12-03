// @vitest-environment node
/**
 * Rótulos do PDF nos oito idiomas da interface: captura tudo o que é escrito ou
 * rasterizado no documento e acusa rótulos que continuem em português. O material
 * do usuário usa o marcador "zzq".
 */
import { describe, expect, test } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { gerarDocumentoPdf } from '../js/pdf/exporter.js';
import { criarPacote, criarRevisao } from '../js/pdf/format.js';
import { interpretarPdf } from '../js/pdf/importer.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// Rótulos que se escrevem do mesmo jeito em português e no idioma indicado.
const IGUAIS_AO_PORTUGUES = {
  'en-US': ['Original'],
  'es-ES': [
    'Contexto',
    'Significado',
    'Nota',
    'Original',
    'Frases',
    'Texto',
    '# frases',
    'Página # de #',
  ],
  'fr-FR': ['Original'],
  'it-IT': ['Nota', 'Fonte', 'Forte'],
};

const progresso = [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-04', nivel: 'fraca' }, null];

function conteudos(idiomaInterface) {
  const comum = {
    titulo: 'zzqtitle',
    idioma: 'en-US',
    idiomaInterface,
    revisao: criarRevisao({ intervaloDias: 3 }),
    fonte: { nome: 'zzqsource', titulo: 'zzqorigin', url: 'https://zzq.example/a', licenca: 'zzq' },
  };
  const lista = {
    ...comum,
    itens: ['zzqalpha', 'zzqbeta'],
    contextos: ['zzqcontext', ''],
    significados: ['zzqmeaning', ''],
    notas: ['zzqnote', ''],
    progresso,
    incluirFavoritos: true,
  };
  const texto = { ...comum, tipo: TIPOS.TEXTO, texto: 'Zzqalpha zzqbeta. Zzqgamma zzqdelta.' };
  return {
    palavras: { ...lista, tipo: TIPOS.PALAVRAS },
    frases: { ...lista, tipo: TIPOS.FRASES },
    texto: { ...texto, marcacoesTexto: [0] },
    alinhado: { ...texto, traducaoAlinhada: ['zzqone', 'zzqtwo'] },
  };
}

const TRADUCOES = {
  palavras: ['zzqum', 'zzqdois'],
  frases: ['zzqum', 'zzqdois'],
  texto: 'zzqum zzqdois.',
};

function gerar(pacote) {
  const trechos = [];
  function Documento(opcoes) {
    const doc = new jsPDF(opcoes);
    const escrever = doc.text.bind(doc);
    doc.text = (texto, ...resto) => {
      trechos.push(...[texto].flat());
      return escrever(texto, ...resto);
    };
    return doc;
  }
  const doc = gerarDocumentoPdf(pacote, {
    jsPDF: Documento,
    rasterizar: (texto, { larguraMm }) => {
      trechos.push(texto);
      return { imagem: PIXEL, larguraMm, alturaMm: 5 };
    },
    hoje: new Date(2026, 11, 3),
  });
  return { doc, trechos: trechos.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean) };
}

/** Palavras que sobram depois de tirar o material do usuário e nomes próprios. */
function rotulos(trechos) {
  return trechos
    .map((t) =>
      t
        .replace(/\S*zzq[^\s”"]*/giu, '')
        .replace(/Aprendendo Palavras|\b(?:PDF|MP3)\b/g, '')
        .trim()
    )
    .filter((t) => /\p{L}{2}/u.test(t));
}

/** Compara rótulos sem se prender a números, dois-pontos ou caixa. */
const forma = (t) => t.replace(/\d+/g, '#').replace(/:$/, '').toLocaleLowerCase('pt-BR');

const outros = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');
const casos = Object.keys(conteudos('pt-BR')).flatMap((nome) =>
  [true, false].map((comTraducao) => [nome, comTraducao])
);

function pacoteDe(idiomaInterface, nome, comTraducao) {
  const dados = conteudos(idiomaInterface)[nome];
  return criarPacote({ ...dados, traducao: comTraducao ? TRADUCOES[nome] : undefined });
}

describe.each(casos)('rótulos do PDF: %s (com tradução: %s)', (nome, comTraducao) => {
  const portugues = new Set(rotulos(gerar(pacoteDe('pt-BR', nome, comTraducao)).trechos));

  test.each(outros)('%s não mantém rótulos em português', (idioma) => {
    const permitidos = IGUAIS_AO_PORTUGUES[idioma] || [];
    const repetidos = rotulos(gerar(pacoteDe(idioma, nome, comTraducao)).trechos).filter(
      (t) => portugues.has(t) && !permitidos.some((p) => forma(p) === forma(t))
    );
    expect(repetidos).toEqual([]);
  });

  test.each(['ru-RU', 'ja-JP', 'zh-CN'])('%s não deixa palavras em alfabeto latino', (idioma) => {
    const latinos = rotulos(gerar(pacoteDe(idioma, nome, comTraducao)).trechos).filter((t) =>
      /\p{Script=Latin}{3,}/u.test(t)
    );
    expect(latinos).toEqual([]);
  });
});

describe('PDF reaberto em cada idioma da interface', () => {
  test.each(Object.keys(IDIOMAS_INTERFACE))(
    '%s preserva o conteúdo e o idioma dos rótulos',
    async (idioma) => {
      const pacote = pacoteDe(idioma, 'palavras', true);
      const bytes = Uint8Array.from(new Uint8Array(gerar(pacote).doc.output('arraybuffer')));
      const material = await interpretarPdf(bytes, 'zzq.pdf', pdfjsLib);

      expect(material.itens).toEqual(pacote.itens);
      expect(material.traducao).toEqual(pacote.traducao);
      expect(material.idiomaInterface).toBe(idioma);
    }
  );
});
