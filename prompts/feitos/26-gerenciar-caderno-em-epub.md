# PROMPT 26 — Gerenciar Caderno em EPUB

- [x] Feito

> **Ajustes do planejamento 04 (10/12/2026):** A tela do Gerenciar em EPUB ganha os mesmos controles do modo de revisão e de "Estudar esta lição" que o Prompt 25 (PDF e EPUB andam juntos). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: tela do EPUB, reutilizando o 21 e o 22, e a entrada no menu.

Contexto: Projeto "Aprendendo Palavras". Fase P8 do PLANO-DE-MELHORIAS.md (P8c). Os Prompts 24 e 25 já estão concluídos (operações puras, mapa de páginas e histórico no 21; tela do PDF e menu dividido no 22). Decisão 8: o Gerenciar Caderno é dividido por formato.

Tarefa: Criar a seção "Gerenciar Caderno (EPUB)", com as mesmas ações do PDF, sobre o EPUB do Caderno.

## 1. Levantamento
- Ler a tela do Prompt 25 e o gerador e o leitor do EPUB do Caderno (Prompt 6).
- Reutilizar as operações puras do Prompt 24. Não duplicar lógica; o que for comum às duas telas vai para um módulo compartilhado.

## 2. Tela "Gerenciar Caderno (EPUB)"
- Rota própria (por exemplo, `#/gerenciar-epub`). Aceita o EPUB do Caderno e o JSON do Caderno, validados antes de qualquer coisa.
- Visualizador: os capítulos reais do EPUB, num iframe com `sandbox` sem `allow-scripts` e com CSP que bloqueia scripts, com navegação por capítulo (uma lição por capítulo) e pelo sumário. Nada do arquivo é executado.
- Técnica e CSP (apresentar e aguardar aprovação, Decisão 21): o index.html não tem `frame-src`, então vale `default-src 'self'`, que bloqueia `iframe` com endereço `blob:`. O app precisa ler cliques e a seleção de texto no visualizador (o Prompt 33 usa a seleção), o que um `sandbox` sem `allow-same-origin` impede. Comparar `srcdoc` com `sandbox="allow-same-origin"` (sem `allow-scripts`) e o XHTML já limpo desenhado na própria página. Se a CSP mudar, atualizar o teste dela.
- Páginas: o EPUB não tem página fixa. "Página" aqui é a mesma divisão de itens do PDF (mapa de páginas do Prompt 24, calculado com os mesmos parâmetros do PDF), mostrada como seção numerada dentro do capítulo, para que "apagar página" apague os mesmos itens nos dois formatos.
- Mesmas ações do Prompt 25: apagar lição e página, mudar a ordem, mudar a data de revisão, "Entendi" e "Revisar" individual e em lote, confirmação, desfazer, alterações pendentes, prévia sob demanda e aviso ao sair.
- Mesmo recálculo do Status do caderno, da situação das revisões, do sumário e das repetidas do Prompt 24, sem contar dia de estudo.

## 3. Saída
- "Baixar novo Caderno": novo JSON e novo EPUB, com `novaVersaoCaderno` uma vez por download, `cadernoParaDownload` e o download do Prompt 10 (dois modos, ZIP e um botão por arquivo). O PDF fica em botão separado.
- Arquivo enviado intocado. Falha do EPUB não impede o download do JSON.

## 4. Menu
- Acrescentar "Gerenciar Caderno (EPUB)" na área EPUB da tela inicial.

## 5. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/FORMATO-CADERNO.md, docs/FORMATO-EPUB.md (seções numeradas), docs/ARQUITETURA.md e o CHANGELOG com a versão nova. Marcar no plano os itens de P8 da parte EPUB (P8c e P8e).
- Testes: visualizador sem execução de scripts, CSP conferida pelo teste, leitura da seleção de texto, navegação por capítulo, seções iguais às páginas do PDF, cada ação, desfazer, aviso ao sair, arquivo inválido recusado, ida e volta JSON → EPUB → reabrir com o Caderno idêntico, e o mesmo Caderno editado pelo PDF e pelo EPUB dando o mesmo JSON.

## Validação
`npm run check`. Conferir no navegador, nos temas claro e escuro e no celular. Abrir o EPUB baixado num leitor real.

## Git
- Branch: `feat/caderno-gerenciar-epub`.
- Commit: `feat: add notebook manager for EPUB`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tela, visualizador, técnica do iframe e CSP, seções, arquivos, testes e limitações.
```
