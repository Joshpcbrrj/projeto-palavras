const utf16Le = (text) => {
  const output = new Uint8Array(2 + text.length * 2);
  output[0] = 0xff;
  output[1] = 0xfe;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    output[2 + i * 2] = unit & 0xff;
    output[3 + i * 2] = unit >> 8;
  }
  return output;
};

const concatenate = (...parts) => {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let position = 0;
  for (const part of parts) {
    result.set(part, position);
    position += part.length;
  }
  return result;
};

const frame = (id, data) => {
  const size = data.length;
  return concatenate(
    new TextEncoder().encode(id),
    new Uint8Array([size >>> 24, (size >>> 16) & 0xff, (size >>> 8) & 0xff, size & 0xff, 0, 0]),
    data
  );
};

const textFrame = (id, text) => frame(id, concatenate(new Uint8Array([1]), utf16Le(text)));

const commentFrame = (comment) =>
  frame('COMM', concatenate(new Uint8Array([1, 0x70, 0x6f, 0x72, 0, 0]), utf16Le(comment)));

const syncSize = (size) =>
  new Uint8Array([(size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f]);

/** Acrescenta tags ID3v2.3 legíveis por players comuns ao MP3 exportado. */
export function addId3Metadata(blob, content, date = new Date()) {
  const comment = [
    content.idioma ? `Idioma: ${content.idioma}` : '',
    content.revisao?.revisarEm ? `Revisar em: ${content.revisao.revisarEm}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const frames = [
    textFrame('TIT2', content.titulo || 'Estudo de listening'),
    textFrame('TPE1', 'Aprendendo Palavras'),
    textFrame('TALB', `Estudo de ${content.tipo || 'áudio'}`),
    textFrame('TYER', String(date.getFullYear())),
    ...(comment ? [commentFrame(comment)] : []),
  ];
  const body = concatenate(...frames);
  const header = concatenate(
    new TextEncoder().encode('ID3'),
    new Uint8Array([3, 0, 0]),
    syncSize(body.length)
  );
  return new Blob([header, body, blob], { type: 'audio/mpeg' });
}
