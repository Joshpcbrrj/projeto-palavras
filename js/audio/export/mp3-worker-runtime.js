/** Protocolo do Worker para processar PCM e codificar o MP3 fora da UI. */
export function startMp3Worker(scope, { getMp3Encoder, Mp3Builder, prepareSegment }) {
  let builder = null;
  const now = () => globalThis.performance?.now?.() ?? Date.now();

  scope.onmessage = async ({ data }) => {
    try {
      if (data.tipo === 'iniciar') {
        const Encoder = await getMp3Encoder();
        builder = new Mp3Builder(Encoder, { rate: data.rate });
        scope.postMessage({ tipo: 'pronto', id: data.id });
      } else if (data.tipo === 'preparar') {
        const start = now();
        const pcm = new Float32Array(data.pcm);
        const samples = prepareSegment(pcm, data.sourceRate, data.rate);
        scope.postMessage(
          { tipo: 'preparado', id: data.id, pcm: samples.buffer, durationMs: now() - start },
          [samples.buffer]
        );
      } else if (data.tipo === 'adicionar') {
        const start = now();
        builder.adicionar(new Float32Array(data.pcm));
        scope.postMessage({ tipo: 'adicionado', id: data.id, durationMs: now() - start });
      } else if (data.tipo === 'silencio') {
        const start = now();
        builder.silencio(data.ms);
        scope.postMessage({ tipo: 'silencio', id: data.id, durationMs: now() - start });
      } else if (data.tipo === 'finalizar') {
        const duration = builder.durationSeconds;
        const blob = builder.finalizar();
        scope.postMessage({ tipo: 'arquivo', id: data.id, blob, duration });
        builder = null;
      }
    } catch (error) {
      scope.postMessage({ tipo: 'erro', id: data.id, message: error?.message || String(error) });
    }
  };
}
