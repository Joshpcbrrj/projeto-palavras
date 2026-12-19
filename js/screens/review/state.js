/**
 * Arquivos abertos na tela Revisar (Prompt 2, Q3): continuam disponíveis ao voltar para a tela
 * durante a visita e nunca são salvos no navegador. Cada alteração tem a sua função; os Cadernos
 * abertos ficam no card próprio (`ui/openNotebooks.js`).
 */

import { ORIGINS } from '../../files/importer.js';

let openMaterials = [];

/** Os arquivos abertos, na ordem da lista. */
export const openMaterialsList = () => openMaterials;

/** Acrescenta o material lido, ou troca o de mesmo `id` já aberto. */
export function addMaterial(material) {
  const existing = openMaterials.findIndex((m) => m.id === material.id);
  if (existing !== -1) openMaterials.splice(existing, 1, material);
  else openMaterials.push(material);
}

/** Tira um arquivo da lista. */
export function removeMaterial(index) {
  openMaterials.splice(index, 1);
}

/** Limpa a lista. */
export function clearMaterials() {
  openMaterials = [];
}

/** Há um arquivo avulso do app aberto (PDF, EPUB ou JSON de progresso), e não texto livre. */
export const hasStandaloneFromApp = () =>
  openMaterials.some((m) => m.origin === ORIGINS.PACKAGE || m.origin === ORIGINS.LEGACY);
