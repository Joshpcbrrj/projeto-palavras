import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { openMp3Export } from '../js/ui/mp3Dialog.js';
import { settings } from '../js/services/settings.js';

beforeEach(() => {
  settings._reset();
  document.body.innerHTML = '';
});

afterEach(() => {
  document.querySelectorAll('dialog').forEach((dialog) => dialog.remove());
});

describe('diálogo de exportação MP3', () => {
  test('informa a limitação de idioma e mostra as opções de repetição para frases', () => {
    openMp3Export({
      tipo: 'frases',
      titulo: 'Viagem',
      idioma: 'pt-BR',
      itens: ['Bom dia.'],
    });

    const dialog = document.querySelector('dialog');
    expect(dialog.querySelector('#mp3Titulo').textContent).toContain('Exportar áudio');
    expect(dialog.querySelector('#mp3Gerar').textContent).toBe('🎵 Gerar MP3');
    expect(dialog.textContent).toContain('A voz do MP3 fala apenas inglês');
    expect(dialog.querySelector('#mp3Repeticoes')).not.toBeNull();
    expect(dialog.querySelector('#mp3Pausa')).not.toBeNull();
    expect(dialog.querySelector('#mp3Numerar')).not.toBeNull();
    expect(dialog.querySelector('#mp3Aleatorio').checked).toBe(true);
  });

  test('apresenta o kit e os controles de velocidade para texto em inglês', () => {
    openMp3Export(
      {
        tipo: 'texto',
        titulo: 'Reading',
        idioma: 'en-US',
        texto: 'The first sentence. The second sentence.',
      },
      {
        kit: {
          baseName: 'texto_reading_2026-10-18_09h05',
          generateFile: async () => ({}),
        },
      }
    );

    const dialog = document.querySelector('dialog');
    expect(dialog.querySelector('#mp3Titulo').textContent).toContain('Kit de estudo');
    expect(dialog.querySelector('#mp3Gerar').textContent).toBe('📦 Gerar kit');
    expect(dialog.textContent).toContain('PDF na hora e, em seguida, o MP3');
    expect(dialog.textContent).not.toContain('A voz do MP3 fala apenas inglês');
    expect(dialog.querySelector('#mp3Velocidade')).not.toBeNull();
    expect(dialog.querySelector('#mp3Repeticoes')).toBeNull();
  });

  test('apresenta o kit EPUB + MP3 com os textos do EPUB', () => {
    openMp3Export(
      { tipo: 'frases', titulo: 'Trip', idioma: 'en-US', itens: ['Hello.'] },
      {
        kit: {
          baseName: 'frases_trip_2026-12-03_10h00',
          formato: 'EPUB',
          generateFile: async () => ({}),
        },
      }
    );

    const dialog = document.querySelector('dialog');
    expect(dialog.querySelector('#mp3Titulo').textContent).toBe('📦 Kit de estudo (EPUB + MP3)');
    expect(dialog.textContent).toContain(
      'Baixa o EPUB na hora e, em seguida, o MP3 — os dois com o nome frases_trip_2026-12-03_10h00'
    );
    expect(dialog.textContent).not.toContain('PDF');
  });

  test('oferece uma voz para cada pessoa e velocidade ajustável em diálogos', () => {
    openMp3Export({
      tipo: 'texto',
      titulo: 'Encontro',
      idioma: 'en-US',
      texto: 'Anna: Good morning.\nBen: Hello.',
    });

    const dialog = document.querySelector('dialog');
    expect(dialog.querySelector('#mp3Voz')).not.toBeNull();
    expect(dialog.querySelector('#mp3Voz2')).not.toBeNull();
    expect(dialog.querySelector('#mp3Velocidade')).not.toBeNull();
  });

  test('usa aviso genérico para idiomas desconhecidos e chama showModal quando disponível', () => {
    const previousShowModal = HTMLDialogElement.prototype.showModal;
    const show = vi.fn();
    HTMLDialogElement.prototype.showModal = show;
    try {
      openMp3Export({
        tipo: 'palavras',
        idioma: 'xx-XX',
        itens: ['word'],
      });

      expect(show).toHaveBeenCalledOnce();
      expect(document.querySelector('dialog').textContent).toContain(
        'em outro idioma a pronúncia sairá com sotaque inglês'
      );
    } finally {
      if (previousShowModal) HTMLDialogElement.prototype.showModal = previousShowModal;
      else delete HTMLDialogElement.prototype.showModal;
    }
  });
});
