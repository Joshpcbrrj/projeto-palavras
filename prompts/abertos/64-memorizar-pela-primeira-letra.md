# PROMPT 64 — Memorizar pela primeira letra

**Critério da revisão de qualidade (Decisão 94)** — Respeitar grafemas e escrita sem separação por espaços. Conferir versões com pontuação.

- [ ] Feito

```txt
Escopo: exercício de memorização em que a frase vai sumindo aos poucos até restar só a primeira letra de cada palavra, para decorar versículos, poemas, letras e falas. Fica fora: mudar a escada de revisão e dar nota.

Contexto: Projeto SkillHNotes. Decisões 37, 38, 41 e 43. Os prompts anteriores a este na fila já estão concluídos: os materiais com origem estudam as frases embaralhadas e depois o texto na ordem, os textos sagrados têm a referência de cada versículo (Prompt 25), e as camadas do texto mostram forma latina, original e tradução (Prompt 24). Esconder as palavras aos poucos, deixando só a primeira letra, é uma técnica clássica para decorar textos.

Tarefa: Criar o exercício "Memorizar" no fim do texto na ordem e na revisão.

## 1. Levantamento antes de editar
- Ler o fim do estudo dos materiais com origem (Prompts 19 a 21), a revisão (22, feito), o completar o texto (Prompt 21) e as camadas (Prompt 24). Apresentar o plano e aguardar aprovação.

## 2. Exercício
- Etapas, uma frase ou um versículo por vez, com a voz disponível a qualquer momento: (1) o texto inteiro; (2) algumas palavras viram só a primeira letra; (3) metade; (4) só as primeiras letras ("N p e o V" para "No princípio era o Verbo"); (5) nada, só a referência ou o número da linha. A pessoa avança ou volta de etapa quando quiser.
- Em escrita não latina, as primeiras letras saem da forma latina (Prompt 24), com o original disponível ao tocar. A pontuação fica visível, para ajudar o ritmo.
- Opcional: dizer ou digitar a frase na última etapa e comparar (sem nota), reaproveitando a comparação do ditado.

## 3. Onde aparece
- No fim do texto na ordem dos materiais com origem e dos textos sagrados, e na revisão das lições. Sem campo novo: a etapa alcançada não é guardada (a revisão continua com "Entendi", "Revisar", "Lembrei" e "Preciso rever").
- No PDF e no EPUB, uma página opcional "Para memorizar" com o texto só com as primeiras letras, escolhida no download (Decisão 42).

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: as cinco etapas, avançar e voltar, palavras com hífen, apóstrofo, números e pontuação, escrita não latina pela forma latina, referência do versículo na última etapa, comparação opcional, página "Para memorizar" no PDF e no EPUB, textos nos 8 idiomas e teste de ponta a ponta (decorar um versículo).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir com um versículo, um poema e uma letra em coreano.

## Git
- Branch: `feat/memorizar-primeira-letra`.
- Commit: `feat: add first-letter memorization practice`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Etapas, regras das primeiras letras, onde aparece, testes e limitações.
```
