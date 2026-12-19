// @vitest-environment node
/**
 * Rótulos do PDF nos oito idiomas da interface: captura tudo o que é escrito ou
 * rasterizado no documento e acusa rótulos que continuem em português. O material
 * do usuário usa o marcador "zzq".
 */
import { describe, expect, test } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { createPackage, createReview } from '../js/contracts/package.js';
import { parsePdf } from '../js/pdf/importer.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// Rótulos que se escrevem do mesmo jeito em português e no idioma indicado.
const SAME_AS_PORTUGUESE = {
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

const progress = [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-04', nivel: 'fraca' }, null];

function contents(uiLanguage) {
  const common = {
    titulo: 'zzqtitle',
    idioma: 'en-US',
    idiomaInterface: uiLanguage,
    revisao: createReview({ intervaloDias: 3 }),
    fonte: { nome: 'zzqsource', titulo: 'zzqorigin', url: 'https://zzq.example/a', licenca: 'zzq' },
  };
  const list = {
    ...common,
    itens: ['zzqalpha', 'zzqbeta'],
    contextos: ['zzqcontext', ''],
    significados: ['zzqmeaning', ''],
    notas: ['zzqnote', ''],
    progresso: progress,
    incluirFavoritos: true,
  };
  const text = { ...common, tipo: TYPES.TEXT, texto: 'Zzqalpha zzqbeta. Zzqgamma zzqdelta.' };
  return {
    palavras: { ...list, tipo: TYPES.WORDS },
    frases: { ...list, tipo: TYPES.SENTENCES },
    texto: { ...text, marcacoesTexto: [0] },
    aligned: { ...text, traducaoAlinhada: ['zzqone', 'zzqtwo'] },
  };
}

const TRANSLATIONS = {
  palavras: ['zzqum', 'zzqdois'],
  frases: ['zzqum', 'zzqdois'],
  texto: 'zzqum zzqdois.',
};

function generate(pkg) {
  const passages = [];
  function DocumentClass(options) {
    const doc = new jsPDF(options);
    const write = doc.text.bind(doc);
    doc.text = (text, ...rest) => {
      passages.push(...[text].flat());
      return write(text, ...rest);
    };
    return doc;
  }
  const doc = generatePdfDocument(pkg, {
    jsPDF: DocumentClass,
    rasterize: (text, { widthMm }) => {
      passages.push(text);
      return { imagem: PIXEL, widthMm, heightMm: 5 };
    },
    hoje: new Date(2026, 11, 3),
  });
  return { doc, passages: passages.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean) };
}

/** Palavras que sobram depois de tirar o material do usuário e nomes próprios. */
function labels(passages) {
  return passages
    .map((t) =>
      t
        .replace(/\S*zzq[^\s”"]*/giu, '')
        .replace(/Aprendendo Palavras|\b(?:PDF|MP3)\b/g, '')
        .trim()
    )
    .filter((t) => /\p{L}{2}/u.test(t));
}

/** Compara rótulos sem se prender a números, dois-pontos ou caixa. */
const form = (t) => t.replace(/\d+/g, '#').replace(/:$/, '').toLocaleLowerCase('pt-BR');

const others = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');
const cases = Object.keys(contents('pt-BR')).flatMap((name) =>
  [true, false].map((withTranslation) => [name, withTranslation])
);

function packageOf(uiLanguage, name, withTranslation) {
  const data = contents(uiLanguage)[name];
  return createPackage({ ...data, traducao: withTranslation ? TRANSLATIONS[name] : undefined });
}

describe.each(cases)('rótulos do PDF: %s (com tradução: %s)', (name, withTranslation) => {
  const portuguese = new Set(labels(generate(packageOf('pt-BR', name, withTranslation)).passages));

  test.each(others)('%s não mantém rótulos em português', (language) => {
    const allowed = SAME_AS_PORTUGUESE[language] || [];
    const repeated = labels(generate(packageOf(language, name, withTranslation)).passages).filter(
      (t) => portuguese.has(t) && !allowed.some((p) => form(p) === form(t))
    );
    expect(repeated).toEqual([]);
  });

  test.each(['ru-RU', 'ja-JP', 'zh-CN'])('%s não deixa palavras em alfabeto latino', (language) => {
    const latin = labels(generate(packageOf(language, name, withTranslation)).passages).filter(
      (t) => /\p{Script=Latin}{3,}/u.test(t)
    );
    expect(latin).toEqual([]);
  });
});

describe('PDF reaberto em cada idioma da interface', () => {
  test.each(Object.keys(UI_LANGUAGES))(
    '%s preserva o conteúdo e o idioma dos rótulos',
    async (language) => {
      const pkg = packageOf(language, 'palavras', true);
      const bytes = Uint8Array.from(new Uint8Array(generate(pkg).doc.output('arraybuffer')));
      const material = await parsePdf(bytes, 'zzq.pdf', pdfjsLib);

      expect(material.itens).toEqual(pkg.itens);
      expect(material.traducao).toEqual(pkg.traducao);
      expect(material.idiomaInterface).toBe(language);
    }
  );
});
