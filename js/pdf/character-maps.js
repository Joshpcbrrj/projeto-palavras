/**
 * Tabelas de caracteres do pdf.js (CMaps). Um PDF em japonês, chinês ou coreano que não traz a
 * fonte depende delas: sem a tabela, o texto sai vazio e nada é desenhado. Cada uma é baixada só
 * quando um PDF a pede, da mesma versão do pdf.js, com o hash conferido (`integrity`). A CDN recebe
 * o nome da tabela, e nada do arquivo.
 */

import { CDN } from '../config.js';
import { CHARACTER_MAP_HASHES } from './character-map-hashes.js';

/** @param {string} name nome da tabela, como `UniJIS-UCS2-H` */
export const characterMapUrl = (name) => new URL(`../../cmaps/${name}.bcmap`, CDN.pdfjs).href;

/**
 * Leitor das tabelas de um documento. O pdf.js segue em frente quando uma tabela falta, com o texto
 * vazio: `failed` diz a quem abriu o PDF que o texto está incompleto.
 * @returns {{Reader: Function, readonly failed: boolean}} `Reader` é o `CMapReaderFactory`
 */
export function createCharacterMaps() {
  let failed = false;
  class Reader {
    async fetch({ name }) {
      const hash = CHARACTER_MAP_HASHES[name];
      if (!hash) throw new Error(`Tabela de caracteres desconhecida: ${name}`);
      try {
        const response = await fetch(characterMapUrl(name), { integrity: `sha256-${hash}` });
        if (!response.ok) throw new Error(`A CDN respondeu ${response.status}`);
        return { cMapData: new Uint8Array(await response.arrayBuffer()), isCompressed: true };
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  }
  return {
    Reader,
    get failed() {
      return failed;
    },
  };
}
