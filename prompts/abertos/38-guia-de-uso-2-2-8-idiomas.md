# PROMPT 38 — Guia de uso (2/2): 8 idiomas e botão no topo

**Critério da revisão de qualidade (Decisão 94)** — Conferir oito idiomas e três ações do manual. Testar arquivos sem conexão depois do download.

- [ ] Feito

> **Ajuste da Decisão 74 (e) (12/12/2026):** O item 3 muda: em vez de um botão que abre a escolha, a faixa "Manual do app" no topo da tela inicial (o lugar foi criado pela [E13](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md)) mostra três opções sempre visíveis: "Ver na tela" (uma subtela que lê o guia do idioma da interface, com as imagens, o sumário e o caminho de volta), "⬇ PDF" e "⬇ EPUB". Este prompt liga a faixa (a lista dos guias existentes que a E13 deixou) e cria a subtela "Ver na tela", com teste de ponta a ponta e o axe. A mensagem sem internet vale para as três opções; os arquivos do guia continuam fora de `APP_FILES` até o Prompt 40 decidir. Ver a demo em [planejamento/saidas/E13-tela-inicial-demo.png](../planejamento/saidas/E13-tela-inicial-demo.png).

> **Ajuste da Decisão 81 (17/12/2026):** Os textos do guia nos 8 idiomas usam "conteúdo" e "Marcador" (Decisões 77 e 81c) e o roteiro do fluxo por conteúdo (Decisão 80), como no Prompt 37. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Publicar no Manual os exemplos originais da parte 1, com download opcional. Testar links e abertura nos oito idiomas. Não exigir download para ler o guia (Decisão 79).

Escopo: traduções do guia, os 16 arquivos e o botão no topo.

Contexto: Projeto SkillHNotes. Decisão 27. O Prompt 37 criou o guia em inglês e a geração dos arquivos.

Tarefa: Traduzir o guia para os outros 7 idiomas de IDIOMAS_INTERFACE, gerar os 16 arquivos e criar o botão do guia no topo do app.

## 1. Tradução
- docs/guide/source/<idioma>.md para pt-BR, es-ES, fr-FR, ja-JP, zh-CN, ru-RU e it-IT, com a mesma estrutura do inglês e a terminologia da própria interface em cada idioma.
- Teste: os 8 arquivos-fonte têm os mesmos títulos de seção, na mesma ordem.

## 2. Arquivos
- Exatamente 8 PDFs e 8 EPUBs em docs/guide/, idioma correto em cada um, EPUBCheck sem erros, imagens legíveis.

## 3. Botão "Guia de uso" no topo
- No lugar previsto pelo redesign (Prompt 28): o botão abre as duas opções, PDF e EPUB, do idioma da interface; a pessoa escolhe o formato. Com a interface em japonês, vale o guia ja-JP em qualquer escrita (Prompt 17).
- Mensagem clara se o arquivo não existir ou não puder ser baixado (sem internet). Não traduzir o guia em tempo real.
- Textos nos 8 idiomas.

## 4. Documentação
- Link do guia nos três READMEs e no índice da documentação técnica. CHANGELOG com a versão nova. Marcar R1 no plano (com o nome novo: guia de uso).

## Validação
`npm run check`. Botão testado nos 8 idiomas; PDFs e EPUBs abertos num leitor real.

## Git
- Branch: `docs/guia-de-uso-idiomas`.
- Commit: `feat: add the user guide button with PDF and EPUB in 8 languages`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Traduções, 16 arquivos, botão, testes e limitações (sem revisão de falante nativo, se for o caso).
```
