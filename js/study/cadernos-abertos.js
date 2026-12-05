/**
 * Cadernos abertos na tela Revisar (fase P10): junta os arquivos do mesmo Caderno.
 *
 * O JSON é o arquivo principal. Um Caderno completo também traz os dados; um Caderno leve
 * só traz a identificação e fica "aguardando o JSON" até o JSON do mesmo `id` ser aberto,
 * em qualquer ordem. Os arquivos do mesmo Caderno ficam registrados em `arquivos`, para
 * comparar as versões (`versaoConteudo`) de cada um e avisar qual é o mais recente.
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
 *   substitui o anterior, como antes) e recolhe os leves que aguardavam por ele. Se o
 *   Caderno já mostrado tiver versão mais nova, ele continua sendo o mostrado, e o arquivo
 *   novo só entra na lista de arquivos (o aviso de versões diz qual é o mais recente).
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
  const maisNovo =
    anterior && anterior.caderno.versaoConteudo > entrada.caderno.versaoConteudo
      ? anterior
      : entrada;
  const novo = {
    ...maisNovo,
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

/**
 * Versões diferentes entre os arquivos abertos do mesmo Caderno (Prompt 10).
 * @param {{arquivos: object[]}} aberto Caderno registrado
 * @returns {null | {maisRecente: object, semDados: boolean}} `maisRecente` é o arquivo de
 *   maior `versaoConteudo`; `semDados` diz que ele é um Caderno leve (o JSON daquela versão
 *   não está aberto). Sem diferença de versão, `null`.
 */
export function compararVersoes(aberto) {
  const versoes = new Set(aberto.arquivos.map((a) => a.versaoConteudo));
  if (versoes.size < 2) return null;
  const maior = Math.max(...versoes);
  const recentes = aberto.arquivos.filter((a) => a.versaoConteudo === maior);
  // Na mesma versão, vale um arquivo com os dados (JSON ou completo) antes do leve.
  const maisRecente = recentes.find((a) => a.arquivo !== 'leve') || recentes[0];
  return { maisRecente, semDados: maisRecente.arquivo === 'leve' };
}
