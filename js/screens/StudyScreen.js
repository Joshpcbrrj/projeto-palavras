/**
 * Estudo com flashcards (palavras ou frases), em quatro etapas:
 * 1. texto de origem → 2. configuração → 3. estudo → 4. resultado/exportação.
 *
 * Também recebe itens prontos vindos da tela "Revisar arquivo" ou "Texto".
 */

import { IDIOMAS, LIMITES, TEMPO_MAXIMO, TEMPO_MINIMO, TIPOS, nomeTipo } from '../config.js';
import {
  $,
  baixarArquivo,
  criarEscopoEventos,
  html,
  lerTextoDoArquivo,
  render,
} from '../core/dom.js';
import { ROTAS, navegar } from '../core/nav.js';
import {
  amostra,
  embaralhar,
  esperar,
  formatarDataBR,
  formatarDuracao,
  limitar,
  slug,
  dataISO,
} from '../core/utils.js';
import { speaker } from '../audio/index.js';
import { criarRevisao, proximaRevisao, statusRevisao, tituloPadrao } from '../pdf/format.js';
import { traduzir } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { ESTADOS_SESSAO, StudySession } from '../study/session.js';
import { extrairFrases, extrairPalavras } from '../text/extract.js';
import { extrairTextoLegendas } from '../text/subtitles.js';
import {
  alternador,
  cabecalhoTela,
  conectarSeletorVoz,
  conectarVelocidade,
  controleVelocidade,
  etapas,
  segmentado,
  seletorIdioma,
  seletorRevisao,
  seletorVoz,
  seloRevisao,
  valorSegmentado,
} from '../ui/components.js';
import { traducoesConhecidas } from '../services/export.js';
import { gerarTsvAnki } from '../services/tsv.js';
import {
  abrirKit,
  abrirKitEpub,
  alternadorTraducao,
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

const ETAPAS = ['Material', 'Configurar', 'Estudar', 'Resultado'];

const EXEMPLOS = {
  [TIPOS.PALAVRAS]: 'apple\nbridge\ncurious\nmorning\njourney',
  [TIPOS.FRASES]:
    'Good morning! How are you today? I would like a cup of coffee, please. Where is the train station? Thank you very much for your help.',
};

export class StudyScreen {
  /**
   * @param {'palavras'|'frases'} tipo
   * @param {object} [parametros]
   * @param {string[]} [parametros.itens] itens prontos para estudar
   * @param {object} [parametros.material] pacote de origem (para manter id e revisão)
   * @param {string} [parametros.texto] texto para preencher a primeira etapa
   * @param {Map<string, string>} [parametros.conhecidas] traduções já existentes (PDFs combinados)
   * @param {object} [parametros.retomada] sessão de um progresso salvo (`js/study/progresso.js`)
   */
  constructor(tipo, parametros = {}) {
    this.tipo = tipo;
    this.material = parametros.material || null;
    const preferenciasEstudo = this.material?.preferenciasEstudo || {};
    this.conhecidas = parametros.conhecidas || new Map();
    this.texto = parametros.texto || '';
    this.escutaAtiva =
      tipo === TIPOS.FRASES &&
      (Boolean(parametros.escutaAtiva) ||
        ['escuta-ativa', 'shadowing'].includes(preferenciasEstudo.modo));
    this.shadowingEscuta = this.escutaAtiva && preferenciasEstudo.modo === 'shadowing';
    this.modoDitado = tipo === TIPOS.FRASES && preferenciasEstudo.modo === 'ditado';
    this.modoQuiz = tipo === TIPOS.PALAVRAS && preferenciasEstudo.modo === 'quiz';
    this.direcaoQuiz = preferenciasEstudo.direcaoQuiz || 'palavra-significado';
    this.ditadoResolvido = false;
    this.quizResolvido = false;
    this.quizOpcoes = [];
    this.marcacoesEscuta = new Map();
    this.escutaProntaParaRevelar = false;
    this.escutaRevelada = false;
    this.alteracoesPendentes = false;
    this.antesDeSair = (evento) => {
      if (!this.alteracoesPendentes) return;
      evento.preventDefault();
      evento.returnValue = '';
    };
    this.controleEscuta = null;
    this.itensDisponiveis = parametros.itens?.length ? [...parametros.itens] : [];
    this.etapa = this.itensDisponiveis.length ? 1 : 0;

    const prefs = settings.carregar();
    this.config = {
      idioma: this.material?.idioma || parametros.idioma || prefs.idiomaOrigem,
      audioAutomatico: preferenciasEstudo.audioAutomatico ?? prefs.audioAutomatico,
      repeticoes: preferenciasEstudo.repeticoes ?? prefs.repeticoes,
      pausaRepeticaoMs: preferenciasEstudo.pausaRepeticaoMs ?? 450,
      velocidade: preferenciasEstudo.velocidade ?? prefs.velocidadeFala,
      tempo: preferenciasEstudo.pausaEntreItensSegundos ?? settings.getTempo(tipo),
      quantidade: 0,
      embaralhar: prefs.embaralhar,
    };
    this.titulo = this.material?.titulo || '';
    // Sessão interrompida de um progresso salvo: pode continuar do item em que parou.
    this.retomada =
      parametros.retomada?.itens?.length && !parametros.retomada.concluida
        ? parametros.retomada
        : null;
    this.sessao = null;
    this.avisoVozExibido = false;
    this.eventos = criarEscopoEventos();
    this.seletorVoz = null;
    const itensComContextos = Array.isArray(parametros.itens) ? parametros.itens : [];
    const contextos =
      Array.isArray(parametros.contextos) &&
      parametros.contextos.length === itensComContextos.length
        ? parametros.contextos
        : [];
    this.contextosPorItem = new Map(
      itensComContextos.flatMap((item, indice) =>
        contextos[indice] ? [[item, contextos[indice]]] : []
      )
    );
    const itensMetadados = itensComContextos.length
      ? itensComContextos
      : this.material?.itens || [];
    const associarMetadados = (valores) =>
      new Map(
        itensMetadados.flatMap((item, indice) => (valores[indice] ? [[item, valores[indice]]] : []))
      );
    this.significadosPorItem = associarMetadados(
      parametros.significados || this.material?.significados || []
    );
    this.notasPorItem = associarMetadados(parametros.notas || this.material?.notas || []);
    this.progressoPorItem = associarMetadados(
      parametros.progresso || this.material?.progresso || []
    );
    this.favoritosPorItem = new Set(
      (this.material?.itens || []).filter((item, indice) => this.material.favoritos?.[indice])
    );
  }

  get nome() {
    return nomeTipo(this.tipo);
  }

  get nomeSingular() {
    return nomeTipo(this.tipo, { plural: false });
  }

  quizDisponivel() {
    return (
      this.tipo === TIPOS.PALAVRAS &&
      new Set(
        this.itensDisponiveis
          .map((item) => this.significadosPorItem.get(item)?.trim())
          .filter(Boolean)
      ).size >= 2
    );
  }

  criarOpcoesQuiz(item) {
    const registros = this.itensDisponiveis
      .map((palavra) => ({ palavra, significado: this.significadosPorItem.get(palavra)?.trim() }))
      .filter((registro) => registro.significado);
    const significadoCorreto = this.significadosPorItem.get(item)?.trim();
    if (!significadoCorreto) return [];

    const corretas =
      this.direcaoQuiz === 'palavra-significado'
        ? [{ valor: significadoCorreto, rotulo: significadoCorreto, correta: true }]
        : [{ valor: item, rotulo: item, correta: true }];
    const distratores =
      this.direcaoQuiz === 'palavra-significado'
        ? [
            ...new Set(
              registros
                .map((registro) => registro.significado)
                .filter((significado) => significado !== significadoCorreto)
            ),
          ].map((significado) => ({ valor: significado, rotulo: significado, correta: false }))
        : registros
            .filter((registro) => registro.significado !== significadoCorreto)
            .map((registro) => ({
              valor: registro.palavra,
              rotulo: registro.palavra,
              correta: false,
            }));

    return embaralhar([...corretas, ...distratores]).slice(0, 4);
  }

  extrair(texto) {
    const opcoes = { idioma: this.config.idioma };
    return this.tipo === TIPOS.FRASES
      ? extrairFrases(texto, opcoes)
      : extrairPalavras(texto, { ...opcoes, ignorarComuns: false });
  }

  montar(raiz) {
    this.raiz = raiz;
    window.addEventListener('beforeunload', this.antesDeSair);
    this.desenhar();
  }

  desmontar() {
    window.removeEventListener('beforeunload', this.antesDeSair);
    this.controleEscuta?.abort();
    this.sessao?.encerrar();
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
    this.raiz?.querySelectorAll('#avisoAlteracoesEstudo').forEach((aviso) => {
      aviso.hidden = !this.alteracoesPendentes;
    });
  }

  desenhar() {
    this.eventos.limpar();
    this.seletorVoz?.destruir();
    this.seletorVoz = null;

    const conteudo = [this.htmlTexto, this.htmlConfiguracao, this.htmlEstudo, this.htmlResultado][
      this.etapa
    ].call(this);
    const subtitulo =
      this.tipo === TIPOS.FRASES
        ? 'Pratique frases completas ouvindo a pronúncia de cada uma.'
        : 'Pratique palavras em flashcards com pronúncia.';
    render(
      this.raiz,
      html`
        <section class="tela">
          <div class="cartao">
            ${cabecalhoTela({
              icone: this.tipo === TIPOS.FRASES ? '💬' : '📖',
              titulo: `Estudar ${this.nome}`,
              subtitulo,
            })}
            ${etapas(ETAPAS, this.etapa)}
          </div>
          ${conteudo}
        </section>
      `
    );
    [this.ligarTexto, this.ligarConfiguracao, this.ligarEstudo, this.ligarResultado][
      this.etapa
    ].call(this);
  }

  irPara(etapa) {
    this.etapa = etapa;
    this.desenhar();
  }

  // ---------------------------------------------------------------- Etapa 1: texto

  htmlTexto() {
    return html`
      <div class="cartao">
        <div class="campo">
          <label class="campo__rotulo" for="textoEntrada">
            ${this.tipo === TIPOS.PALAVRAS ? 'Cole suas palavras soltas' : 'Cole um texto com frases'}
          </label>
          <textarea
            id="textoEntrada"
            class="input input--area"
            rows="10"
            placeholder="${
              this.tipo === TIPOS.FRASES
                ? 'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.'
                : 'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.'
            }"
          >
${this.texto}</textarea
          >
          <p class="campo__ajuda" id="contagemItens" aria-live="polite"></p>
        </div>
        <div class="acoes acoes--entre">
          <div class="acoes">
            <label class="btn btn--fantasma">
              📎 Abrir arquivo .txt
              <input
                type="file"
                id="arquivoTexto"
                accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
                hidden
              />
            </label>
            <button type="button" class="btn btn--fantasma" id="btnExemplo">✨ Usar exemplo</button>
          </div>
          <button type="button" class="btn btn--primario btn--grande" id="btnContinuar" disabled>
            Continuar →
          </button>
        </div>
        <p class="texto-suave texto-pequeno">
          Tem um PDF exportado pelo app? Use <a href="#/${ROTAS.REVISAR}">Revisar arquivo</a> para
          retomar o estudo.
        </p>
      </div>
    `;
  }

  ligarTexto() {
    const area = $('#textoEntrada', this.raiz);
    const contagem = $('#contagemItens', this.raiz);
    const continuar = $('#btnContinuar', this.raiz);

    const atualizar = () => {
      this.texto = area.value;
      const total = this.extrair(this.texto).length;
      continuar.disabled = total === 0;
      contagem.textContent = this.texto.trim()
        ? total
          ? `${total} ${total === 1 ? this.nomeSingular : this.nome} encontrada(s), sem repetições.`
          : `Nenhuma ${this.nomeSingular} encontrada.`
        : '';
    };
    let espera;
    area.addEventListener('input', () => {
      clearTimeout(espera);
      espera = setTimeout(atualizar, 150);
    });
    atualizar();
    area.focus();

    $('#btnExemplo', this.raiz).addEventListener('click', () => {
      area.value = EXEMPLOS[this.tipo];
      this.config.idioma = 'en-US';
      atualizar();
    });

    $('#arquivoTexto', this.raiz).addEventListener('change', async (e) => {
      const arquivo = e.target.files?.[0];
      if (!arquivo) return;
      const conteudo = await lerTextoDoArquivo(arquivo);
      try {
        area.value = /\.(?:srt|vtt)$/i.test(arquivo.name)
          ? extrairTextoLegendas(conteudo)
          : conteudo;
      } catch (erro) {
        toast.erro(erro.message);
        return;
      }
      atualizar();
    });

    continuar.addEventListener('click', () => {
      this.itensDisponiveis = this.extrair(this.texto);
      if (!this.itensDisponiveis.length) return;
      this.config.quantidade = 0;
      this.irPara(1);
    });
  }

  // ---------------------------------------------------------- Etapa 2: configuração

  htmlConfiguracao() {
    const total = this.itensDisponiveis.length;
    const padrao = Math.min(total, LIMITES[this.tipo]);
    if (!this.config.quantidade || this.config.quantidade > total) this.config.quantidade = padrao;
    const c = this.config;

    return html`
      ${this.material ? this.htmlOrigemMaterial() : ''}
      <div class="cartao">
        <div class="grade-2 grade-2--compacta">
          ${seletorIdioma({ id: 'cfgIdioma', valor: c.idioma })}
          <div class="campo">
            <label class="campo__rotulo" for="cfgQuantidade"
              >Quantidade: <strong id="cfgQuantidadeValor">${c.quantidade}</strong> de
              ${total}</label
            >
            <input
              type="range"
              id="cfgQuantidade"
              class="faixa"
              min="1"
              max="${total}"
              step="1"
              value="${c.quantidade}"
              ${total === 1 ? html`disabled` : ''}
            />
          </div>
        </div>
        <div class="resumo-sessao" id="resumoSessao"></div>
        ${
          this.tipo === TIPOS.FRASES
            ? html`<div class="campo">
              ${alternador({
                id: 'cfgEscutaAtiva',
                rotulo: 'Escuta ativa',
                ajuda: 'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.',
                marcado: this.escutaAtiva,
              })}
              ${
                this.escutaAtiva
                  ? alternador({
                      id: 'cfgShadowing',
                      rotulo: 'Modo shadowing',
                      ajuda:
                        'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.',
                      marcado: this.shadowingEscuta,
                    })
                  : ''
              }
              ${alternador({
                id: 'cfgDitado',
                rotulo: 'Modo ditado',
                ajuda: 'Ouça a frase, digite o que entendeu e compare com o original.',
                marcado: this.modoDitado,
              })}
            </div>`
            : ''
        }
        ${
          this.tipo === TIPOS.PALAVRAS
            ? html`<div class="campo">
              ${alternador({
                id: 'cfgQuiz',
                rotulo: 'Quiz de reconhecimento',
                ajuda: this.quizDisponivel()
                  ? 'Use os significados do arquivo; serão exibidas até quatro opções.'
                  : 'Para usar o quiz, adicione significados a pelo menos duas palavras.',
                marcado: this.modoQuiz,
              })}
              ${
                this.modoQuiz
                  ? segmentado({
                      nome: 'cfgDirecaoQuiz',
                      rotulo: 'Direção do quiz',
                      valor: this.direcaoQuiz,
                      opcoes: [
                        { valor: 'palavra-significado', rotulo: 'Palavra → significado' },
                        { valor: 'significado-palavra', rotulo: 'Significado → palavra' },
                      ],
                    })
                  : ''
              }
            </div>`
            : ''
        }
        <details class="mais-opcoes">
          <summary class="mais-opcoes__titulo">
            ⚙️ Mais opções
            <span class="texto-suave texto-pequeno">voz, repetição, velocidade, pausa e ordem</span>
          </summary>
          <div class="grade-2">
        <div>
          <h3 class="secao__titulo">🔊 Áudio</h3>
          ${seletorVoz({ id: 'cfgVoz' })}
          ${alternador({
            id: 'cfgAudio',
            rotulo: `Falar cada ${this.nomeSingular} automaticamente`,
            ajuda: 'Você também pode ouvir a qualquer momento pelo botão 🔊.',
            marcado: c.audioAutomatico,
          })}
          ${segmentado({
            nome: 'cfgRepeticoes',
            rotulo: 'Repetir a pronúncia',
            valor: c.repeticoes,
            opcoes: [
              { valor: 1, rotulo: '1×' },
              { valor: 2, rotulo: '2×' },
              { valor: 3, rotulo: '3×' },
            ],
          })}
          ${segmentado({
            nome: 'cfgPausaRepeticao',
            rotulo: 'Pausa entre repetições',
            valor: c.pausaRepeticaoMs,
            opcoes: [
              { valor: 0, rotulo: '0 s' },
              { valor: 450, rotulo: '0,45 s' },
              { valor: 1000, rotulo: '1 s' },
              { valor: 2000, rotulo: '2 s' },
            ],
          })}
          ${controleVelocidade({ id: 'cfgVelocidade', valor: c.velocidade })}
        </div>

        <div>
          <h3 class="secao__titulo">⏱️ Sessão</h3>
          <div class="campo">
            <label class="campo__rotulo" for="cfgTempo">Pausa entre ${this.nome} (segundos)</label>
            <div class="campo__linha">
              <input
                type="number"
                id="cfgTempo"
                class="input input--curto"
                min="${TEMPO_MINIMO}"
                max="${TEMPO_MAXIMO}"
                step="0.5"
                value="${c.tempo}"
                inputmode="decimal"
              />
              <div class="chips">
                ${[1, 2, 3, 5].map(
                  (s) => html`<button type="button" class="chip" data-tempo="${s}">${s}s</button>`
                )}
              </div>
            </div>
            <p class="campo__ajuda">
              Com o áudio ligado, a pausa começa depois que a pronúncia termina.
            </p>
          </div>
          ${alternador({
            id: 'cfgEmbaralhar',
            rotulo: 'Ordem aleatória',
            ajuda: 'Embaralhar ajuda a memorizar sem depender da sequência.',
            marcado: c.embaralhar,
          })}
        </div>
          </div>
        </details>
      </div>

      <div class="cartao acoes acoes--entre">
        <button type="button" class="btn btn--fantasma" id="btnVoltarTexto">
          ← ${this.material ? 'Voltar' : 'Editar texto'}
        </button>
        ${
          this.retomada
            ? html`<button type="button" class="btn btn--primario btn--grande" id="btnRetomar">
                ▶ Continuar de onde parou (${this.retomada.indiceAtual + 1} de
                ${this.retomada.itens.length})
              </button>`
            : ''
        }
        <button type="button" class="btn btn--sucesso btn--grande" id="btnIniciar">
          ▶ Iniciar estudo
        </button>
      </div>
    `;
  }

  htmlOrigemMaterial() {
    const status = statusRevisao(this.material.revisao);
    return html`
      <div class="cartao cartao--info">
        <p>
          <strong>📄 ${this.material.titulo}</strong> — ${this.itensDisponiveis.length} ${this.nome}
        </p>
        ${this.material.revisao ? html`<p>${seloRevisao(status)}</p>` : ''}
      </div>
    `;
  }

  ligarConfiguracao() {
    const r = this.raiz;
    const c = this.config;
    const total = this.itensDisponiveis.length;

    const resumo = () => {
      const segundosPorItem =
        c.tempo +
        (c.audioAutomatico
          ? ((this.tipo === TIPOS.FRASES ? 2.5 : 1) * c.repeticoes) / c.velocidade +
            (c.pausaRepeticaoMs * Math.max(0, c.repeticoes - 1)) / 1000
          : 0);
      $('#resumoSessao', r).textContent =
        `≈ ${formatarDuracao(c.quantidade * segundosPorItem)} para ${c.quantidade} ${this.nome}`;
    };

    $('#cfgIdioma', r).addEventListener('change', (e) => {
      c.idioma = e.target.value;
      settings.set('idiomaOrigem', c.idioma);
      this.seletorVoz.atualizar();
    });
    this.seletorVoz = conectarSeletorVoz(
      r,
      'cfgVoz',
      () => c.idioma,
      () => c.velocidade
    );

    $('#cfgAudio', r).addEventListener('change', (e) => {
      c.audioAutomatico = e.target.checked;
      settings.set('audioAutomatico', c.audioAutomatico);
      resumo();
    });
    if (this.tipo === TIPOS.FRASES) {
      $('#cfgEscutaAtiva', r).addEventListener('change', (e) => {
        this.escutaAtiva = e.target.checked;
        if (this.escutaAtiva) this.modoDitado = false;
        else this.shadowingEscuta = false;
        this.desenhar();
      });
      $('#cfgDitado', r).addEventListener('change', (e) => {
        this.modoDitado = e.target.checked;
        if (this.modoDitado) {
          this.escutaAtiva = false;
          this.shadowingEscuta = false;
        }
        this.desenhar();
      });
    }
    if (this.tipo === TIPOS.PALAVRAS) {
      $('#cfgQuiz', r).disabled = !this.quizDisponivel();
      $('#cfgQuiz', r).addEventListener('change', (e) => {
        this.modoQuiz = e.target.checked;
        this.desenhar();
      });
      r.querySelectorAll('input[name="cfgDirecaoQuiz"]').forEach((input) =>
        input.addEventListener('change', () => {
          this.direcaoQuiz = valorSegmentado(r, 'cfgDirecaoQuiz');
        })
      );
    }
    if (this.tipo === TIPOS.FRASES) {
      $('#cfgShadowing', r)?.addEventListener('change', (e) => {
        this.shadowingEscuta = e.target.checked;
      });
    }
    r.querySelectorAll('input[name="cfgRepeticoes"]').forEach((input) =>
      input.addEventListener('change', () => {
        c.repeticoes = Number(valorSegmentado(r, 'cfgRepeticoes')) || 1;
        settings.set('repeticoes', c.repeticoes);
        resumo();
      })
    );
    r.querySelectorAll('input[name="cfgPausaRepeticao"]').forEach((input) =>
      input.addEventListener('change', () => {
        c.pausaRepeticaoMs = Number(valorSegmentado(r, 'cfgPausaRepeticao')) || 0;
        resumo();
      })
    );
    conectarVelocidade(r, 'cfgVelocidade', (v) => {
      c.velocidade = v;
      settings.set('velocidadeFala', v);
      resumo();
    });

    const tempo = $('#cfgTempo', r);
    const definirTempo = (valor) => {
      const v = limitar(Number(valor), TEMPO_MINIMO, TEMPO_MAXIMO);
      if (!Number.isFinite(v)) return;
      c.tempo = v;
      tempo.value = String(v);
      settings.setTempo(this.tipo, v);
      resumo();
    };
    tempo.addEventListener('change', () => definirTempo(tempo.value || this.config.tempo));
    r.querySelectorAll('[data-tempo]').forEach((chip) =>
      chip.addEventListener('click', () => definirTempo(chip.dataset.tempo))
    );

    const quantidade = $('#cfgQuantidade', r);
    quantidade.addEventListener('input', () => {
      c.quantidade = limitar(Number(quantidade.value), 1, total);
      $('#cfgQuantidadeValor', r).textContent = String(c.quantidade);
      resumo();
    });

    $('#cfgEmbaralhar', r).addEventListener('change', (e) => {
      c.embaralhar = e.target.checked;
      settings.set('embaralhar', c.embaralhar);
    });

    $('#btnVoltarTexto', r).addEventListener('click', () => {
      if (this.material) navegar(ROTAS.REVISAR);
      else this.irPara(0);
    });
    $('#btnIniciar', r).addEventListener('click', () => {
      speaker.desbloquear();
      this.iniciarSessao();
    });
    $('#btnRetomar', r)?.addEventListener('click', () => {
      speaker.desbloquear();
      const retomada = this.retomada;
      this.retomada = null;
      this.iniciarSessao(retomada.itens, retomada);
    });
    resumo();
  }

  // ------------------------------------------------------------- Etapa 3: estudo

  /**
   * @param {string[]} [itens] lista pronta (estudar de novo ou continuar)
   * @param {object} [retomada] estado salvo: continua do item em que parou
   */
  iniciarSessao(itens, retomada) {
    const c = this.config;
    this.definirAlteracoesPendentes(true);
    this.marcacoesEscuta.clear();
    retomada?.marcacoesEscuta?.forEach(({ indice, marcacao }) =>
      this.marcacoesEscuta.set(indice, marcacao)
    );
    let lista = itens;
    if (!lista) {
      lista = c.embaralhar
        ? amostra(this.itensDisponiveis, c.quantidade)
        : this.itensDisponiveis.slice(0, c.quantidade);
      if (c.embaralhar) lista = embaralhar(lista);
    }
    if (this.modoQuiz) {
      lista = lista.filter((item) => this.significadosPorItem.get(item)?.trim());
      if (!lista.length) {
        toast.aviso('Nenhuma palavra selecionada tem significado para o quiz.');
        return;
      }
    }
    this.ditadoResolvido = false;
    this.quizResolvido = false;

    this.sessao = new StudySession({
      itens: lista,
      intervaloMs: c.tempo * 1000,
      falar: (item, signal) =>
        !this.escutaAtiva && c.audioAutomatico ? this.pronunciar(item, signal) : Promise.resolve(),
      aoMostrar: (item, indice, total) => this.mostrarItem(item, indice, total),
      aoMudarEstado: (estado) => this.atualizarEstado(estado),
      aguardarAvancoManual: this.escutaAtiva || this.modoDitado || this.modoQuiz,
      aoConcluir: () => {
        this.atualizarRevisao();
        this.irPara(3);
      },
    });
    if (retomada) {
      retomada.vistos?.forEach((indice) => this.sessao.vistos.add(indice));
      this.sessao.segundosAtivos = retomada.segundosAtivos || 0;
    }
    this.irPara(2);
    this.sessao.iniciar(retomada?.indiceAtual ?? 0);
  }

  async pronunciar(item, signal) {
    const c = this.config;
    for (let i = 0; i < c.repeticoes; i++) {
      if (signal?.aborted) return false;
      const falou = await speaker.falar(item, {
        idioma: c.idioma,
        velocidade: c.velocidade,
        signal,
      });
      if (!falou) {
        if (!signal?.aborted && !this.avisoVozExibido) {
          this.avisoVozExibido = true;
          toast.aviso('Não há uma voz compatível com este idioma neste dispositivo.');
        }
        return false;
      }
      if (i < c.repeticoes - 1 && !(await esperar(c.pausaRepeticaoMs, signal))) return false;
    }
    return true;
  }

  async ouvirFraseAtiva() {
    if (!this.escutaAtiva || !this.sessao) return;
    const botao = $('#btnOuvir', this.raiz);
    botao.disabled = true;
    this.controleEscuta?.abort();
    const controle = new AbortController();
    this.controleEscuta = controle;
    try {
      speaker.desbloquear();
      const ouvida = await this.pronunciar(this.sessao.itemAtual, controle.signal);
      if (!botao.isConnected || controle.signal.aborted) return;
      this.escutaProntaParaRevelar = true;
      $('#btnRevelar', this.raiz).disabled = false;
      $('#escutaAtivaStatus', this.raiz).textContent = ouvida
        ? this.shadowingEscuta
          ? 'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.'
          : 'Áudio concluído. Revele a frase quando quiser.'
        : 'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.';
    } catch (erro) {
      if (!controle.signal.aborted) {
        toast.erro(`Não foi possível reproduzir a frase: ${erro.message}`);
      }
    } finally {
      if (botao.isConnected) {
        botao.disabled = false;
        if (this.escutaProntaParaRevelar) {
          botao.textContent = `🔁 Ouvir novamente ${IDIOMAS[this.config.idioma]?.bandeira || ''}`;
        }
      }
      if (this.controleEscuta === controle) this.controleEscuta = null;
    }
  }

  marcarEscuta(marcacao) {
    if (!this.escutaAtiva || !this.escutaRevelada || !this.sessao) return;
    this.marcacoesEscuta.set(this.sessao.indice, marcacao === 'pular' ? null : marcacao);
    this.definirAlteracoesPendentes(true);
    this.sessao.proximo();
  }

  itensMarcadosEscuta(marcacao) {
    if (!this.sessao) return [];
    return this.sessao.itens.filter((_, indice) => this.marcacoesEscuta.get(indice) === marcacao);
  }

  htmlEstudo() {
    const s = this.sessao;
    return html`
      <div class="cartao estudo">
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesEstudo"
          role="status"
          ${this.alteracoesPendentes ? '' : html`hidden`}
        >
          O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair
          para guardá-lo no arquivo.
        </p>
        <div class="estudo__topo">
          <span id="estudoContador" class="estudo__contador"
            >${this.nomeSingular} 1 de ${s.total}</span
          >
          <span id="estudoEstado" class="selo selo--neutro">Preparando…</span>
        </div>
        <div
          class="barra"
          role="progressbar"
          aria-label="Progresso do estudo"
          aria-valuemin="0"
          aria-valuemax="${s.total}"
          id="estudoBarra"
        >
          <div class="barra__preenchimento" id="estudoBarraValor"></div>
        </div>

        <div class="flashcard ${this.tipo === TIPOS.FRASES ? 'flashcard--frase' : ''}">
          <p class="flashcard__texto" id="flashcardTexto" aria-live="polite"></p>
          ${
            this.tipo === TIPOS.PALAVRAS && this.contextosPorItem.size
              ? html`<p class="flashcard__contexto" id="flashcardContexto" hidden></p>`
              : ''
          }
          <button type="button" class="btn btn--claro" id="btnOuvir" title="Ouvir (Enter)">
            🔊 Ouvir ${IDIOMAS[this.config.idioma]?.bandeira || ''}
          </button>
          ${
            this.escutaAtiva
              ? html`
                <button type="button" class="btn btn--claro" id="btnRevelar" disabled>
                  Revelar frase
                </button>
                <div class="escuta-ativa__marcacoes" id="escutaAtivaMarcacoes" hidden>
                  <p id="escutaAtivaStatus" aria-live="polite"></p>
                  <div class="acoes acoes--centro">
                    <button type="button" class="btn btn--sucesso" data-escuta="entendi">
                      Entendi
                    </button>
                    <button type="button" class="btn btn--secundario" data-escuta="revisar">
                      Preciso revisar
                    </button>
                    <button type="button" class="btn btn--fantasma" data-escuta="pular">
                      Continuar sem classificar
                    </button>
                  </div>
                </div>
              `
              : ''
          }
          ${
            this.modoDitado
              ? html`
                <div class="ditado-pratica" id="ditadoPratica">
                  <p>Ouça a frase e digite o que entendeu.</p>
                  <label class="campo__rotulo" for="ditadoResposta">Sua resposta</label>
                  <textarea id="ditadoResposta" class="input input--area" rows="3"></textarea>
                  <div class="acoes acoes--centro">
                    <button type="button" class="btn btn--secundario" id="btnVerificarDitado">
                      Comparar
                    </button>
                    <button type="button" class="btn btn--fantasma" id="btnRevelarDitado">
                      Revelar resposta
                    </button>
                  </div>
                  <div id="ditadoFeedback" aria-live="polite"></div>
                </div>
              `
              : ''
          }
          ${
            this.modoQuiz
              ? html`
                <div class="quiz-pratica" id="quizPratica">
                  <p id="quizPergunta"></p>
                  <div
                    class="quiz-pratica__opcoes"
                    id="quizOpcoes"
                    role="group"
                    aria-label="Opções de resposta"
                  ></div>
                  <p id="quizFeedback" aria-live="polite"></p>
                </div>
              `
              : ''
          }
        </div>

        <div class="controles" role="group" aria-label="Controles do estudo">
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnAnterior"
            title="Anterior (←)"
            aria-label="Anterior"
          >
            ⏮
          </button>
          <button
            type="button"
            class="btn btn--primario btn--redondo btn--grande"
            id="btnPausar"
            title="Pausar (Espaço)"
            aria-label="Pausar"
          >
            ⏸
          </button>
          <button
            type="button"
            class="btn btn--secundario btn--redondo"
            id="btnProximo"
            title="Próximo (→)"
            aria-label="Próximo"
          >
            ⏭
          </button>
          <button
            type="button"
            class="btn btn--perigo-suave btn--redondo"
            id="btnEncerrar"
            title="Encerrar (Esc)"
            aria-label="Encerrar"
          >
            ⏹
          </button>
        </div>

        <div class="estudo__ajustes">
          ${controleVelocidade({ id: 'estVelocidade', valor: this.config.velocidade })}
          ${
            this.escutaAtiva
              ? ''
              : alternador({
                  id: 'estAudio',
                  rotulo: 'Áudio automático',
                  marcado: this.config.audioAutomatico,
                })
          }
        </div>
        <p class="atalhos" aria-hidden="true">
          <kbd>Espaço</kbd> pausar · <kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Enter</kbd> ouvir ·
          <kbd>Esc</kbd> encerrar
        </p>
      </div>
    `;
  }

  ligarEstudo() {
    const r = this.raiz;
    const s = this.sessao;
    $('#btnAnterior', r).addEventListener('click', () => s.anterior());
    $('#btnProximo', r).addEventListener('click', () => this.avancarEstudo());
    $('#btnPausar', r).addEventListener('click', () => {
      if (s.estado === ESTADOS_SESSAO.RODANDO) this.controleEscuta?.abort();
      s.alternar();
    });
    $('#btnEncerrar', r).addEventListener('click', () => this.encerrarSessao());
    $('#btnOuvir', r).addEventListener('click', () => {
      if (this.escutaAtiva) this.ouvirFraseAtiva();
      else {
        speaker.desbloquear();
        this.pronunciar(s.itemAtual);
      }
    });
    if (this.escutaAtiva) {
      $('#btnRevelar', r).addEventListener('click', () => {
        if (!this.escutaProntaParaRevelar) return;
        this.escutaRevelada = true;
        this.instrucaoCartao = null;
        $('#flashcardTexto', r).textContent = s.itemAtual;
        $('#escutaAtivaMarcacoes', r).hidden = false;
        $('#escutaAtivaMarcacoes [data-escuta="entendi"]', r).focus();
        $('#btnRevelar', r).setAttribute('aria-expanded', 'true');
        $('#escutaAtivaStatus', r).textContent = 'Marque sua compreensão para continuar.';
        $('#btnRevelar', r).disabled = true;
      });
      $('#escutaAtivaMarcacoes', r).addEventListener('click', (e) => {
        const botao = e.target.closest('[data-escuta]');
        if (botao) this.marcarEscuta(botao.dataset.escuta);
      });
    }
    if (this.modoDitado) {
      $('#btnVerificarDitado', r).addEventListener('click', () => this.verificarDitado());
      $('#btnRevelarDitado', r).addEventListener('click', () => this.revelarDitado());
    }
    if (this.modoQuiz) {
      $('#quizOpcoes', r).addEventListener('click', (e) => {
        const botao = e.target.closest('[data-quiz-opcao]');
        if (botao) this.responderQuiz(Number(botao.dataset.quizOpcao));
      });
    }
    conectarVelocidade(r, 'estVelocidade', (v) => {
      this.config.velocidade = v;
      settings.set('velocidadeFala', v);
    });
    if (!this.escutaAtiva) {
      $('#estAudio', r).addEventListener('change', (e) => {
        this.config.audioAutomatico = e.target.checked;
        settings.set('audioAutomatico', e.target.checked);
        if (!e.target.checked) speaker.cancelar();
      });
    }

    this.eventos.on(document, 'keydown', (e) => {
      if (e.target.closest?.('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey)
        return;
      const acoes = {
        ' ': () => s.alternar(),
        ArrowRight: () => this.avancarEstudo(),
        ArrowLeft: () => s.anterior(),
        Enter: () => (this.escutaAtiva ? this.ouvirFraseAtiva() : this.pronunciar(s.itemAtual)),
        Escape: () => this.encerrarSessao(),
      };
      const acao = acoes[e.key];
      if (acao && !(e.key === 'Enter' && e.target.closest?.('button'))) {
        e.preventDefault();
        acao();
      }
    });

    this.eventos.on(document, 'idioma-interface-alterado', (e) =>
      this.mostrarInstrucaoCartao(this.instrucaoCartao, e.detail.idioma)
    );

    if (s.vistos.size) this.mostrarItem(s.itemAtual, s.indice, s.total);
    this.atualizarEstado(s.estado);
  }

  mostrarItem(item, indice, total) {
    this.controleEscuta?.abort();
    const texto = $('#flashcardTexto', this.raiz);
    if (!texto) return;
    texto.hidden = this.modoQuiz;
    this.mostrarInstrucaoCartao(this.modoDitado ? 'Ouça a frase e digite o que entendeu.' : null);
    if (!this.instrucaoCartao) {
      texto.textContent =
        this.tipo === TIPOS.PALAVRAS ? item.toLocaleUpperCase(this.config.idioma) : item;
    }
    texto.dataset.tamanho =
      item.length > 120 ? 'pp' : item.length > 60 ? 'p' : item.length > 14 ? 'm' : 'g';
    texto.classList.remove('flashcard__texto--entrada');
    void texto.offsetWidth; // reinicia a animação
    texto.classList.add('flashcard__texto--entrada');
    const contexto = $('#flashcardContexto', this.raiz);
    if (contexto) {
      contexto.textContent = this.contextosPorItem.get(item) || '';
      contexto.hidden = !contexto.textContent;
    }

    $('#estudoContador', this.raiz).textContent =
      `${this.nomeSingular.replace(/^./, (l) => l.toUpperCase())} ${indice + 1} de ${total}`;
    const vistos = this.sessao.vistos.size;
    $('#estudoBarraValor', this.raiz).style.width = `${(vistos / total) * 100}%`;
    $('#estudoBarra', this.raiz).setAttribute('aria-valuenow', String(vistos));
    $('#btnAnterior', this.raiz).disabled = indice === 0;
    if (this.escutaAtiva) {
      this.escutaProntaParaRevelar = false;
      this.escutaRevelada = false;
      $('#btnOuvir', this.raiz).textContent =
        `🔊 Ouvir ${IDIOMAS[this.config.idioma]?.bandeira || ''}`;
      this.mostrarInstrucaoCartao('Ouça a frase e tente compreendê-la.');
      $('#btnRevelar', this.raiz).disabled = true;
      $('#btnRevelar', this.raiz).setAttribute('aria-expanded', 'false');
      $('#escutaAtivaMarcacoes', this.raiz).hidden = true;
      $('#escutaAtivaStatus', this.raiz).textContent = '';
      $('#btnProximo', this.raiz).disabled = !this.marcacoesEscuta.has(indice);
    }
    if (this.modoDitado) {
      this.ditadoResolvido = false;
      $('#ditadoResposta', this.raiz).value = '';
      $('#ditadoFeedback', this.raiz).replaceChildren();
      $('#btnProximo', this.raiz).disabled = true;
    }
    if (this.modoQuiz) {
      this.quizResolvido = false;
      this.quizOpcoes = this.criarOpcoesQuiz(item);
      $('#quizPergunta', this.raiz).textContent = this.perguntaQuiz(item);
      this.renderizarOpcoesQuiz();
      $('#quizFeedback', this.raiz).textContent = '';
      $('#btnProximo', this.raiz).disabled = true;
    }
  }

  /** Instrução do app dentro do cartão, que o tradutor automático não alcança. */
  mostrarInstrucaoCartao(instrucao, idioma) {
    this.instrucaoCartao = instrucao;
    const cartao = $('#flashcardTexto', this.raiz);
    if (cartao && instrucao) cartao.textContent = traduzir(instrucao, idioma);
  }

  perguntaQuiz(item) {
    if (this.direcaoQuiz === 'palavra-significado') {
      return `Qual é o significado de ${item.toLocaleUpperCase(this.config.idioma)}?`;
    }
    return `Qual palavra corresponde a “${this.significadosPorItem.get(item)}”?`;
  }

  renderizarOpcoesQuiz() {
    const opcoes = $('#quizOpcoes', this.raiz);
    if (!opcoes) return;
    render(
      opcoes,
      html`${this.quizOpcoes.map(
        (opcao, indice) => html`
          <button type="button" class="btn btn--secundario" data-quiz-opcao="${indice}" data-i18n-ignore>
            ${opcao.rotulo}
          </button>
        `
      )}`
    );
  }

  responderQuiz(indice) {
    if (this.quizResolvido) return;
    const selecionada = this.quizOpcoes[indice];
    if (!selecionada) return;
    this.quizResolvido = true;
    this.definirAlteracoesPendentes(true);
    const botoes = $('#quizOpcoes', this.raiz).querySelectorAll('[data-quiz-opcao]');
    botoes.forEach((botao, i) => {
      botao.disabled = true;
      if (this.quizOpcoes[i].correta) botao.classList.add('quiz-pratica__correta');
      else if (i === indice) botao.classList.add('quiz-pratica__incorreta');
    });
    $('#quizFeedback', this.raiz).textContent = selecionada.correta
      ? 'Correto!'
      : `Resposta correta: ${this.quizOpcoes.find((opcao) => opcao.correta)?.rotulo || ''}`;
    $('#btnProximo', this.raiz).disabled = false;
  }

  verificarDitado() {
    if (this.ditadoResolvido) return;
    const resposta = $('#ditadoResposta', this.raiz).value.trim();
    if (!resposta) {
      toast.aviso('Digite o que você ouviu antes de comparar.');
      return;
    }
    this.ditadoResolvido = true;
    this.definirAlteracoesPendentes(true);
    this.mostrarComparacaoDitado(resposta);
    $('#btnProximo', this.raiz).disabled = false;
  }

  revelarDitado() {
    if (this.ditadoResolvido) return;
    this.ditadoResolvido = true;
    this.definirAlteracoesPendentes(true);
    this.mostrarComparacaoDitado($('#ditadoResposta', this.raiz).value.trim(), true);
    $('#btnProximo', this.raiz).disabled = false;
  }

  mostrarComparacaoDitado(resposta, revelada = false) {
    const esperado = this.sessao.itemAtual;
    const normalizar = (palavra) =>
      palavra
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLocaleLowerCase(this.config.idioma)
        .replace(/[^\p{L}\p{N}'’-]/gu, '');
    const palavrasEsperadas = esperado.split(/\s+/u);
    const palavrasDigitadas = resposta ? resposta.split(/\s+/u) : [];
    const estadosEsperados = palavrasEsperadas.map((palavra, indice) => {
      if (!palavrasDigitadas[indice]) return 'ausente';
      return normalizar(palavra) === normalizar(palavrasDigitadas[indice])
        ? 'correta'
        : 'incorreta';
    });
    const estadosDigitados = palavrasDigitadas.map((palavra, indice) =>
      estadosEsperados[indice] === 'correta' ? 'correta' : 'incorreta'
    );
    const corretas = estadosEsperados.filter((estado) => estado === 'correta').length;
    const ausentes = estadosEsperados.filter((estado) => estado === 'ausente').length;
    const incorretas = estadosDigitados.filter((estado) => estado === 'incorreta').length;
    const resultado = $('#ditadoFeedback', this.raiz);
    resultado.replaceChildren();

    const adicionarLinha = (rotulo, palavras, estados) => {
      const linha = document.createElement('p');
      linha.className = 'ditado-pratica__linha';
      const titulo = document.createElement('strong');
      titulo.textContent = `${rotulo}: `;
      linha.append(titulo);
      if (!palavras.length) {
        linha.append(document.createTextNode('—'));
      } else {
        palavras.forEach((palavra, indice) => {
          if (indice) linha.append(document.createTextNode(' '));
          const trecho = document.createElement('span');
          trecho.className = `ditado-pratica__palavra ditado-pratica__palavra--${estados[indice]}`;
          trecho.dataset.i18nIgnore = '';
          trecho.textContent = palavra;
          linha.append(trecho);
        });
      }
      resultado.append(linha);
    };

    adicionarLinha('Original', palavrasEsperadas, estadosEsperados);
    adicionarLinha('Sua resposta', palavrasDigitadas, estadosDigitados);
    const resumo = document.createElement('p');
    resumo.textContent = revelada
      ? 'Resposta revelada.'
      : `Corretas: ${corretas} · Ausentes: ${ausentes} · Incorretas: ${incorretas}`;
    resultado.append(resumo);
  }

  avancarEstudo() {
    if (this.escutaAtiva && !this.marcacoesEscuta.has(this.sessao.indice)) return;
    if (this.modoDitado && !this.ditadoResolvido) return;
    if (this.modoQuiz && !this.quizResolvido) return;
    this.sessao.proximo();
  }

  atualizarEstado(estado) {
    const selo = $('#estudoEstado', this.raiz);
    const pausar = $('#btnPausar', this.raiz);
    if (!selo || !pausar) return;
    const rodando = estado === ESTADOS_SESSAO.RODANDO;
    selo.textContent = rodando
      ? 'Estudando'
      : estado === ESTADOS_SESSAO.PAUSADA
        ? 'Pausado'
        : 'Pronto';
    selo.className = `selo ${rodando ? 'selo--sucesso' : 'selo--aviso'}`;
    pausar.textContent = rodando ? '⏸' : '▶';
    pausar.title = rodando ? 'Pausar (Espaço)' : 'Continuar (Espaço)';
    pausar.setAttribute('aria-label', rodando ? 'Pausar' : 'Continuar');
  }

  encerrarSessao() {
    const s = this.sessao;
    if (!s) return;
    this.controleEscuta?.abort();
    s.encerrar();
    speaker.cancelar();
    this.atualizarRevisao();
    this.irPara(3);
  }

  atualizarRevisao() {
    const s = this.sessao;
    if (!s) return;
    // Revisar um material conta como uma revisão concluída: agenda a próxima (uma vez por abertura).
    if (this.material && s.estado === ESTADOS_SESSAO.CONCLUIDA && !this.revisaoAvancada) {
      this.revisaoAvancada = true;
      this.material = { ...this.material, revisao: proximaRevisao(this.material.revisao) };
    }
  }

  // ---------------------------------------------------------- Etapa 4: resultado

  htmlResultado() {
    const s = this.sessao;
    const completo = s.estado === ESTADOS_SESSAO.CONCLUIDA;
    const vistos = s.itensVistos;
    const entendidos = this.itensMarcadosEscuta('entendi');
    const revisar = this.itensMarcadosEscuta('revisar');
    const etapaSugerida = this.material?.revisao?.etapa ?? 0;
    const tituloPadrao =
      this.titulo || `${nomeTipo(this.tipo, { maiuscula: true })} de ${formatarDataBR(new Date())}`;

    return html`
      <div class="cartao resultado">
        <p
          class="campo__ajuda campo__ajuda--aviso"
          id="avisoAlteracoesEstudo"
          role="status"
          ${this.alteracoesPendentes ? '' : html`hidden`}
        >
          O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de sair
          para guardá-lo no arquivo.
        </p>
        <div class="resultado__emoji" aria-hidden="true">${completo ? '🎉' : '👏'}</div>
        <h3 class="resultado__titulo">${completo ? 'Estudo concluído!' : 'Sessão encerrada'}</h3>
        <div class="estatisticas">
          <div class="estatistica">
            <span class="estatistica__valor">${vistos.length}</span
            ><span class="estatistica__rotulo">${this.nome} estudadas</span>
          </div>
          ${
            this.escutaAtiva
              ? html`<p class="texto-centro">
                Entendi: <strong>${entendidos.length}</strong> · Para revisar:
                <strong>${revisar.length}</strong>
              </p>`
              : ''
          }
          <div class="estatistica">
            <span class="estatistica__valor">${formatarDuracao(s.segundosAtivos)}</span
            ><span class="estatistica__rotulo">de estudo</span>
          </div>
          <div class="estatistica">
            <span class="estatistica__valor">${IDIOMAS[this.config.idioma]?.bandeira || '🌐'}</span
            ><span class="estatistica__rotulo">${IDIOMAS[this.config.idioma]?.nome || ''}</span>
          </div>
        </div>
        ${
          this.material?.revisao && completo
            ? html`<p class="texto-centro">
              Baixe um novo PDF para guardar a próxima revisão:
              <strong>${formatarDataBR(this.material.revisao.revisarEm)}</strong>
            </p>`
            : ''
        }
      </div>

      <div class="cartao">
        <h3 class="secao__titulo">📄 Exportar para estudar depois</h3>
        <p class="texto-suave">
          Escolha o kit com PDF e MP3, somente o PDF ou somente o áudio. O app não guarda seus
          materiais entre visitas.
        </p>
        <div class="grade-2 grade-2--compacta">
          <div class="campo">
            <label class="campo__rotulo" for="pdfTitulo">Título</label>
            <input id="pdfTitulo" class="input" maxlength="120" value="${tituloPadrao}" />
          </div>
          ${seletorRevisao({ id: 'pdfRevisao', etapaSugerida })}
        </div>
        <div class="campo">
          <span class="campo__rotulo">Incluir no PDF</span>
          <div class="segmentado">
            ${
              this.escutaAtiva
                ? html`
                  <label class="segmentado__opcao"
                    ><input
                      type="radio"
                      name="pdfItens"
                      value="revisar"
                      ${revisar.length ? html`checked` : html`disabled`}
                    /><span>Para revisar (${revisar.length})</span></label
                  >
                  <label class="segmentado__opcao"
                    ><input
                      type="radio"
                      name="pdfItens"
                      value="entendi"
                      ${!revisar.length && entendidos.length ? html`checked` : ''}
                      ${entendidos.length ? '' : html`disabled`}
                    /><span>Entendi (${entendidos.length})</span></label
                  >
                  <label class="segmentado__opcao"
                    ><input type="radio" name="pdfItens" value="vistos" /><span
                      >Estudadas (${vistos.length})</span
                    ></label
                  >
                `
                : html`<label class="segmentado__opcao"
                    ><input type="radio" name="pdfItens" value="vistos" checked /><span
                      >Estudadas (${vistos.length})</span
                    ></label
                  >`
            }
            <label class="segmentado__opcao"
              ><input
                type="radio"
                name="pdfItens"
                value="todos"
                ${this.escutaAtiva && !revisar.length && !entendidos.length ? html`checked` : ''}
              /><span>Todas (${this.itensDisponiveis.length})</span></label
            >
          </div>
        </div>
        ${alternador({
          id: 'pdfIncluirFavoritos',
          rotulo: 'Incluir seção “Minhas palavras importantes” no PDF',
          ajuda: 'Marque palavras ou frases importantes na lista de estudo.',
          marcado: Boolean(this.material?.incluirFavoritos),
        })}
        ${alternadorTraducao(this.config.idioma)}
        ${botoesExportacao('btnExportar')}
        ${htmlBotoesCaderno()}
        <button type="button" class="btn btn--fantasma" id="btnExportarTsv">
          📋 Exportar TSV para Anki
        </button>
        <p class="campo__ajuda">
          O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.
        </p>
      </div>

      <div class="cartao">
        <div class="acoes acoes--centro">
          <button type="button" class="btn btn--sucesso" id="btnDeNovo">🔄 Estudar de novo</button>
          <button
            type="button"
            class="btn btn--secundario"
            id="btnLista"
            aria-expanded="false"
            aria-controls="listaItens"
          >
            📋 Ver ${this.nome}
          </button>
          <button type="button" class="btn btn--secundario" id="btnNovo">✨ Novo estudo</button>
          <a class="btn btn--fantasma" href="#/">🏠 Início</a>
        </div>
        <ol class="lista-itens" id="listaItens" hidden>
          ${vistos.map(
            (item, i) => html`
              <li class="lista-itens__item">
                <span class="lista-itens__numero">${i + 1}</span>
                <span class="lista-itens__texto">${item}</span>
                <button
                  type="button"
                  class="btn btn--fantasma btn--icone btn--pequeno"
                  data-favorito="${i}"
                  aria-pressed="${this.favoritosPorItem.has(item)}"
                  aria-label="${this.favoritosPorItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}"
                  title="${this.favoritosPorItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}"
                >
                  ${this.favoritosPorItem.has(item) ? '★' : '☆'}
                </button>
                <button
                  type="button"
                  class="btn btn--fantasma btn--icone btn--pequeno"
                  data-ouvir="${i}"
                  aria-label="Ouvir ${item}"
                >
                  🔊
                </button>
                <details class="lista-itens__detalhes">
                  <summary>Significado e nota</summary>
                  <label>
                    <span class="campo__rotulo">Significado</span>
                    <input
                      class="input"
                      data-significado="${i}"
                      value="${this.significadosPorItem.get(item) || ''}"
                    />
                  </label>
                  <label>
                    <span class="campo__rotulo">Nota</span>
                    <input
                      class="input"
                      data-nota="${i}"
                      value="${this.notasPorItem.get(item) || ''}"
                    />
                  </label>
                </details>
              </li>
            `
          )}
        </ol>
      </div>
    `;
  }

  ligarResultado() {
    const r = this.raiz;
    const vistos = this.sessao.itensVistos;
    const entendidos = this.itensMarcadosEscuta('entendi');
    const revisar = this.itensMarcadosEscuta('revisar');

    $('#btnDeNovo', r).addEventListener('click', () => {
      speaker.desbloquear();
      this.iniciarSessao(embaralhar(this.sessao.itens));
    });
    $('#btnNovo', r).addEventListener('click', () => {
      this.material = null;
      this.conhecidas = new Map();
      this.titulo = '';
      this.contextosPorItem.clear();
      this.favoritosPorItem.clear();
      this.itensDisponiveis = [];
      this.irPara(0);
    });

    const botaoLista = $('#btnLista', r);
    const lista = $('#listaItens', r);
    botaoLista.addEventListener('click', () => {
      lista.hidden = !lista.hidden;
      botaoLista.setAttribute('aria-expanded', String(!lista.hidden));
      botaoLista.textContent = `${lista.hidden ? '📋 Ver' : '📋 Ocultar'} ${this.nome}`;
    });
    lista.addEventListener('click', (e) => {
      const favorito = e.target.closest('[data-favorito]');
      if (favorito) {
        const item = vistos[Number(favorito.dataset.favorito)];
        if (!item) return;
        if (this.favoritosPorItem.has(item)) this.favoritosPorItem.delete(item);
        else this.favoritosPorItem.add(item);
        this.definirAlteracoesPendentes(true);
        const marcado = this.favoritosPorItem.has(item);
        favorito.setAttribute('aria-pressed', String(marcado));
        favorito.setAttribute(
          'aria-label',
          `${marcado ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}`
        );
        favorito.title = marcado ? 'Remover dos favoritos' : 'Marcar como favorito';
        favorito.textContent = marcado ? '★' : '☆';
        return;
      }
      const botao = e.target.closest('[data-ouvir]');
      if (botao) this.pronunciar(vistos[Number(botao.dataset.ouvir)]);
    });
    lista.addEventListener('input', (e) => {
      const entrada = e.target;
      if (!entrada.matches('[data-significado], [data-nota]')) return;
      const indice = Number(entrada.dataset.significado ?? entrada.dataset.nota);
      const item = vistos[indice];
      if (!item) return;
      const destino = entrada.hasAttribute('data-significado')
        ? this.significadosPorItem
        : this.notasPorItem;
      destino.set(item, entrada.value);
      this.definirAlteracoesPendentes(true);
    });

    ligarAlternadorTraducao(r);
    // Traduções que já existem (do PDF reaberto ou de um PDF gerado agora): não traduz de novo.
    const conhecidas = () => new Map([...this.conhecidas, ...traducoesConhecidas(this.material)]);

    // Dados do material conforme as opções do cartão de exportação.
    const dadosExportacao = (selecaoForcada) => {
      const dias = Number($('#pdfRevisao', r).value);
      const etapa = this.material?.revisao?.etapa ?? 0;
      const selecao = selecaoForcada || valorSegmentado(r, 'pdfItens');
      const itens =
        selecao === 'revisar'
          ? revisar
          : selecao === 'entendi'
            ? entendidos
            : selecao === 'vistos'
              ? vistos
              : this.itensDisponiveis;
      const contextos = itens.map((item) => this.contextosPorItem.get(item) || '');
      const progressoAtual = new Map(this.progressoPorItem);
      this.marcacoesEscuta.forEach((nivel, indice) => {
        const item = this.sessao.itens[indice];
        if (!nivel || !item) return;
        const intervaloDias = nivel === 'revisar' ? 1 : Math.max(dias || 1, 1);
        const revisao = criarRevisao({ intervaloDias });
        progressoAtual.set(item, {
          revisadoEm: dataISO(new Date()),
          revisarEm: revisao.revisarEm,
          nivel: nivel === 'revisar' ? 'fraca' : 'forte',
        });
      });
      const progresso = itens.map((item) => progressoAtual.get(item) || null);
      return {
        tipo: this.tipo,
        titulo: $('#pdfTitulo', r).value.trim() || tituloPadrao(this.tipo),
        idioma: this.config.idioma,
        idiomaInterface: settings.get('idiomaInterface'),
        itens,
        ...(contextos.some(Boolean) ? { contextos } : {}),
        significados: itens.map((item) => this.significadosPorItem.get(item) || ''),
        notas: itens.map((item) => this.notasPorItem.get(item) || ''),
        favoritos: itens.map((item) => this.favoritosPorItem.has(item)),
        preferenciasEstudo: {
          modo: this.modoQuiz
            ? 'quiz'
            : this.modoDitado
              ? 'ditado'
              : this.escutaAtiva
                ? this.shadowingEscuta
                  ? 'shadowing'
                  : 'escuta-ativa'
                : 'flashcards',
          repeticoes: this.config.repeticoes,
          pausaRepeticaoMs: this.config.pausaRepeticaoMs,
          pausaEntreItensSegundos: this.config.tempo,
          velocidade: this.config.velocidade,
          audioAutomatico: this.config.audioAutomatico,
          ...(this.modoQuiz ? { direcaoQuiz: this.direcaoQuiz } : {}),
        },
        incluirFavoritos:
          Boolean($('#pdfIncluirFavoritos', r)?.checked) &&
          itens.some((item) => this.favoritosPorItem.has(item)),
        ...(progresso.some(Boolean) ? { progresso } : {}),
        revisao: dias
          ? criarRevisao({
              etapa,
              intervaloDias: dias,
              historico: this.material?.revisao?.historico,
            })
          : null,
        id: this.material?.id,
      };
    };
    const aoGerarPdf = (resultado) => {
      if (!resultado) return;
      this.material = resultado.pacote;
      this.titulo = resultado.pacote.titulo;
      this.definirAlteracoesPendentes(resultado.pacote.itens.length < this.itensDisponiveis.length);
    };

    $('#btnExportarMp3', r).addEventListener('click', () => abrirExportacaoMp3(dadosExportacao()));
    // Caderno (P5a e P5c): o material atual inteiro, com o progresso de cada item, como o
    // "Salvar progresso"; a seleção de itens do cartão vale só para o PDF e o EPUB.
    ligarBotoesCaderno(r, () => dadosExportacao('todos'));
    $('#btnSalvarProgresso', r).addEventListener('click', () => {
      // O progresso leva todos os itens do material e o estado da sessão.
      const s = this.sessao;
      const marcacoesEscuta = [...this.marcacoesEscuta]
        .filter(([, marcacao]) => marcacao)
        .map(([indice, marcacao]) => ({ indice, marcacao }));
      const salvo = salvarProgresso(dadosExportacao('todos'), {
        itens: s.itens,
        indiceAtual: s.indice,
        vistos: [...s.vistos],
        segundosAtivos: Math.round(s.segundosAtivos),
        concluida: s.estado === ESTADOS_SESSAO.CONCLUIDA,
        ...(this.escutaAtiva && marcacoesEscuta.length ? { marcacoesEscuta } : {}),
      });
      if (!salvo) return;
      this.material = salvo.material;
      this.titulo = salvo.material.titulo;
      this.definirAlteracoesPendentes(false);
    });
    $('#btnExportarTsv', r).addEventListener('click', () => {
      const dados = dadosExportacao();
      const arquivo = gerarTsvAnki({
        itens: dados.itens,
        traducao: dados.itens.map((item) => conhecidas().get(item) || ''),
        contextos: dados.contextos || [],
      });
      const nome = `anki_${slug(dados.titulo, 30)}.tsv`;
      baixarArquivo(new Blob([arquivo], { type: 'text/tab-separated-values;charset=utf-8' }), nome);
    });
    $('#btnKit', r).addEventListener('click', () =>
      abrirKit(dadosExportacao(), { aoGerarPdf, conhecidas: conhecidas() })
    );
    $('#btnKitEpub', r).addEventListener('click', () =>
      abrirKitEpub(dadosExportacao(), { aoGerarEpub: aoGerarPdf, conhecidas: conhecidas() })
    );
    $('#btnExportarEpub', r).addEventListener('click', async (e) => {
      aoGerarPdf(
        await exportarEpubComBotao(e.currentTarget, dadosExportacao(), { conhecidas: conhecidas() })
      );
    });
    $('#btnExportar', r).addEventListener('click', async (e) => {
      aoGerarPdf(
        await exportarPdfComBotao(e.currentTarget, dadosExportacao(), { conhecidas: conhecidas() })
      );
    });
  }
}
