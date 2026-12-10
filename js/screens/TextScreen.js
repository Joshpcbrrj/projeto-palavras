/**
 * Leitura de textos com áudio: o texto é lido frase a frase, com destaque
 * da frase atual, controle de velocidade, repetição e exportação para PDF/MP3.
 */

import { TIPOS } from '../config.js';
import { $, criarEscopoEventos, html, lerTextoDoArquivo, render } from '../core/dom.js';
import { ROTAS, navegar } from '../core/nav.js';
import { formatarDataBR, formatarDuracao } from '../core/utils.js';
import { speaker, vozes } from '../audio/index.js';
import { ehDialogo, separarFalante } from '../audio/export/plan.js';
import { ESTADOS_LEITOR, TextReader } from '../audio/reader.js';
import { criarRevisao, proximaRevisao, statusRevisao, tituloPadrao } from '../pdf/format.js';
import { settings } from '../services/settings.js';
import { extrairTextoLegendas } from '../text/subtitles.js';
import {
  contarPalavras,
  dividirParaLeitura,
  extrairFrases,
  extrairPalavras,
} from '../text/extract.js';
import {
  alternador,
  conectarSeletorVoz,
  conectarVelocidade,
  controleVelocidade,
  segmentado,
  seletorIdioma,
  seletorRevisao,
  seletorVoz,
  seloRevisao,
  valorSegmentado,
} from '../ui/components.js';
import {
  abrirKit,
  abrirKitEpub,
  alternadorTraducao,
  atualizarAlternadorTraducao,
  botoesExportacao,
  exportarEpubComBotao,
  exportarPdfComBotao,
  ligarAlternadorTraducao,
  salvarProgresso,
} from '../ui/exportActions.js';
import { abrirExportacaoMp3 } from '../ui/mp3Dialog.js';
import { htmlBotoesCaderno, ligarBotoesCaderno } from '../ui/cadernoAcoes.js';
import { confirmarSaidaSemSalvar } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { alternarMarcacaoTrecho } from '../study/resultado-estudo.js';

export class TextScreen {
  /**
   * @param {{material?: object, retomada?: object}} [parametros] material do tipo texto vindo
   *   da revisão e, opcionalmente, o estado de um progresso salvo (`js/study/progresso.js`)
   */
  constructor(parametros = {}) {
    const material = parametros.material || null;
    const preferenciasEstudo = material?.preferenciasEstudo || {};
    this.material = material;
    this.titulo = material?.titulo || '';
    this.texto = material?.texto || '';
    this.idioma = material?.idioma || settings.get('idiomaOrigem');
    this.idiomaDestino = material?.idiomaDestino || settings.get('idiomaDestino');
    this.traducoesAlinhadas = material?.traducaoAlinhada || [];
    this.textoTraducaoAlinhada = this.traducoesAlinhadas.join('\n');
    this.modo = material ? 'ouvir' : 'editar';
    this.fonte = material?.fonte || null;
    this.nivel = material?.nivel;
    this.marcacoesTexto = new Set(material?.marcacoesTexto || []);
    this.alteracoesPendentes = false;
    this.antesDeSair = (evento) => {
      if (!this.alteracoesPendentes) return;
      evento.preventDefault();
      evento.returnValue = '';
    };
    // Tradução que veio no PDF reaberto (reaproveitada enquanto o texto não mudar).
    this.traducaoSalva = material?.traducao
      ? { texto: material.texto, traducao: material.traducao }
      : null;
    this.dialogo = false;
    this.vozesDialogo = new Map();
    const capturas = parametros.retomada?.palavrasCapturadas || [];
    this.palavrasCapturadas = capturas.map((captura) => captura.palavra);
    this.contextosCapturados = capturas.map((captura) => captura.contexto);
    // Trecho em que a leitura parou, aplicado quando o leitor é montado.
    this.trechoInicial = parametros.retomada?.trechoAtual ?? null;
    this.selecaoVocabulario = null;
    this.statusCaptura = 'Selecione uma palavra ou expressão para guardar seu contexto.';
    this.velocidade = preferenciasEstudo.velocidade ?? settings.get('velocidadeFala');
    this.velocidadesEscada = preferenciasEstudo.velocidadesEscada || [0.7, 1, 1.3];
    this.eventos = criarEscopoEventos();
    this.seletorVoz = null;
    this.leitor = new TextReader(speaker, { aoMudar: (info) => this.aoMudarLeitor(info) });
    this.leitor.velocidade = this.velocidade;
    this.leitor.pausaEntreTrechosMs = preferenciasEstudo.pausaEntreFrasesMs ?? 0;
    this.leitor.repetirTrecho = preferenciasEstudo.repetirFrase ?? false;
    this.modoShadowing = preferenciasEstudo.modo === 'shadowing';
    this.leitor.pausaShadowing = this.modoShadowing;
    this.leitor.preparar = (trecho) => this.prepararTrecho(trecho);
    this.textoRevelado = false;
    this.indiceShadowing = 0;
    this.indiceLoopA = null;
    this.selecaoLoop = null;
    this.clozeSessao = null;
    this.indiceClozeOculto = null;
  }

  /** Em diálogos ("Anna: ..."), não lê o nome e usa uma voz diferente para cada pessoa. */
  prepararTrecho(trecho) {
    const fala = this.dialogo ? separarFalante(trecho.texto) : null;
    if (!fala) return { texto: trecho.texto };
    const chave = fala.falante.toLowerCase();
    if (!this.vozesDialogo.has(chave)) this.vozesDialogo.set(chave, this.vozesDialogo.size % 2);
    const principal = vozes.escolher(this.idioma);
    const segunda = vozes.listar(this.idioma).find((v) => v !== principal) || principal;
    const voz = this.vozesDialogo.get(chave) === 1 ? segunda : principal;
    return { texto: fala.fala, voz: voz || undefined };
  }

  montar(raiz) {
    this.raiz = raiz;
    window.addEventListener('beforeunload', this.antesDeSair);
    this.desenhar();
  }

  desmontar() {
    window.removeEventListener('beforeunload', this.antesDeSair);
    this.leitor.destruir();
    speaker.cancelar();
    this.eventos.limpar();
    this.seletorVoz?.destruir();
  }

  /** Chamada pelo roteador antes de sair por um link ou pelo botão "voltar". */
  podeSair() {
    return this.alteracoesPendentes ? confirmarSaidaSemSalvar() : true;
  }

  definirAlteracoesPendentes(pendentes) {
    this.alteracoesPendentes = Boolean(pendentes);
    const aviso = $('#avisoAlteracoesTexto', this.raiz);
    if (aviso) aviso.hidden = !this.alteracoesPendentes;
  }

