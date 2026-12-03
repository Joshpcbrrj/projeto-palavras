/**
 * Tela inicial: escolha entre estudar textos, frases, palavras, revisar um PDF
 * ou continuar um progresso salvo em JSON.
 */

import { TIPOS } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROTAS, navegar } from '../core/nav.js';
import { lerArquivoProgresso } from '../study/progresso.js';
import { toast } from '../ui/toast.js';

/** Abre a tela do material com o estado salvo. Só é chamada depois da validação. */
export function abrirProgresso({ material, sessao }) {
  if (material.tipo === TIPOS.TEXTO) {
    navegar(ROTAS.TEXTO, { material, retomada: sessao });
    return;
  }
  navegar(material.tipo === TIPOS.FRASES ? ROTAS.FRASES : ROTAS.PALAVRAS, {
    itens: material.itens,
    contextos: material.contextos || [],
    material,
    retomada: sessao,
  });
}

export class MenuScreen {
  montar(raiz) {
    render(
      raiz,
      html`
        <section class="tela tela--menu">
          <div class="menu__cabecalho">
            <p class="menu__saudacao">Seu conteúdo. Seu ritmo. Seu material de estudo.</p>
            <h1 class="menu__titulo">O que você quer estudar?</h1>
            <p class="texto-suave">
              Transforme textos, frases e palavras em prática de escuta e arquivos para revisar
              quando quiser.
            </p>
          </div>
          <div class="grade-modos">
            <a class="modo modo--azul" href="#/${ROTAS.TEXTO}">
              <span class="modo__icone" aria-hidden="true">🎧</span>
              <span class="modo__titulo">Textos</span>
              <span class="modo__descricao">Cole um texto para ouvir frase a frase</span>
            </a>
            <a class="modo modo--rosa" href="#/${ROTAS.FRASES}">
              <span class="modo__icone" aria-hidden="true">💬</span>
              <span class="modo__titulo">Frases</span>
              <span class="modo__descricao">Cole um texto com frases para praticar</span>
            </a>
            <a class="modo modo--violeta" href="#/${ROTAS.PALAVRAS}">
              <span class="modo__icone" aria-hidden="true">📖</span>
              <span class="modo__titulo">Palavras</span>
              <span class="modo__descricao">Cole palavras soltas, uma por linha</span>
            </a>
          </div>
          <a class="menu__revisar" href="#/${ROTAS.REVISAR}">
            📂 Abrir PDF ou arquivo para estudar/revisar <span aria-hidden="true">→</span>
          </a>
          <button type="button" class="menu__revisar menu__progresso" id="btnAbrirProgresso">
            💾 Abrir progresso salvo (JSON) <span aria-hidden="true">→</span>
          </button>
          <input
            type="file"
            id="arquivoProgresso"
            accept=".json,application/json"
            hidden
            aria-label="Arquivo de progresso salvo"
          />
        </section>
      `
    );
    const entrada = raiz.querySelector('#arquivoProgresso');
    raiz.querySelector('#btnAbrirProgresso').addEventListener('click', () => entrada.click());
    entrada.addEventListener('change', async () => {
      const [arquivo] = entrada.files || [];
      entrada.value = '';
      if (!arquivo) return;
      try {
        abrirProgresso(await lerArquivoProgresso(arquivo));
      } catch (erro) {
        toast.erro(erro.message || 'Não foi possível abrir o progresso.');
      }
    });
  }
}
