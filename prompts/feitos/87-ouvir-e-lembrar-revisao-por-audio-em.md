# PROMPT 87 — "Ouvir e lembrar": revisão por áudio em Palavras e Frases

- [x] Feito (encerrado)

> **Encerrado sem execução (Decisões 49 e 81 (l), 17/12/2026):** a Decisão 49 já o encerrava; a Decisão 81 registra o encerramento sem executar o prompt. O texto abaixo é o registro do pedido.

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Encerrado pela Decisão 49: a escuta ativa já existe. Executar só para registrar o encerramento. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: um modo de revisão em que a pessoa ouve o item, tenta lembrar o significado e só depois vê a resposta. Se a escuta ativa já fizer isso, só registrar o encerramento.

Contexto: Projeto SkillHNotes. A análise externa sugeriu ligar listening e memória. A escuta ativa já toca o item e revela o texto; falta saber se revela o significado. A revisão do Caderno usa os modos de estudo (Decisão 23), com "Entendi" e "Revisar".

Tarefa: Conferir a escuta ativa e, se for o caso, criar o modo "Ouvir e lembrar".

## 1. Levantamento antes de editar
- Ler a escuta ativa, os flashcards, o quiz (H4) e a revisão do Caderno. Mostrar ao dono do projeto o que a escuta ativa revela e aguardar a decisão: novo modo, opção dentro da escuta ativa, ou encerramento.

## 2. Modo (se aprovado)
- O item toca sem texto. "Mostrar" revela o item e o significado ou a tradução; a pessoa marca "Entendi" ou "Revisar".
- Itens sem significado revelam só o texto, com o aviso de que o material não tem significado para esse item.
- Disponível nos materiais avulsos e na revisão do Caderno, nas mesmas regras de ordem aleatória e velocidade.

## 3. Textos, documentação e testes
- Textos nos 8 idiomas. Guia de uso, arquitetura, CHANGELOG com a versão nova. Marcar no plano.
- Testes: ordem, revelar, item sem significado, marcação levada ao progresso e à revisão do Caderno, teclado, textos nos 8 idiomas e ponta a ponta. No encerramento, só o registro no plano.

## Validação
`npm run check`. Conferir no navegador e no celular com voz real.

## Git
- Branch: `feat/ouvir-e-lembrar` (ou `docs/encerrar-ouvir-e-lembrar`).
- Commit: `feat: add listen-and-recall review mode` (ou `docs: record that active listening covers audio recall`).
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
O que a escuta ativa já fazia, decisão, modo criado, testes e limitações.
```