  desenhar() {
    this.eventos.limpar();
    this.seletorVoz?.destruir();

    render(
      this.raiz,
      html`
        <section class="tela">
          <header class="criar__cabecalho">
            <p class="criar__etiqueta">Seu material</p>
            <h1 class="criar__titulo">Cole seu texto aqui</h1>
            <p class="criar__subtitulo">
              Digite, cole ou abra um texto. Depois ouça, pratique e baixe um PDF para revisar.
            </p>
          </header>
          <div class="cartao">
            ${
              this.fonte
                ? html`<p class="cartao__nota texto-pequeno">Fonte: <a href="${this.fonte.url}" target="_blank" rel="noopener">${this.fonte.nome} — ${this.fonte.titulo}</a> (${this.fonte.licenca})</p>`
                : ''
            }
            ${
              this.material?.revisao
                ? html`<p class="cartao__nota">
                  📄 ${this.material.titulo} · ${seloRevisao(statusRevisao(this.material.revisao))}
                </p>`
                : ''
            }
            <div class="abas" role="tablist">
              <button
                role="tab"
                class="abas__aba"
                id="abaEditar"
                aria-selected="${this.modo === 'editar'}"
              >
                ✏️ Editar
              </button>
              <button
                role="tab"
                class="abas__aba"
                id="abaOuvir"
                aria-selected="${this.modo === 'ouvir'}"
              >
                🎧 Ouvir
              </button>
            </div>
          </div>
          ${this.modo === 'editar' ? this.htmlEditor() : this.htmlLeitor()} ${this.htmlExportar()}
        </section>
      `
    );

    $('#abaEditar', this.raiz).addEventListener('click', () => this.trocarModo('editar'));
    $('#abaOuvir', this.raiz).addEventListener('click', () => this.trocarModo('ouvir'));
    if (this.modo === 'editar') this.ligarEditor();
    else this.ligarLeitor();
    this.ligarExportar();
  }

  trocarModo(modo) {
    if (modo === this.modo) return;
    if (modo === 'ouvir' && !this.texto.trim()) {
      toast.aviso('Digite ou cole um texto antes de ouvir.');
      $('#textoConteudo', this.raiz)?.focus();
      return;
    }
    this.leitor.parar();
    this.modo = modo;
    this.desenhar();
  }

  obterTraducaoAlinhada(total = dividirParaLeitura(this.texto, { idioma: this.idioma }).length) {
    if (!this.textoTraducaoAlinhada.trim()) return undefined;
    const linhas = this.textoTraducaoAlinhada
      .trimEnd()
      .split(/\r?\n/)
      .map((linha) => linha.trim());
    if (linhas.length !== total || !linhas.every(Boolean)) return undefined;
    return linhas;
  }

  // ------------------------------------------------------------------ Editor

  htmlEditor() {
    return html`
      <div class="cartao">
        <div class="grade-2 grade-2--compacta">
          <div class="campo">
            <label class="campo__rotulo" for="textoTitulo">Título</label>
            <input
              id="textoTitulo"
              class="input"
              maxlength="120"
              placeholder="Ex.: Viagem a Lisboa"
              value="${this.titulo}"
            />
          </div>
          ${seletorIdioma({ id: 'textoIdioma', valor: this.idioma, rotulo: 'Idioma do texto' })}
        </div>
        <div class="campo">
          <label class="campo__rotulo" for="textoConteudo">Texto</label>
          <textarea
            id="textoConteudo"
            class="input input--area"
            rows="12"
            placeholder="Cole aqui o texto que você quer ouvir e estudar…"
          >
${this.texto}</textarea
          >
          <p class="campo__ajuda" id="textoEstatisticas" aria-live="polite"></p>
        </div>
        <div class="grade-2 grade-2--compacta">
          ${seletorIdioma({
            id: 'textoIdiomaDestino',
            valor: this.idiomaDestino,
            rotulo: 'Idioma da tradução',
          })}
          <div class="campo">
            <label class="campo__rotulo" for="textoTraducaoAlinhada">Tradução alinhada</label>
            <textarea
              id="textoTraducaoAlinhada"
              class="input input--area"
              rows="6"
              placeholder="Uma tradução por frase, na mesma ordem do texto."
            >${this.textoTraducaoAlinhada}</textarea>
            <p class="campo__ajuda" id="textoTraducaoStatus" aria-live="polite"></p>
          </div>
        </div>
        <div class="acoes acoes--entre">
          <div class="acoes">
            <label class="btn btn--fantasma">
              📎 Abrir texto ou legenda
              <input
                type="file"
                id="textoArquivo"
                accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
                hidden
              />
            </label>
            <button type="button" class="btn btn--fantasma" id="btnLimpar">🧹 Limpar</button>
          </div>
          <button type="button" class="btn btn--primario btn--grande" id="btnIrOuvir">
            🎧 Ouvir texto
          </button>
        </div>
      </div>
    `;
  }

  ligarEditor() {
    const r = this.raiz;
    const area = $('#textoConteudo', r);
    const estatisticas = () => {
      const palavras = contarPalavras(this.texto);
      const frases = extrairFrases(this.texto, { removerDuplicadas: false }).length;
      const minutos = palavras / (150 * this.velocidade);
      $('#textoEstatisticas', r).textContent = palavras
        ? `${palavras} palavras · ${frases} frases · ≈ ${formatarDuracao(minutos * 60)} de leitura`
        : '';
    };
    const atualizarStatusTraducao = () => {
      const status = $('#textoTraducaoStatus', r);
      if (!this.textoTraducaoAlinhada.trim()) {
        status.textContent =
          'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.';
        return;
      }
      const linhas = this.textoTraducaoAlinhada.trimEnd().split(/\r?\n/);
      const total = dividirParaLeitura(this.texto, { idioma: this.idioma }).length;
      status.textContent =
        linhas.length === total && linhas.every((linha) => linha.trim())
          ? `${linhas.length} traduções alinhadas ao texto.`
          : `Informe exatamente ${total} linhas não vazias, uma por frase do texto.`;
    };
    area.addEventListener('input', () => {
      this.texto = area.value;
      this.marcacoesTexto.clear();
      this.traducoesAlinhadas = [];
      this.textoTraducaoAlinhada = '';
      $('#textoTraducaoAlinhada', r).value = '';
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
      estatisticas();
      atualizarStatusTraducao();
    });
    $('#textoTitulo', r).addEventListener('input', (e) => {
      this.titulo = e.target.value;
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
    });
    $('#textoIdioma', r).addEventListener('change', (e) => {
      this.idioma = e.target.value;
      settings.set('idiomaOrigem', this.idioma);
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
      atualizarAlternadorTraducao(r, this.idioma);
      atualizarStatusTraducao();
    });
    $('#textoIdiomaDestino', r).addEventListener('change', (e) => {
      this.idiomaDestino = e.target.value;
      settings.set('idiomaDestino', this.idiomaDestino);
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
    });
    $('#textoTraducaoAlinhada', r).addEventListener('input', (e) => {
      this.textoTraducaoAlinhada = e.target.value;
      this.traducoesAlinhadas = this.obterTraducaoAlinhada() || [];
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
      atualizarStatusTraducao();
    });
    $('#textoArquivo', r).addEventListener('change', async (e) => {
      const arquivo = e.target.files?.[0];
      if (!arquivo) return;
      const conteudo = await lerTextoDoArquivo(arquivo);
      try {
        this.texto = /\.(?:srt|vtt)$/i.test(arquivo.name)
          ? extrairTextoLegendas(conteudo)
          : conteudo;
      } catch (erro) {
        toast.erro(erro.message);
        return;
      }
      area.value = this.texto;
      this.marcacoesTexto.clear();
      this.traducoesAlinhadas = [];
      this.textoTraducaoAlinhada = '';
      $('#textoTraducaoAlinhada', r).value = '';
      this.definirAlteracoesPendentes(Boolean(this.texto.trim()));
      if (!this.titulo) {
        this.titulo = arquivo.name.replace(/\.[^.]+$/, '');
        $('#textoTitulo', r).value = this.titulo;
      }
      estatisticas();
    });
    $('#btnLimpar', r).addEventListener('click', () => {
      this.texto = '';
      this.marcacoesTexto.clear();
      this.definirAlteracoesPendentes(false);
      this.titulo = '';
      this.material = null;
      this.fonte = null;
      this.nivel = undefined;
      area.value = '';
      this.traducoesAlinhadas = [];
      this.textoTraducaoAlinhada = '';
      $('#textoTraducaoAlinhada', r).value = '';
      $('#textoTitulo', r).value = '';
      estatisticas();
      area.focus();
    });
    $('#btnIrOuvir', r).addEventListener('click', () => {
      speaker.desbloquear();
      this.trocarModo('ouvir');
    });
    estatisticas();
    atualizarStatusTraducao();
  }

