export const NOTEBOOK_MESSAGES = Object.freeze({
  grande: 'O arquivo do Caderno é grande demais (limite de 20 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.',
  versao: 'Este Caderno foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O Caderno está incompleto ou corrompido.',
  titulo: 'O Caderno precisa de um título.',
  idioma: 'O idioma do Caderno não é suportado.',
  idiomaLicao: 'O idioma de um conteúdo não é o idioma do Caderno.',
  outroIdioma:
    'Este material está em {material}; este Caderno é de {caderno}. Crie outro Caderno para ele.',
  capa: 'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.',
  semSessoes: 'O Caderno precisa ter pelo menos um conteúdo.',
  muitasSessoes: 'O Caderno chegou ao limite de 500 conteúdos.',
  nota: 'Uma nota do Caderno está incompleta ou corrompida.',
  notaGrande: 'A nota passou do limite de 10.000 caracteres.',
  muitasNotas: 'O Caderno chegou ao limite de 200 notas.',
  tipo: 'O tipo do Caderno ou de um conteúdo não existe ou não combina com o texto do conteúdo.',
  tipoRecusado:
    'Este tipo de Caderno não aceita conteúdos deste tipo. Para juntar conteúdos de outros temas, use um Caderno Misto.',
  campo: 'Um campo de um conteúdo não existe, está vazio ou passou de 200 caracteres.',
  ano: 'Ano inválido. Use um número inteiro de 1 a 9999.',
  etiqueta: 'Cada etiqueta precisa ter de 1 a 40 caracteres, sem quebra de linha e sem " · ".',
  etiquetaRepetida: 'Este conteúdo já tem essa etiqueta.',
  muitasEtiquetas: 'O conteúdo chegou ao limite de 20 etiquetas.',
  sessao: 'O conteúdo do Caderno está incompleto ou corrompido.',
  conteudo: 'O texto do conteúdo está vazio ou corrompido.',
  data: 'Data inválida. Use o formato AAAA-MM-DD.',
  hora: 'Hora inválida. Use o formato HH:MM.',
  diasEstudo: 'O histórico de dias de estudo está incompleto ou corrompido.',
  etapa: 'Etapa de revisão inválida.',
  acertou: 'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).',
  copiaAlterada:
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o .shn ou o JSON do Caderno.',
  copiaAusente:
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o .shn ou o JSON do Caderno.',
  dependsOnJson:
    'Este arquivo é só para ler. Para revisar, abra também o .shn ou o JSON deste Caderno.',
  brokenCopy:
    'A cópia do JSON deste Caderno foi quebrada: provavelmente o arquivo foi convertido ou editado fora do app. Abra o .shn, o JSON ou outro Caderno íntegro com o mesmo id.',
  avisoCopiaQuebrada:
    'Na última vez, a cópia do JSON do seu Caderno foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.',
});

/**
 * Erro com uma mensagem pronta para a pessoa. `motivo` é a chave de `NOTEBOOK_MESSAGES`,
 * para quem chama distinguir os casos (por exemplo, a cópia quebrada) sem comparar textos.
 */
export class NotebookError extends Error {
  constructor(message, reason = null, values = null) {
    super(message);
    this.name = 'NotebookError';
    this.motivo = reason;
    /** Valores da mensagem (os idiomas-base de `outroIdioma`), para traduzi-la. */
    this.values = values;
  }
}

export const fail = (key) => {
  throw new NotebookError(NOTEBOOK_MESSAGES[key], key);
};
