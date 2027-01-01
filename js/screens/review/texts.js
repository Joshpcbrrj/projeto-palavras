/**
 * Textos da tela Revisar usados pelos módulos desta pasta e pelos testes. `ReviewScreen.js` os
 * reexporta.
 */

export { NOTEBOOK_REMINDER } from '../../ui/openNotebooks/card.js';
/**
 * Aviso da versão 3 (Decisões 24 e 97): na 4.0.0, nada da versão 3 abre no app (Caderno, PDF,
 * EPUB e Marcador), e nada é convertido. Aparece quando um arquivo avulso do app está aberto.
 */
export const VERSION_3_FILES_NOTICE =
  'Aviso: a partir da versão 4.0.0, os Cadernos (.shn e JSON), PDFs, EPUBs e Marcadores desta versão deixam de abrir no app, e não serão convertidos. O PDF e o EPUB continuam legíveis em qualquer leitor.';
/** Os endereços dos Cadernos abertos sem nenhum Caderno aberto: o pedido para abrir um. */
export const OPEN_NOTEBOOK =
  'Abra o .shn, o JSON, o PDF ou o EPUB do Caderno para revisar os conteúdos.';
