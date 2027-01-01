# PROMPT 39 — Dois vídeos demonstrativos (desktop e celular)

**Critério da revisão de qualidade (Decisão 94)** — Gerar vídeos só com material sintético e registrar a versão exibida. Revalidar após o 40.

- [ ] Feito

> **Ajuste da Decisão 81 (17/12/2026):** Os roteiros dos vídeos seguem o fluxo por conteúdo (Decisão 80): criar um conteúdo por um cartão de tipo, salvar avulso, adicionar a um Caderno, escrever a Nota e baixar o livro. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: vídeos, legendas e GIF, sem mudar o app.

Contexto: O projeto já tem demo em vídeo e GIF em `docs/demo/`, com roteiro versionado em `demo/storyboard.toml` e gravação via Reshoot. Este prompt atualiza a demo; não cria uma do zero.

Pré-requisito: Reshoot funciona só em Linux ou WSL (`reshoot run demo/reshoot.toml`). Em Windows, executar pelo WSL. Decisão 7: legendas em inglês, português e espanhol, uma para cada README. Antes de gravar, perguntar ao dono do projeto sobre a narração (sem narração ou em qual idioma).

Tarefa: produzir dois vídeos com o título "Learn languages your way" na imagem (Decisão 21; nas legendas, "Aprenda idiomas do seu jeito" e "Aprende idiomas a tu manera"): (1) desktop, parecido com a demo atual; (2) uso no celular. Os dois mostram o PDF e o EPUB e terminam com o Caderno de Estudos.

## 1. Roteiro
Criar `demo/storyboard-desktop.toml` e `demo/storyboard-mobile.toml` a partir de `demo/storyboard.toml`.
- Vídeo desktop: apresentação, tela inicial, modo Texto com destaque, modo Frases, modo Palavras, exportação PDF e EPUB (incluindo o kit EPUB + MP3), reabertura de um EPUB na tela Revisar, progresso JSON e, por último, o Caderno: criar, incrementar enviando o EPUB do Caderno, revisar uma lição pelos modos de estudo ("Concluir revisão" e "Lembrei"), gerenciar o Caderno em PDF (ver as páginas, apagar uma página, mudar a ordem e marcar itens como "Entendi" ou "Revisar") e baixar o novo JSON, PDF e EPUB.
- Vídeo celular: os mesmos fluxos principais adaptados à tela pequena, incluindo a exportação EPUB e o Caderno no final, com o Gerenciar Caderno visto como EPUB. Se possível, mostrar o EPUB baixado aberto num leitor do celular.
- Ambos começam com o título "Learn languages your way" e terminam com a frase "Your content. Your pace. Your study materials."
- Se o Reshoot não suportar captura de celular, gravar no aparelho real ou no emulador e registrar a ferramenta usada.
- Legendas em inglês, português e espanhol (Decisão 7), sincronizadas com o mesmo vídeo.
- Não simular funcionalidades. Só mostrar o que existe.

## 2. Produção
- Dados fictícios. Interface real.
- Legendas em SRT, editáveis.

## 3. Arquivos
- `docs/demo/demo-desktop.mp4` e `docs/demo/demo-mobile.mp4`, cada um com os seus `.srt`.
- Um GIF leve para o README (`docs/demo/demo-readme.gif`).
- Remover os arquivos `demo-final*` antigos quando os novos estiverem no README.
- Atualizar `demo/accepted/` apenas se o Reshoot exigir.

## 4. README
- Atualizar o GIF e os links dos dois vídeos em README.md, README.pt-BR.md e README.es.md, cada um com as legendas do seu idioma.
- Verificar caminhos relativos no GitHub (o teste de links do Prompt 35 cobre).

## Plano antes de gravar
Apresentar os dois roteiros e aguardar aprovação.

## Validação
Vídeos abrem, legendas sincronizadas, GIF com tamanho razoável, links do README funcionam, cenas refletem a interface atual, EPUB aparece nos dois vídeos. `npm run check` passando, com o teste de links da documentação.

## Git
- Branch: `docs/demo-atualizada`.
- Commit: `docs: update demo videos and README gif`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Arquivos atualizados, cenas de cada vídeo, testes e limitações.
```
