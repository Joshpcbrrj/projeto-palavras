import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { html } from '../js/core/dom.js';
import { abrirDialogo, confirmar, confirmarSaidaSemSalvar, escolher } from '../js/ui/dialog.js';

let originalShowModal;
let originalClose;

beforeEach(() => {
  originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
  originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (valor = '') {
    this.returnValue = valor;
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
    const resultado = escolher({
      titulo: 'Remover arquivo?',
      mensagem: 'Esta ação remove o arquivo da lista atual.',
      botoes: [
        { valor: 'nao', rotulo: 'Cancelar' },
        { valor: 'sim', rotulo: 'Remover', estilo: 'perigo' },
      ],
    });

    const dialogo = document.querySelector('dialog');
    const principal = dialogo.querySelector('.btn--perigo');
    expect(dialogo.open).toBe(true);
    expect(dialogo.querySelector('.dialogo__mensagem').textContent).toContain('lista atual');
    expect(document.activeElement).toBe(principal);

    dialogo.close('sim');
    await expect(resultado).resolves.toBe('sim');
    expect(document.querySelector('dialog')).toBeNull();
  });

  test('usa abertura compatível e fecha ao clicar no fundo ou cancelar', async () => {
    delete HTMLDialogElement.prototype.showModal;
    const resultado = escolher({
      titulo: 'Escolha',
      botoes: [{ valor: 'ok', rotulo: 'OK' }],
    });
    const dialogo = document.querySelector('dialog');
    expect(dialogo.hasAttribute('open')).toBe(true);

    dialogo.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await expect(resultado).resolves.toBeNull();

    const cancelado = escolher({
      titulo: 'Outra escolha',
      botoes: [{ valor: 'ok', rotulo: 'OK' }],
    });
    const segundoDialogo = document.querySelector('dialog');
    segundoDialogo.dispatchEvent(new Event('cancel'));
    segundoDialogo.close();
    await expect(cancelado).resolves.toBeNull();
  });

  test('confirmar retorna true apenas para a ação afirmativa', async () => {
    const afirmado = confirmar({ titulo: 'Continuar?' });
    document.querySelector('dialog').close('sim');
    await expect(afirmado).resolves.toBe(true);

    const negado = confirmar({ titulo: 'Continuar?' });
    document.querySelector('dialog').close('nao');
    await expect(negado).resolves.toBe(false);
  });

  test('título e mensagem rotulam o diálogo com ids únicos', () => {
    escolher({ titulo: 'Primeiro', mensagem: 'Texto do primeiro', botoes: [] });
    escolher({ titulo: 'Segundo', botoes: [] });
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
    const botao = document.createElement('button');
    document.body.appendChild(botao);
    botao.focus();
    const resposta = confirmar({ titulo: 'Continuar?' });
    expect(document.activeElement).not.toBe(botao);
    document.querySelector('dialog').close('sim');
    await resposta;
    expect(document.activeElement).toBe(botao);
  });
});

describe('abrirDialogo: conteúdo próprio', () => {
  const corpo = html`<label class="campo"><input id="campoNome" /></label>
    <div class="dialogo__acoes">
      <button type="button" class="btn btn--fantasma" data-fechar>Cancelar</button>
      <button type="button" class="btn btn--primario" id="salvar">Salvar</button>
    </div>`;

  test('foca o primeiro campo, liga os botões e fecha pelo data-fechar', async () => {
    const aoFechar = vi.fn();
    const ligar = vi.fn();
    const { dialogo, fechado } = abrirDialogo({
      titulo: 'Editar',
      corpo,
      largo: true,
      ligar,
      aoFechar,
    });
    expect(dialogo.classList.contains('dialogo--largo')).toBe(true);
    expect(document.activeElement.id).toBe('campoNome');
    expect(ligar).toHaveBeenCalledWith(dialogo, expect.any(Function));
    dialogo.querySelector('[data-fechar]').click();
    await expect(fechado).resolves.toBeNull();
    expect(aoFechar).toHaveBeenCalledTimes(1);
    expect(document.querySelector('dialog')).toBeNull();
  });

  test('Esc (cancel) fecha; clicar no fundo não fecha', async () => {
    const { dialogo, fechado } = abrirDialogo({ titulo: 'Editar', corpo });
    dialogo.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialogo.isConnected).toBe(true);
    const cancelar = new Event('cancel', { cancelable: true });
    dialogo.dispatchEvent(cancelar);
    expect(cancelar.defaultPrevented).toBe(true);
    await expect(fechado).resolves.toBeNull();
    expect(dialogo.isConnected).toBe(false);
  });

  test('fechar devolve um valor, e fechar de novo não faz nada', async () => {
    const aoFechar = vi.fn();
    const janela = abrirDialogo({ titulo: 'X', corpo, aoFechar, idTitulo: 'tituloFixo' });
    expect(janela.dialogo.getAttribute('aria-labelledby')).toBe('tituloFixo');
    janela.fechar('pronto');
    janela.fechar('outro');
    await expect(janela.fechado).resolves.toBe('pronto');
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  test('atualizar desenha o conteúdo de novo e liga os eventos outra vez', () => {
    const ligar = vi.fn();
    const janela = abrirDialogo({
      titulo: 'Áudio',
      mensagem: 'Antes',
      corpo,
      ligar,
      foco: '#salvar',
    });
    expect(document.activeElement.id).toBe('salvar');
    janela.atualizar({ mensagem: 'Depois' });
    expect(janela.dialogo.querySelector('.dialogo__mensagem').textContent).toBe('Depois');
    expect(janela.dialogo.querySelector('h2').textContent).toBe('Áudio');
    expect(ligar).toHaveBeenCalledTimes(2);
  });

  test('nenhum outro arquivo do app cria um <dialog>', () => {
    const arquivos = readdirSync('js', { recursive: true }).filter((f) => f.endsWith('.js'));
    const criam = arquivos.filter(
      (f) =>
        !f.replace(/\\/g, '/').endsWith('ui/dialog.js') &&
        /createElement\(['"]dialog['"]\)|showModal\(/.test(readFileSync(`js/${f}`, 'utf8'))
    );
    expect(criam).toEqual([]);
  });
});

describe('diálogos prontos', () => {
  test('aviso de saída sem salvar explica como guardar o progresso', async () => {
    const resposta = confirmarSaidaSemSalvar();
    const dialogo = document.querySelector('dialog');
    expect(dialogo.textContent).toContain('Sair sem salvar o progresso?');
    expect(dialogo.textContent).toContain('Salve o progresso (JSON)');
    dialogo.close('nao');
    await expect(resposta).resolves.toBe(false);
  });
});
