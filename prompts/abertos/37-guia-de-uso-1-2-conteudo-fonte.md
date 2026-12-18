# PROMPT 37 — Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB

**Critério da revisão de qualidade (Decisão 94)** — Validar instruções do manual executando os passos contra a interface publicada. Incluir checagem das duas saídas.

- [ ] Feito

> **Ajuste da Decisão 74 (e) (12/12/2026):** O guia é o manual do app, um tutorial com imagens, aberto por três opções sempre visíveis no topo da tela inicial: "Ver na tela", "PDF" e "EPUB". Escrever a fonte (docs/guide/source/) para ser lida também dentro do app, com o renderizador de Markdown do app (js/core/markdown.js) e as imagens em caminhos relativos, sem nada que só funcione no PDF ou no EPUB. As capturas mostram a tela inicial da E13 e as subtelas do Prompt 6.

> **Ajuste da Decisão 81 (17/12/2026):** O conteúdo-fonte do guia segue a tela inicial da Decisão 80 e o fluxo por conteúdo: "Criar conteúdo" com os cartões de tipo, "Continuar", o editor geral e os editores de cada tipo, "Salvar avulso" e "Adicionar ao caderno", a Nota, as etiquetas e o "Editar caderno" em dois níveis. O guia diz "conteúdo" e "Marcador" (Decisões 77 e 81c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Preparar exemplos originais opcionais para download no Manual e testar a abertura com dados fictícios. Não exigir download para ler o guia (Decisão 79).

Escopo: fonte do guia em inglês e geração dos arquivos. Fica para depois: traduções e botão (Prompt 38).

Contexto: Projeto SkillHNotes. Decisão 27: o guia de uso para quem estuda é o manual do app (não há outro manual), em PDF e EPUB, nos 8 idiomas de IDIOMAS_INTERFACE, aberto por um botão no topo da tela no idioma da interface (Prompt 38). Este prompt cria o conteúdo em inglês (fonte) e a geração dos arquivos; as traduções e o botão são o Prompt 38.

Pré-requisito: os prompts anteriores a este na fila concluídos. Confirmar a versão final da interface antes de capturar as telas.

## 1. Conteúdo (fonte em inglês)
- docs/guide/source/en.md, escrito para quem estuda (sem termos técnicos): apresentação e objetivo, com a filosofia do projeto (Decisão 37: feito com carinho para a comunidade, material único e pessoal; educação, estilo e liberdade); como começar um estudo; modos Texto, Frases e Palavras; áudio, listening e shadowing; captura de palavras; vozes e idiomas do MP3 (Prompt 27); exportação PDF e EPUB (kits com MP3 e combinados); reabrir na tela Revisar; progresso em JSON; os dois jeitos de estudar (Caderno ou lições avulsas); o Caderno em JSON, PDF e EPUB (painel, sequência, calendário, palavras repetidas); criar, converter, incrementar e editar; revisar uma lição pelos modos de estudo, com "Entendi", "Revisar", "Lembrei" e "Preciso rever"; Gerenciar Caderno em PDF e em EPUB; quais arquivos guardar e o aviso de segurança; a recuperação em destaque ("É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:" com a lista exata, o EPUB recuperando melhor, PDF escaneado não recuperável, os idiomas em que o PDF não permite a recuperação); escolha do trecho; fonética e as escritas do japonês; escrita da interface em japonês; menu dividido por formato; revisão espaçada; privacidade.
- Não citar funcionalidades que não existem. Não afirmar que o app ou o TTS funcionam offline. A instalação do app entra na fonte do guia no Prompt 40, e os 16 arquivos são gerados de novo, uma vez só, na revisão final (Prompt 41).

## 2. Geração
- Propor como gerar os 16 arquivos (8 idiomas, PDF e EPUB) a partir do Markdown: de preferência um script em scripts/ que reaproveita os geradores do próprio app (jsPDF e o EPUB de js/epub/), sem dependência nova; outra ferramenta só com justificativa medida. Aguardar aprovação.
- Layout: capa, sumário, cabeçalhos, rodapés, numeração, versão de referência. Acentos e caracteres não latinos (japonês, chinês, russo) legíveis no PDF: medir as opções (rasterizar como os rótulos do app ou embutir uma fonte livre) e escolher com o dono do projeto.
- Capturas com dados fictícios, sem informações pessoais: Reshoot só em Linux ou WSL (`demo/reshoot.toml`); no Windows, o navegador. Reaproveitar `docs/screenshots/` quando a interface não mudou.
- Arquivos em docs/guide/ com códigos reais de idioma (`guide-en.pdf`, `guide-en.epub`). Os EPUBs passam no EPUBCheck sem erros. Os arquivos ficam fora de ARQUIVOS_APP do sw.js.
- Neste prompt, gerar só o guia em inglês.

## Validação
`npm run check`. PDF e EPUB em inglês abrem num leitor real; EPUBCheck sem erros.

## Git
- Branch: `docs/guia-de-uso`.
- Commit: `docs: add the user guide source and PDF/EPUB generation`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Conteúdo, geração escolhida, tratamento dos caracteres não latinos, capturas, arquivos e limitações.
```
