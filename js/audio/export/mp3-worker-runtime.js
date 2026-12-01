/** Protocolo do Worker para processar PCM e codificar o MP3 fora da UI. */
export function iniciarWorkerMp3(scope, { obterEncoderMp3, Mp3Builder, prepararTrecho }) {
  let builder = null;
  const agora = () => globalThis.performance?.now?.() ?? Date.now();

  scope.onmessage = async ({ data }) => {
    try {
      if (data.tipo === 'iniciar') {
        const Encoder = await obterEncoderMp3();
        builder = new Mp3Builder(Encoder, { taxa: data.taxa });
        scope.postMessage({ tipo: 'pronto', id: data.id });
      } else if (data.tipo === 'preparar') {
        const inicio = agora();
        const pcm = new Float32Array(data.pcm);
        const amostras = prepararTrecho(pcm, data.taxaOrigem, data.taxa);
        scope.postMessage(
          { tipo: 'preparado', id: data.id, pcm: amostras.buffer, duracaoMs: agora() - inicio },
          [amostras.buffer]
        );
      } else if (data.tipo === 'adicionar') {
        const inicio = agora();
        builder.adicionar(new Float32Array(data.pcm));
        scope.postMessage({ tipo: 'adicionado', id: data.id, duracaoMs: agora() - inicio });
      } else if (data.tipo === 'silencio') {
        const inicio = agora();
        builder.silencio(data.ms);
        scope.postMessage({ tipo: 'silencio', id: data.id, duracaoMs: agora() - inicio });
      } else if (data.tipo === 'finalizar') {
        const duracao = builder.duracaoSegundos;
        const blob = builder.finalizar();
        scope.postMessage({ tipo: 'arquivo', id: data.id, blob, duracao });
        builder = null;
      }
    } catch (erro) {
      scope.postMessage({ tipo: 'erro', id: data.id, mensagem: erro?.message || String(erro) });
    }
  };
}
