import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { html } from '../js/core/dom.js';
import { openDialog, confirmDialog, confirmLeaveUnsaved, choose } from '../js/ui/dialog.js';

let originalShowModal;
let originalClose;

beforeEach(() => {
  originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
  originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (value = '') {
    this.returnValue = value;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  document.body.innerHTML = '';
});

afterEach(() => {
  if (originalShowModal) {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal);
  } else {
    delete HTMLDialogElement.prototype.showModal;
  }
  if (originalClose) {
    Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose);
  } else {
    delete HTMLDialogElement.prototype.close;
  }
  document.body.innerHTML = '';
});

describe('diálogos acessíveis', () => {
  test('mostra mensagem, foca a ação principal e resolve com o valor escolhido', async () => {
    const result = choose({
      titulo: 'Remover arquivo?',
      message: 'Esta ação remove o arquivo da lista atual.',
      buttons: [
        { value: 'nao', label: 'Cancelar' },
        { value: 'sim', label: 'Remover', style: 'danger' },
      ],
    });

    const dialog = document.querySelector('dialog');
    const main = dialog.querySelector('.btn--danger');
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('.dialog__message').textContent).toContain('lista atual');
    expect(document.activeElement).toBe(main);

    dialog.close('sim');
    await expect(result).resolves.toBe('sim');
    expect(document.querySelector('dialog')).toBeNull();
  });

  test('usa abertura compatível e fecha ao clicar no fundo ou cancelar', async () => {
    delete HTMLDialogElement.prototype.showModal;
    const result = choose({
      titulo: 'Escolha',
      buttons: [{ value: 'ok', label: 'OK' }],
    });
    const dialog = document.querySelector('dialog');
    expect(dialog.hasAttribute('open')).toBe(true);

    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await expect(result).resolves.toBeNull();

    const canceled = choose({
      titulo: 'Outra escolha',
      buttons: [{ value: 'ok', label: 'OK' }],
    });
    const secondDialog = document.querySelector('dialog');
    secondDialog.dispatchEvent(new Event('cancel'));
    secondDialog.close();
    await expect(canceled).resolves.toBeNull();
  });

  test('confirmar retorna true apenas para a ação afirmativa', async () => {
    const asserted = confirmDialog({ titulo: 'Continuar?' });
    document.querySelector('dialog').close('sim');
    await expect(asserted).resolves.toBe(true);

    const denied = confirmDialog({ titulo: 'Continuar?' });
    document.querySelector('dialog').close('nao');
    await expect(denied).resolves.toBe(false);
  });

  test('título e mensagem rotulam o diálogo com ids únicos', () => {
    choose({ titulo: 'Primeiro', message: 'Texto do primeiro', buttons: [] });
    choose({ titulo: 'Segundo', buttons: [] });
    const [a, b] = document.querySelectorAll('dialog');
    const idA = a.getAttribute('aria-labelledby');
    expect(idA).not.toBe(b.getAttribute('aria-labelledby'));
    expect(document.getElementById(idA).textContent).toBe('Primeiro');
    expect(document.getElementById(a.getAttribute('aria-describedby')).textContent).toBe(
      'Texto do primeiro'
    );
    expect(b.hasAttribute('aria-describedby')).toBe(false);
  });

  test('ao fechar, o foco volta para quem abriu o diálogo', async () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    const answer = confirmDialog({ titulo: 'Continuar?' });
    expect(document.activeElement).not.toBe(button);
    document.querySelector('dialog').close('sim');
    await answer;
    expect(document.activeElement).toBe(button);
  });
});

