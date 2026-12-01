const utf16Le = (texto) => {
  const saida = new Uint8Array(2 + texto.length * 2);
  saida[0] = 0xff;
  saida[1] = 0xfe;
  for (let i = 0; i < texto.length; i++) {
    const unidade = texto.charCodeAt(i);
    saida[2 + i * 2] = unidade & 0xff;
    saida[3 + i * 2] = unidade >> 8;
  }
  return saida;
};

const concatenar = (...partes) => {
  const resultado = new Uint8Array(partes.reduce((total, parte) => total + parte.length, 0));
  let posicao = 0;
  for (const parte of partes) {
    resultado.set(parte, posicao);
    posicao += parte.length;
  }
  return resultado;
};

const frame = (id, dados) => {
  const tamanho = dados.length;
  return concatenar(
    new TextEncoder().encode(id),
    new Uint8Array([
      tamanho >>> 24,
      (tamanho >>> 16) & 0xff,
      (tamanho >>> 8) & 0xff,
      tamanho & 0xff,
      0,
      0,
    ]),
    dados
  );
};

const quadroTexto = (id, texto) => frame(id, concatenar(new Uint8Array([1]), utf16Le(texto)));

const quadroComentario = (comentario) =>
  frame('COMM', concatenar(new Uint8Array([1, 0x70, 0x6f, 0x72, 0, 0]), utf16Le(comentario)));

const tamanhoSincrono = (tamanho) =>
  new Uint8Array([
    (tamanho >> 21) & 0x7f,
    (tamanho >> 14) & 0x7f,
    (tamanho >> 7) & 0x7f,
    tamanho & 0x7f,
  ]);

/** Acrescenta tags ID3v2.3 legíveis por players comuns ao MP3 exportado. */
export function adicionarMetadadosId3(blob, conteudo, data = new Date()) {
  const comentario = [
    conteudo.idioma ? `Idioma: ${conteudo.idioma}` : '',
    conteudo.revisao?.revisarEm ? `Revisar em: ${conteudo.revisao.revisarEm}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const quadros = [
    quadroTexto('TIT2', conteudo.titulo || 'Estudo de listening'),
    quadroTexto('TPE1', 'Aprendendo Palavras'),
    quadroTexto('TALB', `Estudo de ${conteudo.tipo || 'áudio'}`),
    quadroTexto('TYER', String(data.getFullYear())),
    ...(comentario ? [quadroComentario(comentario)] : []),
  ];
  const corpo = concatenar(...quadros);
  const cabecalho = concatenar(
    new TextEncoder().encode('ID3'),
    new Uint8Array([3, 0, 0]),
    tamanhoSincrono(corpo.length)
  );
  return new Blob([cabecalho, corpo, blob], { type: 'audio/mpeg' });
}
