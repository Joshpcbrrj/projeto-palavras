# PROMPT 62 — Escrever com as palavras novas

**Critério da revisão de qualidade (Decisão 94)** — Testar seleção vazia e preservar o texto criado pela pessoa ao mudar de exercício.

- [ ] Feito

```txt
Escopo: depois de uma lição, a pessoa escreve frases usando o vocabulário estudado, ouve o que escreveu e pode guardar o texto como "Meu texto". Fica fora: correção automática por IA ou por serviço externo e nota de desempenho.

Contexto: Projeto SkillHNotes. Decisões 37 e 39. Os prompts anteriores a este na fila já estão concluídos: o glossário do Caderno (Prompts 56 e 57) lista as palavras de cada lição, e o material com origem tem o tipo "Meu texto" (Prompt 19). Usar uma palavra numa frase própria é um passo além de reconhecê-la; ouvir a própria frase ajuda a notar o que soa estranho.

Tarefa: Criar o exercício "Escrever com as palavras novas" no fim da lição e na revisão.

## 1. Levantamento antes de editar
- Ler o fim da lição e a revisão (22, feito), o glossário (Prompts 56 e 57), o tipo "Meu texto" (Prompt 19) e a leitura em voz alta. Apresentar o plano e aguardar aprovação.

## 2. Exercício
- O app mostra as palavras da lição (ou as marcadas "Revisar") e um campo de texto com o corretor ortográfico do navegador no idioma do material (atributos lang e spellcheck), sem enviar nada a serviço nenhum.
- Enquanto a pessoa escreve, as palavras da lista usadas ficam marcadas. "Ouvir" lê o texto com a voz do idioma; em japonês, aceita rōmaji (Prompt 18).
- Sem nota nem "certo e errado": é prática livre. A pessoa pode pular.

## 3. Guardar
- "Guardar como Meu texto" cria um material do tipo "Meu texto" (título sugerido: "Frases com a Lição N" e a data), que pode virar lição do Caderno como qualquer material. Nada é guardado no site: o texto vai para o arquivo que a pessoa baixa.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: lista das palavras da lição e das marcadas, marcação das palavras usadas (com acentos, maiúsculas e flexões simples), lang e spellcheck no campo, "Ouvir", rōmaji, pular, guardar como "Meu texto" e acrescentar ao Caderno, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check`. Conferir o corretor do navegador e a voz em dois idiomas.

## Git
- Branch: `feat/escrever-com-palavras-novas`.
- Commit: `feat: add writing practice with the lesson's new words`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Exercício, marcação das palavras, como guardar, testes e limitações.
```
