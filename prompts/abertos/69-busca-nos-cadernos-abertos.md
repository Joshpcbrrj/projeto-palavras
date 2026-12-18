# PROMPT 69 — Busca nos Cadernos abertos

**Critério da revisão de qualidade (Decisão 94)** — Definir escopo de busca, acentos e atualização ao fechar um Caderno sem persistir índices.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** A busca inclui as notas (Decisão 57). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** A busca procura também na Nota de cada conteúdo (Decisão 81d), além das notas gerais do Caderno. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: procurar uma palavra, expressão ou frase em todos os Cadernos e materiais abertos e ir direto para a lição. Fica fora: busca na internet, índice guardado no navegador e busca por significado.

Contexto: Projeto SkillHNotes. Decisões 37, 41, 44 e 45. Os prompts anteriores a este na fila já estão concluídos. O glossário (Prompts 56 e 57) já reúne o vocabulário de um Caderno, e as camadas do texto (Prompt 24) calculam a forma latina. Com vários Cadernos (Decisão 44), "em que lição eu vi essa palavra?" vira uma pergunta do dia a dia.

Tarefa: Criar a busca nos Cadernos abertos.

## 1. Levantamento antes de editar
- Ler o glossário (Prompt 56), a normalização de texto do app (acentos, maiúsculas), as camadas (Prompt 24), as traduções e notas da pessoa (Prompt 21) e a abertura de vários Cadernos. Medir o tempo da busca num Caderno grande. Apresentar o plano e aguardar aprovação.

## 2. Busca
- Um campo de busca na tela Revisar. Procura nos itens, nas traduções e nas notas da pessoa, sem diferenciar acentos e maiúsculas, e também pela forma latina (procurar "sarang" acha 사랑; "tokyo" acha 東京 quando houver leitura).
- Resultado: o trecho com a palavra destacada, o Caderno, a lição e a origem (Música, Livro, versículo). Tocar no resultado abre a lição no lugar certo. Botão para ouvir o trecho.
- Tudo em memória, a cada busca, sem índice guardado.

## 3. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: um e vários Cadernos, acentos e maiúsculas, forma latina (coreano, japonês com leitura, russo, grego), traduções e notas, expressão com mais de uma palavra, nenhum resultado, destaque no trecho, abrir a lição, desempenho num Caderno grande, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check`. Conferir a busca no celular com três Cadernos abertos.

## Git
- Branch: `feat/busca-nos-cadernos`.
- Commit: `feat: search across open notebooks`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Onde busca, regras de normalização, forma latina, desempenho, testes e limitações.
```