  // ------------------------------------------------------------------ Leitor

  htmlLeitor() {
    const trechos = this.leitor.carregar(this.texto, { idioma: this.idioma });
    const traducoesAlinhadas = this.obterTraducaoAlinhada(trechos.length);
    this.dialogo = ehDialogo(this.texto);
    this.vozesDialogo = new Map();
    let cursor = 0;
    const partes = [];
    trechos.forEach((t, i) => {
      if (t.inicio > cursor) partes.push(this.texto.slice(cursor, t.inicio));
      const trecho = this.texto.slice(t.inicio, t.fim);
      const marcado = this.marcacoesTexto.has(i);
      partes.push(
        html`<span
          class="leitor__trecho ${marcado ? 'leitor__trecho--revisar' : ''}"
          data-trecho="${i}"
          role="button"
          tabindex="0"
          aria-label="Ouvir frase ${i + 1}${marcado ? ', marcada para revisar' : ''}: ${trecho}"
          >${trecho}</span
        >`
      );
      if (traducoesAlinhadas) {
        partes.push(html`<span class="leitor__traducao" data-traducao-trecho="${i}">
          <span>${traducoesAlinhadas[i]}</span>
          <button
            type="button"
            class="btn btn--fantasma btn--pequeno"
            data-ouvir-traducao="${i}"
            aria-label="Ouvir tradução da frase ${i + 1}"
            title="Ouvir tradução"
          >🔊</button>
        </span>`);
      }
      cursor = t.fim;
    });
    partes.push(this.texto.slice(cursor));

    return html`
      <div class="cartao leitor">
        <div class="grade-2 grade-2--compacta">
          ${seletorIdioma({ id: 'leitorIdioma', valor: this.idioma, rotulo: 'Idioma da leitura' })}
          ${seletorVoz({ id: 'leitorVoz' })}
          ${
            traducoesAlinhadas
              ? seletorIdioma({
                  id: 'leitorIdiomaDestino',
                  valor: this.idiomaDestino,
                  rotulo: 'Idioma da tradução',
                })
              : ''
          }
        </div>

        <div class="leitor__topo">
          <span id="leitorPosicao" class="estudo__contador">Frase 1 de ${trechos.length}</span>
          <span id="leitorEstado" class="selo selo--neutro">Pronto para ouvir</span>
        </div>
        <div class="barra"><div class="barra__preenchimento" id="leitorBarra"></div></div>

        <!-- Sem espaços em volta do conteúdo: o texto usa white-space: pre-wrap. -->
        <div class="leitor__texto" id="leitorTexto" tabindex="0" role="region"
          aria-controls="leitorPosicao leitorEstado leitorBarra"
          aria-label="Texto. Clique em uma frase para ouvir a partir dela.">${partes}</div>

        <div class="acoes leitor__revisao">
          <button
            type="button"
            class="btn btn--secundario"
            id="btnMarcarTrecho"
            aria-pressed="${this.marcacoesTexto.has(this.leitor.indice)}"
            ${trechos.length ? '' : html`disabled`}
          >
            ${
              this.marcacoesTexto.has(this.leitor.indice)
                ? 'Remover marcação para revisar'
                : 'Marcar frase para revisar'
            }
          </button>
        </div>
        <p class="campo__ajuda" id="marcacaoTrechoStatus" aria-live="polite">
          ${
            this.marcacoesTexto.size
              ? `${this.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
              : 'Marque a frase atual para destacá-la no PDF.'
          }
        </p>
        <div class="acoes leitor__revisao">
          <button type="button" class="btn btn--fantasma" id="btnClozeFrase">
            🧩 Treinar frase atual
          </button>
        </div>

        <div class="captura-vocabulario">
          <h3 class="secao__titulo">Guardar vocabulário com contexto</h3>
          <p class="texto-suave">
            Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e
            no PDF.
          </p>
          <div class="acoes">
            <button type="button" class="btn btn--secundario" id="btnCapturarPalavra" disabled>
              ➕ Adicionar seleção
            </button>
            <button
              type="button"
              class="btn btn--primario"
              id="btnEstudarCapturadas"
              ${this.palavrasCapturadas.length ? '' : html`hidden`}
            >
              Estudar palavras capturadas (${this.palavrasCapturadas.length})
            </button>
          </div>
          <p class="campo__ajuda" id="vocabCapturaStatus" aria-live="polite">
            ${this.statusCaptura}
          </p>
          <ol class="lista-itens" id="vocabCapturas">
            ${this.palavrasCapturadas.map(
              (palavra, i) => html`<li class="captura-vocabulario__item">
                <strong data-i18n-ignore>${palavra}</strong>
                <p class="texto-suave texto-pequeno" data-i18n-ignore>${this.contextosCapturados[i]}</p>
                <div class="acoes">
                  <a
                    class="btn btn--fantasma btn--pequeno"
                    href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(palavra)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >Dicionário</a>
                  <a
                    class="btn btn--fantasma btn--pequeno"
                    href="https://youglish.com/pronounce/${encodeURIComponent(palavra)}/english"
                    target="_blank"
                    rel="noopener noreferrer"
                  >YouGlish</a>
                  <button type="button" class="btn btn--secundario btn--pequeno" data-cloze="${i}">
                    Treinar cloze
                  </button>
                </div>
              </li>`
            )}
          </ol>
          <div class="cloze-pratica" id="clozePratica" hidden>
            <h4 class="secao__titulo">Complete a lacuna</h4>
            <p id="clozeFrase" class="cloze-pratica__frase" data-i18n-ignore></p>
            <div class="campo">
              <label class="campo__rotulo" for="clozeResposta">Sua resposta</label>
              <input id="clozeResposta" class="input" autocomplete="off" />
            </div>
            <div class="acoes">
              <button type="button" class="btn btn--fantasma" id="clozeOuvir">🔊 Ouvir frase</button>
              <button type="button" class="btn btn--secundario" id="clozeVerificar">Verificar</button>
              <button type="button" class="btn btn--fantasma" id="clozeRevelar">Revelar resposta</button>
              <button type="button" class="btn btn--fantasma" id="clozeFechar">Fechar exercício</button>
            </div>
            <p id="clozeFeedback" aria-live="polite"></p>
          </div>
        </div>

        <div class="controles" role="group" aria-label="Controles de leitura">
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnInicio"
            title="Voltar ao início"
            aria-label="Voltar ao início"
          >
            ⏮
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnFraseAnterior"
            title="Frase anterior (←)"
            aria-label="Frase anterior"
          >
            ◀
          </button>
          <button
            type="button"
            class="btn btn--primario btn--redondo btn--grande"
            id="btnTocar"
            title="Ouvir (Espaço)"
            aria-label="Ouvir"
          >
            ▶
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnFraseProxima"
            title="Próxima frase (→)"
            aria-label="Próxima frase"
          >
            ▶▶
          </button>
          <button
            type="button"
            class="btn btn--perigo-suave btn--redondo"
            id="btnParar"
            title="Parar (Esc)"
            aria-label="Parar"
          >
            ⏹
          </button>
        </div>

        <div class="acoes acoes--centro leitor__loop">
          <button type="button" class="btn btn--fantasma" id="btnLoopA">Marcar início A</button>
          <button type="button" class="btn btn--fantasma" id="btnLoopB">Marcar fim B</button>
          <button type="button" class="btn btn--fantasma" id="btnLoopSelecao" disabled>
            Repetir seleção A–B
          </button>
          <button type="button" class="btn btn--fantasma" id="btnLimparLoop" disabled>
            Desativar repetição A–B
          </button>
          <button type="button" class="btn btn--fantasma" id="btnEscadaVelocidade">
            Escada de velocidade · frase atual
          </button>
        </div>
        <p class="campo__ajuda" id="leitorLoopStatus" aria-live="polite">
          Selecione A e B para repetir um trecho.
        </p>

        <details class="mais-opcoes leitor__velocidades">
          <summary class="mais-opcoes__titulo">⚙️ Velocidade por etapa</summary>
          <div class="leitor__escada">
            ${['Primeira escuta', 'Segunda escuta', 'Terceira escuta'].map(
              (rotulo, indice) =>
                html`<label class="campo">
                <span class="campo__rotulo">${rotulo}</span>
                <select class="input" data-escada="${indice}">
                  ${[0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5].map(
                    (velocidade) =>
                      html`<option
                        value="${velocidade}"
                        ${velocidade === this.velocidadesEscada[indice] ? html`selected` : ''}
                      >${velocidade}×</option>`
                  )}
                </select>
              </label>`
            )}
          </div>
          <p class="campo__ajuda">A escada usa estas velocidades sem alterar a velocidade geral.</p>
        </details>

        <div class="estudo__ajustes">
          ${controleVelocidade({ id: 'leitorVelocidade', valor: this.velocidade })}
          ${segmentado({
            nome: 'leitorPausa',
            rotulo: 'Pausa entre frases',
            valor: this.leitor.pausaEntreTrechosMs,
            opcoes: [
              { valor: 0, rotulo: '0 s' },
              { valor: 1000, rotulo: '1 s' },
              { valor: 2500, rotulo: '2,5 s' },
              { valor: 5000, rotulo: '5 s' },
            ],
          })}
          ${alternador({
            id: 'leitorRepetir',
            rotulo: 'Repetir a frase atual',
            ajuda: 'Ótimo para treinar a pronúncia.',
            marcado: this.leitor.repetirTrecho,
          })}
          ${alternador({
            id: 'leitorShadowing',
            rotulo: 'Modo shadowing (ocultar texto)',
            ajuda: 'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.',
            marcado: this.modoShadowing,
          })}
          <button
            type="button"
            class="btn btn--secundario"
            id="btnRevelarTexto"
            ${this.modoShadowing ? '' : html`hidden`}
          >
            Mostrar texto
          </button>
        </div>
        <p class="atalhos" aria-hidden="true">
          <kbd>Espaço</kbd> ouvir/pausar · <kbd>←</kbd> <kbd>→</kbd> frase anterior/próxima ·
          <kbd>Esc</kbd> parar
        </p>
      </div>
    `;
  }

  ligarLeitor() {
    const r = this.raiz;
    const leitor = this.leitor;

    $('#leitorIdioma', r).addEventListener('change', (e) => {
      this.idioma = e.target.value;
      settings.set('idiomaOrigem', this.idioma);
      leitor.setIdioma(this.idioma);
      this.seletorVoz.atualizar();
      atualizarAlternadorTraducao(r, this.idioma);
    });
    $('#leitorIdiomaDestino', r)?.addEventListener('change', (e) => {
      this.idiomaDestino = e.target.value;
      settings.set('idiomaDestino', this.idiomaDestino);
      this.definirAlteracoesPendentes(true);
    });
    this.seletorVoz = conectarSeletorVoz(
      r,
      'leitorVoz',
      () => this.idioma,
      () => this.velocidade
    );

    $('#btnTocar', r).addEventListener('click', () => {
      speaker.desbloquear();
      leitor.alternar();
    });
    $('#btnInicio', r).addEventListener('click', () => leitor.reiniciar());
    $('#btnFraseAnterior', r).addEventListener('click', () => leitor.anterior());
    $('#btnFraseProxima', r).addEventListener('click', () => leitor.proximo());
    $('#btnParar', r).addEventListener('click', () => leitor.parar());
    $('#btnClozeFrase', r).addEventListener('click', () => this.abrirClozeFrase(leitor.indice));
    $('#btnMarcarTrecho', r).addEventListener('click', () => {
      const indice = leitor.indice;
      if (indice < 0 || indice >= leitor.total) return;
      const trecho = r.querySelector(`[data-trecho="${indice}"]`);
      const { marcacoes, marcado } = alternarMarcacaoTrecho(this.marcacoesTexto, indice);
      this.marcacoesTexto = marcacoes;
      this.definirAlteracoesPendentes(true);
      trecho?.classList.toggle('leitor__trecho--revisar', marcado);
      trecho?.setAttribute(
        'aria-label',
        `Ouvir frase ${indice + 1}${marcado ? ', marcada para revisar' : ''}: ${trecho.textContent}`
      );
      const botao = $('#btnMarcarTrecho', r);
      botao.setAttribute('aria-pressed', String(marcado));
      botao.textContent = marcado ? 'Remover marcação para revisar' : 'Marcar frase para revisar';
      $('#marcacaoTrechoStatus', r).textContent = this.marcacoesTexto.size
        ? `${this.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
        : 'Marque a frase atual para destacá-la no PDF.';
    });
    $('#btnLoopA', r).addEventListener('click', () => {
      this.indiceLoopA = leitor.indice;
      $('#leitorLoopStatus', r).textContent = `Início A marcado na frase ${leitor.indice + 1}.`;
      $('#btnLoopB', r).focus();
    });
    $('#btnLoopB', r).addEventListener('click', () => {
      if (this.indiceLoopA === null || !leitor.definirLoopAB(this.indiceLoopA, leitor.indice)) {
        $('#leitorLoopStatus', r).textContent =
          'Marque A antes de B; o fim precisa ser igual ou posterior ao início.';
        return;
      }
      $('#leitorLoopStatus', r).textContent =
        `Repetindo frases ${this.indiceLoopA + 1}–${leitor.indice + 1}. Use Escape ou desative para sair.`;
      $('#btnLimparLoop', r).disabled = false;
      leitor.tocar(this.indiceLoopA);
    });
    $('#btnLoopSelecao', r).addEventListener('click', () => {
      const selecao = this.obterSelecaoTextoLeitor() || this.selecaoLoop;
      if (!selecao || !leitor.definirLoopTexto(selecao.texto, selecao.indice)) {
        $('#leitorLoopStatus', r).textContent =
          'Selecione um trecho dentro do texto antes de ativar a repetição A–B.';
        return;
      }
      $('#leitorLoopStatus', r).textContent =
        'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.';
      $('#btnLimparLoop', r).disabled = false;
      leitor.tocar(selecao.indice);
    });
    $('#btnLimparLoop', r).addEventListener('click', () => {
      leitor.limparLoopAB();
      this.indiceLoopA = null;
      $('#btnLimparLoop', r).disabled = true;
      $('#leitorLoopStatus', r).textContent = 'Repetição A–B desativada.';
      leitor.pausar();
    });
    $('#btnEscadaVelocidade', r).addEventListener('click', () => {
      speaker.desbloquear();
      leitor.tocarEscada(leitor.indice, this.velocidadesEscada);
    });
    r.querySelectorAll('[data-escada]').forEach((seletor) =>
      seletor.addEventListener('change', () => {
        const indice = Number(seletor.dataset.escada);
        const velocidade = Number(seletor.value);
        if (indice < 0 || indice >= this.velocidadesEscada.length) return;
        if (!Number.isFinite(velocidade) || velocidade < 0.5 || velocidade > 1.5) return;
        this.velocidadesEscada[indice] = velocidade;
      })
    );
    const tocarTrecho = (alvo) => {
      const trecho = alvo.closest('[data-trecho]');
      if (!trecho) return;
      speaker.desbloquear();
      leitor.tocar(Number(trecho.dataset.trecho));
    };
    $('#leitorTexto', r).addEventListener('click', (e) => {
      const botaoTraducao = e.target.closest('[data-ouvir-traducao]');
      if (botaoTraducao) {
        const indice = Number(botaoTraducao.dataset.ouvirTraducao);
        const textoTraducao = this.obterTraducaoAlinhada()?.[indice];
        if (textoTraducao) {
          speaker.desbloquear();
          leitor.parar();
          void speaker.falar(textoTraducao, {
            idioma: this.idiomaDestino,
            velocidade: this.velocidade,
          });
        }
        return;
      }
      const trecho = e.target.closest('[data-trecho]');
      if (!trecho) return;
      tocarTrecho(trecho);
    });
    $('#leitorTexto', r).addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-trecho]')) {
        e.preventDefault();
        tocarTrecho(e.target);
      }
    });
    const atualizarSelecao = () => {
      this.selecaoLoop = this.obterSelecaoTextoLeitor();
      $('#btnLoopSelecao', r).disabled = !this.selecaoLoop;
      this.atualizarSelecaoVocabulario();
    };
    $('#leitorTexto', r).addEventListener('mouseup', atualizarSelecao);
    $('#leitorTexto', r).addEventListener('keyup', atualizarSelecao);
    this.eventos.on(document, 'selectionchange', atualizarSelecao);
    $('#btnCapturarPalavra', r).addEventListener('click', () => this.capturarPalavraSelecionada());
    $('#vocabCapturas', r).addEventListener('click', (e) => {
      const botao = e.target.closest('[data-cloze]');
      if (botao) this.abrirCloze(Number(botao.dataset.cloze));
    });
    $('#clozeOuvir', r).addEventListener('click', () => this.ouvirCloze());
    $('#clozeVerificar', r).addEventListener('click', () => this.verificarCloze());
    $('#clozeRevelar', r).addEventListener('click', () => this.revelarCloze());
    $('#clozeFechar', r).addEventListener('click', () => this.fecharCloze());
    $('#btnEstudarCapturadas', r).addEventListener('click', () => {
      navegar(ROTAS.PALAVRAS, {
        itens: [...this.palavrasCapturadas],
        contextos: [...this.contextosCapturados],
        idioma: this.idioma,
        texto: this.texto,
      });
    });

    conectarVelocidade(r, 'leitorVelocidade', (v) => {
      this.velocidade = v;
      settings.set('velocidadeFala', v);
      leitor.setVelocidade(v);
    });
    r.querySelectorAll('input[name="leitorPausa"]').forEach((input) =>
      input.addEventListener('change', () => {
        leitor.pausaEntreTrechosMs = Number(valorSegmentado(r, 'leitorPausa')) || 0;
      })
    );
    $('#leitorRepetir', r).addEventListener('change', (e) => {
      leitor.repetirTrecho = e.target.checked;
    });
    $('#leitorShadowing', r).addEventListener('change', (e) => {
      this.modoShadowing = e.target.checked;
      this.textoRevelado = false;
      this.indiceShadowing = leitor.indice;
      leitor.pausaShadowing = this.modoShadowing;
      this.atualizarVisibilidadeTexto();
    });
    $('#btnRevelarTexto', r).addEventListener('click', () => {
      this.textoRevelado = !this.textoRevelado;
      this.atualizarVisibilidadeTexto();
    });

    this.eventos.on(document, 'keydown', (e) => {
      if (
        e.target.closest?.('input, textarea, select, button') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      const acoes = {
        ' ': () => leitor.alternar(),
        ArrowRight: () => leitor.proximo(),
        ArrowLeft: () => leitor.anterior(),
        Escape: () => {
          if (leitor.loopAB || leitor.loopTexto) {
            leitor.limparLoopAB();
            this.indiceLoopA = null;
            $('#btnLimparLoop', r).disabled = true;
            $('#leitorLoopStatus', r).textContent = 'Repetição A–B desativada.';
            leitor.pausar();
          } else {
            leitor.parar();
          }
        },
      };
      if (acoes[e.key]) {
        e.preventDefault();
        acoes[e.key]();
      }
    });
    if (this.trechoInicial !== null) {
      leitor.irPara(this.trechoInicial);
      this.trechoInicial = null;
    }
    this.aoMudarLeitor({ estado: leitor.estado, indice: leitor.indice, total: leitor.total });
    this.destacarVocabulário();
  }

  obterSelecaoTextoLeitor() {
    const selecao = window.getSelection();
    const caixa = $('#leitorTexto', this.raiz);
    if (!selecao?.rangeCount || !caixa) return null;
    const range = selecao.getRangeAt(0);
    if (!caixa.contains(range.startContainer) || !caixa.contains(range.endContainer)) return null;

    const encontrarTrecho = (no) => {
      const elemento = no.nodeType === Node.ELEMENT_NODE ? no : no.parentElement;
      return elemento?.closest('[data-trecho]');
    };
    const inicioEl = encontrarTrecho(range.startContainer);
    const fimEl = encontrarTrecho(range.endContainer);
    if (!inicioEl || !fimEl) return null;

    const indiceInicio = Number(inicioEl.dataset.trecho);
    const indiceFim = Number(fimEl.dataset.trecho);
    if (
      !Number.isInteger(indiceInicio) ||
      !Number.isInteger(indiceFim) ||
      indiceInicio > indiceFim
    ) {
      return null;
    }

    const contarCaracteres = (elemento, no, deslocamento) => {
      const parcial = document.createRange();
      parcial.selectNodeContents(elemento);
      parcial.setEnd(no, deslocamento);
      return parcial.toString().length;
    };
    const inicio =
      this.leitor.trechos[indiceInicio].inicio +
      contarCaracteres(inicioEl, range.startContainer, range.startOffset);
    const fim =
      this.leitor.trechos[indiceFim].inicio +
      contarCaracteres(fimEl, range.endContainer, range.endOffset);
    const texto = this.texto.slice(inicio, fim).trim();
    if (!texto || fim <= inicio) return null;
    return { texto, indice: indiceInicio };
  }

  atualizarSelecaoVocabulario() {
    const selecao = window.getSelection();
    if (!selecao) return;
    if (selecao.isCollapsed || !selecao.rangeCount) {
      if (document.activeElement === $('#btnCapturarPalavra', this.raiz)) return;
      this.selecaoVocabulario = null;
      $('#btnCapturarPalavra', this.raiz).disabled = true;
      return;
    }

    const area = $('#leitorTexto', this.raiz);
    const range = selecao.getRangeAt(0);
    const elemento = (no) => (no.nodeType === Node.ELEMENT_NODE ? no : no.parentElement);
    const inicio = elemento(range.startContainer)?.closest('.leitor__trecho');
    const fim = elemento(range.endContainer)?.closest('.leitor__trecho');
    const textoSelecionado = selecao.toString().trim().replace(/\s+/g, ' ');
    const palavras = extrairPalavras(textoSelecionado, {
      idioma: this.idioma,
      ignorarComuns: false,
    });

    this.selecaoVocabulario =
      area.contains(range.startContainer) &&
      area.contains(range.endContainer) &&
      inicio &&
      inicio === fim &&
      palavras.length
        ? { palavra: textoSelecionado, contexto: inicio.textContent.trim() }
        : null;

    const botao = $('#btnCapturarPalavra', this.raiz);
    botao.disabled = !this.selecaoVocabulario;
    if (!this.selecaoVocabulario) {
      $('#vocabCapturaStatus', this.raiz).textContent =
        'Selecione uma palavra ou expressão dentro de uma frase.';
    } else {
      $('#vocabCapturaStatus', this.raiz).textContent =
        `Pronta para guardar: ${this.selecaoVocabulario.palavra}`;
    }
  }

  capturarPalavraSelecionada() {
    const selecao = this.selecaoVocabulario;
    if (!selecao) return;
    const duplicada = this.palavrasCapturadas.some(
      (palavra) =>
        palavra.toLocaleLowerCase(this.idioma) === selecao.palavra.toLocaleLowerCase(this.idioma)
    );
    if (duplicada) {
      this.statusCaptura = `${selecao.palavra} já foi capturada.`;
      $('#vocabCapturaStatus', this.raiz).textContent = this.statusCaptura;
      return;
    }

    this.palavrasCapturadas.push(selecao.palavra);
    this.contextosCapturados.push(selecao.contexto);
    this.statusCaptura = `${selecao.palavra} adicionada com a frase de origem.`;
    $('#vocabCapturaStatus', this.raiz).textContent = this.statusCaptura;
    this.selecaoVocabulario = null;
    this.atualizarCapturas();
    this.destacarVocabulário();
    const estudar = $('#btnEstudarCapturadas', this.raiz);
    estudar.hidden = false;
    estudar.textContent = `Estudar palavras capturadas (${this.palavrasCapturadas.length})`;
    $('#btnCapturarPalavra', this.raiz).disabled = true;
  }

  atualizarCapturas() {
    const lista = $('#vocabCapturas', this.raiz);
    render(
      lista,
      html`${this.palavrasCapturadas.map(
        (palavra, i) => html`<li class="captura-vocabulario__item">
          <strong data-i18n-ignore>${palavra}</strong>
          <p class="texto-suave texto-pequeno" data-i18n-ignore>${this.contextosCapturados[i]}</p>
          <div class="acoes">
            <a
              class="btn btn--fantasma btn--pequeno"
              href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(palavra)}"
              target="_blank"
              rel="noopener noreferrer"
            >Dicionário</a>
            <a
              class="btn btn--fantasma btn--pequeno"
              href="https://youglish.com/pronounce/${encodeURIComponent(palavra)}/english"
              target="_blank"
              rel="noopener noreferrer"
            >YouGlish</a>
            <button type="button" class="btn btn--secundario btn--pequeno" data-cloze="${i}">
              Treinar cloze
            </button>
          </div>
        </li>`
      )}`
    );
  }

  destacarVocabulário() {
    const area = $('#leitorTexto', this.raiz);
    if (!area || !this.palavrasCapturadas.length) return;
    const termos = this.palavrasCapturadas
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((termo) => termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const padrao = new RegExp(`(${termos.join('|')})`, 'giu');
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement.closest('mark')) nos.push(walker.currentNode);
    }
    for (const no of nos) {
      const texto = no.nodeValue;
      const fragmento = document.createDocumentFragment();
      let cursor = 0;
      for (const correspondencia of texto.matchAll(padrao)) {
        const indice = correspondencia.index;
        if (indice > cursor) fragmento.append(texto.slice(cursor, indice));
        const marca = document.createElement('mark');
        marca.className = 'leitor__vocabulario';
        marca.textContent = correspondencia[0];
        fragmento.append(marca);
        cursor = indice + correspondencia[0].length;
      }
      if (cursor) {
        if (cursor < texto.length) fragmento.append(texto.slice(cursor));
        no.replaceWith(fragmento);
      }
    }
  }

  abrirCloze(indice) {
    if (indice < 0 || indice >= this.palavrasCapturadas.length) return;
    const palavra = this.palavrasCapturadas[indice];
    const contexto = this.contextosCapturados[indice];
    this.prepararCloze(contexto, palavra);
  }

  abrirClozeFrase(indice) {
    const frase = this.leitor.trechos[indice]?.texto;
    if (!frase) {
      toast.aviso('Selecione uma frase válida para treinar.');
      return;
    }
    const palavrasPrincipais = extrairPalavras(frase, {
      idioma: this.idioma,
      ignorarComuns: true,
    });
    const palavras = palavrasPrincipais.length
      ? palavrasPrincipais
      : extrairPalavras(frase, { idioma: this.idioma, ignorarComuns: false });
    if (!palavras.length) {
      toast.aviso('Não há uma palavra adequada nesta frase para criar a lacuna.');
      return;
    }
    const resposta = palavras[Math.floor(Math.random() * palavras.length)];
    this.prepararCloze(frase, resposta, indice);
  }

  prepararCloze(frase, resposta, indiceOculto = null) {
    if (this.indiceClozeOculto !== null) {
      const anterior = $(`[data-trecho="${this.indiceClozeOculto}"]`, this.raiz);
      anterior?.classList.remove('leitor__trecho--cloze-oculto');
      anterior?.removeAttribute('aria-hidden');
      this.indiceClozeOculto = null;
    }
    const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const padrao = new RegExp(
      `(^|[^\\p{L}\\p{N}])${escaparRegex(resposta)}(?=$|[^\\p{L}\\p{N}])`,
      'iu'
    );
    const fraseComLacuna = frase.replace(padrao, (_, prefixo) => `${prefixo}＿＿＿`);
    if (fraseComLacuna === frase) {
      toast.aviso('Não foi possível ocultar a palavra selecionada nesta frase.');
      return;
    }
    this.clozeSessao = { frase, resposta };
    this.indiceClozeOculto = indiceOculto;
    if (indiceOculto !== null) {
      const trecho = $(`[data-trecho="${indiceOculto}"]`, this.raiz);
      trecho?.classList.add('leitor__trecho--cloze-oculto');
      trecho?.setAttribute('aria-hidden', 'true');
    }
    $('#clozeFrase', this.raiz).textContent = fraseComLacuna;
    $('#clozeResposta', this.raiz).value = '';
    $('#clozeFeedback', this.raiz).textContent = '';
    $('#clozePratica', this.raiz).hidden = false;
    $('#clozeResposta', this.raiz).focus();
  }

  async ouvirCloze() {
    if (!this.clozeSessao) return;
    const sucesso = await speaker.falar(this.clozeSessao.frase, {
      idioma: this.idioma,
    });
    if (!sucesso) toast.aviso('Não foi possível reproduzir a frase neste dispositivo.');
  }

  verificarCloze() {
    if (!this.clozeSessao) return;
    const limpar = (valor) =>
      valor
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLocaleLowerCase(this.idioma)
        .trim();
    const resposta = limpar($('#clozeResposta', this.raiz).value);
    const esperada = limpar(this.clozeSessao.resposta);
    $('#clozeFeedback', this.raiz).textContent =
      resposta === esperada
        ? 'Correto!'
        : resposta
          ? 'Ainda não. Tente de novo ou revele a resposta.'
          : 'Digite uma resposta antes de verificar.';
  }

  revelarCloze() {
    if (!this.clozeSessao) return;
    $('#clozeFeedback', this.raiz).textContent = `Resposta: ${this.clozeSessao.resposta}`;
  }

  fecharCloze() {
    if (this.indiceClozeOculto !== null) {
      const trecho = $(`[data-trecho="${this.indiceClozeOculto}"]`, this.raiz);
      trecho?.classList.remove('leitor__trecho--cloze-oculto');
      trecho?.removeAttribute('aria-hidden');
    }
    this.clozeSessao = null;
    this.indiceClozeOculto = null;
    $('#clozePratica', this.raiz).hidden = true;
    $('#btnClozeFrase', this.raiz).focus();
  }

  aoMudarLeitor({ estado, indice, total, velocidadeTemporaria }) {
    const r = this.raiz;
    if (!r || this.modo !== 'ouvir') return;
    const botao = $('#btnTocar', r);
    if (!botao) return;

    r.querySelectorAll('.leitor__trecho--atual').forEach((el) =>
      el.classList.remove('leitor__trecho--atual')
    );
    const atual = r.querySelector(`[data-trecho="${indice}"]`);
    if (atual && estado !== ESTADOS_LEITOR.PARADO) {
      atual.classList.add('leitor__trecho--atual');
      const caixa = $('#leitorTexto', r);
      const topo = atual.offsetTop - caixa.offsetTop;
      if (topo < caixa.scrollTop || topo > caixa.scrollTop + caixa.clientHeight - 40) {
        caixa.scrollTo({ top: Math.max(0, topo - caixa.clientHeight / 3), behavior: 'smooth' });
      }
    }
    r.querySelectorAll('[data-traducao-trecho]').forEach((el) => {
      const ativa =
        Number(el.dataset.traducaoTrecho) === indice && estado !== ESTADOS_LEITOR.PARADO;
      el.classList.toggle('leitor__traducao--atual', ativa);
      if (ativa) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });

    const tocando = estado === ESTADOS_LEITOR.TOCANDO;
    if (indice >= 0) {
      const trechoAtivo = r.querySelector(`[data-trecho="${indice}"]`);
      trechoAtivo?.setAttribute('aria-current', 'true');
      r.querySelectorAll('[data-trecho]').forEach((trecho) => {
        if (trecho !== trechoAtivo) trecho.removeAttribute('aria-current');
      });
      const marcado = this.marcacoesTexto.has(indice);
      const botaoRevisao = $('#btnMarcarTrecho', r);
      if (botaoRevisao) {
        botaoRevisao.disabled = indice >= total;
        botaoRevisao.setAttribute('aria-pressed', String(marcado));
        botaoRevisao.textContent = marcado
          ? 'Remover marcação para revisar'
          : 'Marcar frase para revisar';
      }
    }
    if (this.modoShadowing && this.indiceShadowing !== indice) {
      this.indiceShadowing = indice;
      this.textoRevelado = false;
    }
    this.atualizarVisibilidadeTexto();
    botao.textContent = tocando ? '⏸' : '▶';
    botao.setAttribute('aria-label', tocando ? 'Pausar' : 'Ouvir');
    $('#leitorPosicao', r).textContent = `Frase ${Math.min(indice + 1, total || 1)} de ${total}`;
    $('#leitorBarra', r).style.width = total
      ? `${((estado === ESTADOS_LEITOR.CONCLUIDO ? total : indice) / total) * 100}%`
      : '0';

    const selo = $('#leitorEstado', r);
    if ($('#leitorLoopStatus', r) && this.leitor.loopAB) {
      $('#leitorLoopStatus', r).textContent =
        `Repetindo frases ${this.leitor.loopAB.inicio + 1}–${this.leitor.loopAB.fim + 1}. Use Escape ou desative para sair.`;
    }
    const rotulos = {
      [ESTADOS_LEITOR.PARADO]: ['Pronto para ouvir', 'selo--neutro'],
      [ESTADOS_LEITOR.TOCANDO]: ['Lendo…', 'selo--sucesso'],
      [ESTADOS_LEITOR.PAUSADO]: ['Pausado', 'selo--aviso'],
      [ESTADOS_LEITOR.CONCLUIDO]: ['Leitura concluída', 'selo--sucesso'],
      [ESTADOS_LEITOR.ERRO]: ['Não foi possível reproduzir o áudio', 'selo--perigo'],
    };
    const [texto, classe] = rotulos[estado];
    selo.textContent = velocidadeTemporaria ? `Escada · ${velocidadeTemporaria}×` : texto;
    selo.className = `selo ${classe}`;

    if (estado === ESTADOS_LEITOR.CONCLUIDO) this.aoConcluirLeitura();
    if (estado === ESTADOS_LEITOR.ERRO) {
      toast.erro(
        'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.'
      );
    }
  }

  atualizarVisibilidadeTexto() {
    const texto = $('#leitorTexto', this.raiz);
    const botao = $('#btnRevelarTexto', this.raiz);
    if (!texto || !botao) return;
    const oculto = this.modoShadowing && !this.textoRevelado;
    texto.classList.toggle('leitor__texto--oculto', oculto);
    botao.hidden = !this.modoShadowing;
    botao.textContent = this.textoRevelado ? 'Ocultar texto' : 'Mostrar texto';
  }

  aoConcluirLeitura() {
    if (this.material?.revisao && !this.revisaoAvancada) {
      this.revisaoAvancada = true;
      this.material = { ...this.material, revisao: proximaRevisao(this.material.revisao) };
      this.definirAlteracoesPendentes(true);
      toast.sucesso(
        `Leitura concluída. Ao baixar um novo PDF, a próxima revisão será ${formatarDataBR(this.material.revisao.revisarEm)}.`
      );
    }
  }

  // ---------------------------------------------------------------- Exportar

  htmlExportar() {
    return html`
      <div class="cartao">
        <h3 class="secao__titulo">Exportar para estudar depois</h3>
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesTexto"
          role="status"
          ${this.alteracoesPendentes ? '' : html`hidden`}
        >
          Há alterações apenas nesta página. Baixe um novo PDF para preservá-las; se sair sem
          exportar, elas serão perdidas.
        </p>
        <p class="texto-suave">
          Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
          textos entre visitas.
        </p>
        <div class="grade-2 grade-2--compacta">
          ${seletorRevisao({
            id: 'textoRevisao',
            etapaSugerida: this.material?.revisao?.etapa ?? 0,
          })}
        </div>
        ${alternadorTraducao(this.idioma)}
        ${botoesExportacao('btnExportarTexto')}
        ${htmlBotoesCaderno()}
        <p class="campo__ajuda">
          O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
        </p>
        <div class="separador"></div>
        <p class="texto-suave">Transforme este texto em flashcards:</p>
        <div class="acoes">
          <button type="button" class="btn btn--secundario" id="btnEstudarPalavras">
            📖 Estudar as palavras
          </button>
          <button type="button" class="btn btn--secundario" id="btnEstudarFrases">
            💬 Estudar as frases
          </button>
        </div>
      </div>
    `;
  }

  ligarExportar() {
    const r = this.raiz;
    const exigirTexto = () => {
      if (this.texto.trim()) return true;
      toast.aviso('Digite ou cole um texto primeiro.');
      return false;
    };

    ligarAlternadorTraducao(r);
    // Tradução já feita para este mesmo texto (PDF reaberto ou exportado agora): reaproveita.
    const lembrarTraducao = (resultado) => {
      if (!resultado?.pacote) return;
      if (resultado.pacote.traducao) {
        this.traducaoSalva = { texto: resultado.pacote.texto, traducao: resultado.pacote.traducao };
      }
      this.traducoesAlinhadas = resultado.pacote.traducaoAlinhada || [];
      this.textoTraducaoAlinhada = this.traducoesAlinhadas.join('\n');
      this.material = resultado.pacote;
      this.definirAlteracoesPendentes(false);
    };

    const dadosExportacao = () => {
      const dias = Number($('#textoRevisao', r).value);
      const anterior = this.material?.revisao;
      return {
        tipo: TIPOS.TEXTO,
        titulo: this.titulo.trim() || tituloPadrao(TIPOS.TEXTO),
        idioma: this.idioma,
        idiomaDestino: this.idiomaDestino,
        idiomaInterface: settings.get('idiomaInterface'),
        texto: this.texto,
        id: this.material?.id,
        fonte: this.fonte,
        nivel: this.nivel,
        marcacoesTexto: [...this.marcacoesTexto],
        traducaoAlinhada: this.obterTraducaoAlinhada(),
        preferenciasEstudo: {
          modo: this.modoShadowing ? 'shadowing' : 'leitura',
          velocidade: this.velocidade,
          velocidadesEscada: [...this.velocidadesEscada],
          pausaEntreFrasesMs: this.leitor.pausaEntreTrechosMs,
          repetirFrase: this.leitor.repetirTrecho,
        },
        traducao:
          this.traducaoSalva?.texto === this.texto ? this.traducaoSalva.traducao : undefined,
        revisao: dias
          ? criarRevisao({
              etapa: anterior?.etapa ?? 0,
              intervaloDias: dias,
              historico: anterior?.historico,
            })
          : null,
      };
    };

    $('#btnSalvarProgresso', r).addEventListener('click', () => {
      if (!exigirTexto()) return;
      const salvo = salvarProgresso(dadosExportacao(), {
        // O leitor só corresponde ao texto atual no modo de leitura.
        ...(this.modo === 'ouvir' && this.leitor.total ? { trechoAtual: this.leitor.indice } : {}),
        ...(this.palavrasCapturadas.length
          ? {
              palavrasCapturadas: this.palavrasCapturadas.map((palavra, i) => ({
                palavra,
                contexto: (this.contextosCapturados[i] || '').slice(0, 500),
              })),
            }
          : {}),
      });
      if (!salvo) return;
      this.material = salvo.material;
      this.definirAlteracoesPendentes(false);
    });
    $('#btnExportarMp3', r).addEventListener('click', () => {
      if (exigirTexto()) abrirExportacaoMp3(dadosExportacao());
    });
    // Caderno (P5a e P5c): o texto atual vira uma lição.
    ligarBotoesCaderno(r, () => (exigirTexto() ? dadosExportacao() : null));
    $('#btnKit', r).addEventListener('click', () => {
      if (exigirTexto()) abrirKit(dadosExportacao(), { aoGerarPdf: lembrarTraducao });
    });
    $('#btnKitEpub', r).addEventListener('click', () => {
      if (exigirTexto()) abrirKitEpub(dadosExportacao(), { aoGerarEpub: lembrarTraducao });
    });
    $('#btnExportarEpub', r).addEventListener('click', async (e) => {
      if (exigirTexto())
        lembrarTraducao(await exportarEpubComBotao(e.currentTarget, dadosExportacao()));
    });
    $('#btnExportarTexto', r).addEventListener('click', async (e) => {
      if (exigirTexto())
        lembrarTraducao(await exportarPdfComBotao(e.currentTarget, dadosExportacao()));
    });

    const estudar = (tipo) => {
      if (!exigirTexto()) return;
      const opcoes = { idioma: this.idioma };
      const itens =
        tipo === TIPOS.FRASES
          ? extrairFrases(this.texto, opcoes)
          : extrairPalavras(this.texto, {
              ...opcoes,
              ignorarComuns: settings.get('ignorarComuns'),
            });
      if (!itens.length) {
        toast.aviso(`Nenhuma ${tipo === TIPOS.FRASES ? 'frase' : 'palavra'} encontrada no texto.`);
        return;
      }
      navegar(tipo === TIPOS.FRASES ? ROTAS.FRASES : ROTAS.PALAVRAS, {
        itens,
        idioma: this.idioma,
        texto: this.texto,
      });
    };
    $('#btnEstudarPalavras', r).addEventListener('click', () => estudar(TIPOS.PALAVRAS));
    $('#btnEstudarFrases', r).addEventListener('click', () => estudar(TIPOS.FRASES));
  }
}
