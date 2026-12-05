/**
 * Cadernos abertos na tela Revisar (fase P10): junta os arquivos do mesmo Caderno.
 *
 * O JSON é o arquivo principal. Um Caderno completo também traz os dados; um Caderno leve
 * só traz a identificação e fica "aguardando o JSON" até o JSON do mesmo `id` ser aberto,
 * em qualquer ordem. Os arquivos do mesmo Caderno ficam registrados em `arquivos`, para
 * comparar as versões (`versaoConteudo`) de cada um.
 *
 * Funções puras: nenhuma altera o estado recebido. Nada é salvo no navegador.
 */

/** Estado inicial: Cadernos com dados e Cadernos leves aguardando o JSON. */
export const estadoCadernosVazio = () => ({ cadernos: [], leves: [] });

/** Resumo de um arquivo aberto do Caderno. */
function resumoArquivo(entrada) {
  return {
    nomeArquivo: entrada.nomeArquivo,
    arquivo: entrada.arquivo,
    versaoConteudo: entrada.caderno
      ? entrada.caderno.versaoConteudo
      : entrada.identificacao.versaoConteudo,
  };
}

/** Junta listas de arquivos; o mesmo nome de arquivo aberto de novo substitui o anterior. */
function juntarArquivos(...listas) {
  const porNome = new Map();
  for (const arquivo of listas.flat()) {
    porNome.delete(arquivo.nomeArquivo);
    porNome.set(arquivo.nomeArquivo, arquivo);
  }
  return [...porNome.values()];
}

/**
 * Registra um Caderno aberto (entrada de `entradaCaderno`) e devolve o estado novo.
 * - Caderno leve com o Caderno já aberto: só entra na lista de arquivos dele.
 * - Caderno leve sem o Caderno: fica aguardando o JSON.
 * - JSON ou Caderno completo: passa a ser o Caderno mostrado (abrir o mesmo `id` de novo
 *   substitui o anterior, como antes) e recolhe os leves que aguardavam por ele.
 * @param {{cadernos: object[], leves: object[]}} estado
 * @param {object} entrada
 */
export function registrarCadernoAberto(estado, entrada) {
  const { cadernos, leves } = estado;
  if (!entrada.caderno) {
    const aberto = cadernos.find((c) => c.id === entrada.id);
    if (aberto) {
      const atualizado = {
        ...aberto,
        arquivos: juntarArquivos(aberto.arquivos, resumoArquivo(entrada)),
      };
      return { cadernos: cadernos.map((c) => (c === aberto ? atualizado : c)), leves };
    }
    const outros = leves.filter(
      (l) => !(l.id === entrada.id && l.nomeArquivo === entrada.nomeArquivo)
    );
    return { cadernos, leves: [...outros, entrada] };
  }

  const anterior = cadernos.find((c) => c.id === entrada.id);
  const esperando = leves.filter((l) => l.id === entrada.id);
  const novo = {
    ...entrada,
    arquivos: juntarArquivos(
      anterior?.arquivos || [],
      esperando.map(resumoArquivo),
      resumoArquivo(entrada)
    ),
  };
  return {
    cadernos: [...cadernos.filter((c) => c.id !== entrada.id), novo],
    leves: leves.filter((l) => l.id !== entrada.id),
  };
}
