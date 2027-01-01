/**
 * Textos e constantes do Gerenciar Caderno, comuns à tela (`ManageNotebookScreen.js`), às vistas
 * do PDF e do EPUB e aos módulos desta pasta. `ManageNotebookScreen.js` os reexporta.
 */

import { DEFAULT_UI_LANGUAGE } from '../../config.js';
import { settings } from '../../services/settings.js';

/** Pausa nas alterações antes de gerar a prévia sozinha (ms). */
export const PREVIEW_DELAY = 1500;
/**
 * Acima deste tempo de geração (segundos), a prévia só sai sob demanda: o jsPDF ocupa a página
 * enquanto gera (o EPUB também precisa do mapa de páginas, calculado com o jsPDF), e num
 * Caderno grande, no celular, isso levaria dezenas de segundos a cada pausa nas alterações
 * (medição do Prompt 25).
 */
export const AUTO_PREVIEW_LIMIT = 3;

/** Como a prévia mostra o Caderno. */
export const MANAGE_VIEWS = Object.freeze({ PDF: 'pdf', EPUB: 'epub' });

/** Textos comuns às duas vistas (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_TEXTS = Object.freeze({
  titulo: 'Gerenciar Caderno',
  subtitulo:
    'Mude a ordem e as datas de revisão, marque itens e apague o que não quer mais. O arquivo enviado não muda: o app gera uma versão nova para baixar.',
  enviar: 'Arraste o Caderno aqui ou clique para escolher',
  enviarHelp: '.shn, JSON, PDF ou EPUB do Caderno',
  semArquivo: 'Envie o .shn, o JSON, o PDF ou o EPUB do Caderno.',
  arquivoNaoMuda: 'O arquivo que você abriu não muda. Salve para baixar a versão nova.',
  outrosFormatos: 'Baixar em outros formatos',
  dados: 'Dados do Caderno',
  previa: 'Prévia do Caderno',
  verComo: 'Ver como',
  verNaPrevia: 'Ver na prévia',
  verLicao: 'Ver na prévia · Conteúdo {n}',
  trocarTitulo: 'Abrir outro Caderno?',
  trocarMensagem: 'As alterações deste Caderno ainda não foram baixadas e serão perdidas.',
  trocar: 'Abrir outro Caderno',
  licoes: 'Conteúdos',
  anterior: '← Anterior',
  proxima: 'Próxima →',
  deTotal: 'de {total}',
  atualizar: '🔄 Atualizar prévia',
  gerando: 'Gerando a prévia…',
  atualizada: 'Prévia atualizada em {v} s.',
  soSobDemanda: 'Caderno grande: a prévia é gerada só quando você pedir, em "Atualizar prévia".',
  falhou: 'Não foi possível gerar a prévia. As alterações e o download continuam disponíveis.',
  selecionarTodos: 'Selecionar todos',
  entendi: 'Entendi',
  revisar: 'Revisar',
  escolhaItem: 'Escolha pelo menos um item.',
  apagarPaginaMensagem: 'Estes itens saem do conteúdo:',
  apagar: 'Apagar',
  subir: 'Mover o Conteúdo {n} para cima',
  descer: 'Mover o Conteúdo {n} para baixo',
  apagarLicao: 'Apagar conteúdo',
  apagarLicaoRotulo: 'Apagar conteúdo · Conteúdo {n}',
  apagarLicaoTitulo: 'Apagar o Conteúdo {n}?',
  apagarLicaoMensagem: 'O conteúdo sai do Caderno com todos os itens dele.',
  revisarEm: 'Revisar em',
  estudar: 'Estudar este conteúdo',
  modoRevisao: 'Modo de revisão',
  intervalo: 'Intervalo fixo',
  dias: 'Dias entre as revisões',
  alteracoes: 'Alterações ({n})',
  nenhuma: 'Nenhuma alteração ainda.',
  desfazer: '↶ Desfazer a última alteração',
  desfeita: 'Alteração desfeita.',
  sairTitulo: 'Sair sem baixar o Caderno alterado?',
  sairMensagem:
    'As alterações existem só nesta página. Use "Salvar meu Caderno" para baixar a versão nova, ou elas serão perdidas.',
});

export const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
export const fill = (text, values) =>
  Object.entries(values).reduce(
    (result, [name, value]) => result.replace(`{${name}}`, value),
    text
  );