describe('openDialog: conteúdo próprio', () => {
  const body = html`<label class="field"><input id="campoNome" /></label>
    <div class="dialog__actions">
      <button type="button" class="btn btn--ghost" data-close>Cancelar</button>
      <button type="button" class="btn btn--primary" id="salvar">Salvar</button>
    </div>`;

  test('foca o primeiro campo, liga os botões e fecha pelo data-close', async () => {
    const onClose = vi.fn();
    const bind = vi.fn();
    const { dialogo: dialog, closed } = openDialog({
      titulo: 'Editar',
      body,
      wide: true,
      bind,
      onClose,
    });
    expect(dialog.classList.contains('dialog--wide')).toBe(true);
    expect(document.activeElement.id).toBe('campoNome');
    expect(bind).toHaveBeenCalledWith(dialog, expect.any(Function));
    dialog.querySelector('[data-close]').click();
    await expect(closed).resolves.toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelector('dialog')).toBeNull();
  });

  test('Esc (cancel) fecha; clicar no fundo não fecha', async () => {
    const { dialogo: dialog, closed } = openDialog({ titulo: 'Editar', body });
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.isConnected).toBe(true);
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    await expect(closed).resolves.toBeNull();
    expect(dialog.isConnected).toBe(false);
  });

  test('cancelar o seletor de arquivos de um campo não fecha o diálogo', async () => {
    const { dialogo: dialog, closed } = openDialog({
      titulo: 'Enviar',
      body: html`<input type="file" id="arquivo" />`,
    });
    // O `cancel` do campo de arquivo borbulha até o diálogo; o do Esc nasce no próprio diálogo.
    dialog.querySelector('#arquivo').dispatchEvent(new Event('cancel', { bubbles: true }));
    expect(dialog.isConnected).toBe(true);
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await expect(closed).resolves.toBeNull();
  });

  test('fechar devolve um valor, e fechar de novo não faz nada', async () => {
    const onClose = vi.fn();
    const window = openDialog({ titulo: 'X', body, onClose, titleId: 'fixedTitle' });
    expect(window.dialogo.getAttribute('aria-labelledby')).toBe('fixedTitle');
    window.fechar('pronto');
    window.fechar('outro');
    await expect(window.closed).resolves.toBe('pronto');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('atualizar desenha o conteúdo de novo e liga os eventos outra vez', () => {
    const bind = vi.fn();
    const window = openDialog({
      titulo: 'Áudio',
      message: 'Antes',
      body,
      bind,
      focus: '#salvar',
    });
    expect(document.activeElement.id).toBe('salvar');
    window.update({ message: 'Depois' });
    expect(window.dialogo.querySelector('.dialog__message').textContent).toBe('Depois');
    expect(window.dialogo.querySelector('h2').textContent).toBe('Áudio');
    expect(bind).toHaveBeenCalledTimes(2);
  });

  test('atualizar mantém o foco no controle de mesmo id; se ele saiu, não força outro', () => {
    const window = openDialog({ titulo: 'Áudio', body });
    const field = document.activeElement;
    expect(field.id).toBe('campoNome');
    window.update({ body: html`<input id="outro" /><input id="campoNome" />` });
    expect(document.activeElement).not.toBe(field);
    expect(document.activeElement.id).toBe('campoNome');
    window.update({ body: html`<input id="outro" />` });
    expect(window.dialogo.contains(document.activeElement)).toBe(false);
  });

  test('atualizar não tira o foco de fora do diálogo nem de um controle sem id', () => {
    const outside = document.createElement('button');
    outside.id = 'campoNome';
    document.body.append(outside);
    const window = openDialog({ titulo: 'Áudio', body });
    window.dialogo.querySelector('[data-close]').focus();
    window.update({ message: 'Depois' });
    expect(document.activeElement).toBe(document.body);
    outside.focus();
    window.update({ message: 'Depois de novo' });
    expect(document.activeElement).toBe(outside);
  });

  test('ao fechar, quem abriu saiu da tela: o foco vai para o `returnFocus`', () => {
    const [opener, redrawn] = [0, 1].map(() => {
      const button = document.createElement('button');
      document.body.append(button);
      return button;
    });
    const returnFocus = vi.fn(() => redrawn);
    opener.focus();
    openDialog({ titulo: 'X', body, returnFocus }).fechar();
    expect(document.activeElement).toBe(opener);
    expect(returnFocus).not.toHaveBeenCalled();

    const window = openDialog({ titulo: 'X', body, returnFocus });
    opener.remove();
    window.fechar();
    expect(document.activeElement).toBe(redrawn);

    const gone = openDialog({ titulo: 'X', body, returnFocus: () => null });
    redrawn.remove();
    expect(() => gone.fechar()).not.toThrow();
  });

  test('nenhum outro arquivo do app cria um <dialog>', () => {
    const files = readdirSync('js', { recursive: true }).filter((f) => f.endsWith('.js'));
    const create = files.filter(
      (f) =>
        !f.replace(/\\/g, '/').endsWith('ui/dialog.js') &&
        /createElement\(['"]dialog['"]\)|showModal\(/.test(readFileSync(`js/${f}`, 'utf8'))
    );
    expect(create).toEqual([]);
  });
});

describe('diálogos prontos', () => {
  test('aviso de saída sem salvar explica como guardar o progresso', async () => {
    const answer = confirmLeaveUnsaved();
    const dialog = document.querySelector('dialog');
    expect(dialog.textContent).toContain('Sair sem salvar o progresso?');
    expect(dialog.textContent).toContain('Salve o Marcador');
    dialog.close('nao');
    await expect(answer).resolves.toBe(false);
  });
});
