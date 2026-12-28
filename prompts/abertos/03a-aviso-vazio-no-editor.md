# PROMPT 3a — Corrigir a faixa vazia dos avisos no editor e nos diálogos

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Correção pequena, sem ciclo 05 depois.

## Objetivo

O editor geral deixa de mostrar uma faixa amarela vazia embaixo da Nota.

## Estado atual

O aviso de erro nasce sem texto e só recebe a mensagem depois, mas `.notebook-notice` (`css/screens/notebook.css`) já lhe dá fundo e espaçamento. O mesmo elemento aparece em três lugares:

| Lugar                  | Elemento                                                 |
| ---------------------- | -------------------------------------------------------- |
| Editor geral           | `[data-content-status]`, em `js/screens/content/form.js` |
| "Adicionar ao caderno" | `[data-add-status]`, em `js/screens/content/add.js`      |
| Etiquetas              | `[data-tags-status]`, em `js/ui/lessonDetailsForm.js`    |

Visto no ciclo 05 do Prompt 3, em claro e escuro, em 1280, 390 e 320 px. Vem de 18/12/2026, antes da Nota. Não há perda de dados.

## Escopo e exclusões

Só a aparência do aviso vazio. Mensagens, momento em que aparecem e o resto do visual não mudam.

## Requisitos

- **Decidido (102):** sem texto, o aviso não ocupa espaço nem mostra fundo, nos três lugares.
- **Decidido:** o elemento continua no documento com `role="alert"`, para o leitor de tela anunciar a mensagem quando ela chegar. Não usar `hidden` nem recriar o elemento a cada erro.
- **Analisar no plano:** `.notebook-notice:empty`, como `.save-status:empty` já faz, e se o template deixa espaço em branco dentro do elemento, o que impediria o `:empty`.

## Testes e aceite

- Ponta a ponta: nos três lugares, sem altura visível quando vazio; com um erro, visível e anunciado; depois de corrigir, some de novo.
- `tests/stylesheets.test.js`: atualizar o hash e o número de regras de referência.
- Aceite: capturas em claro e escuro, em 1280 e 320 px, sem a faixa.

## Documentação

CHANGELOG ("Corrigido") e a versão 3.50.1, por `npm run version:plan` e `version:apply`.

## Rastreabilidade

ID novo da [Decisão 102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): provar que o aviso vazio some sem deixar de ser anunciado.

## Encerramento

Branch `fix/empty-editor-notice`; commit `fix: hide empty notices in the editor`. Depois do merge, o Prompt 3b.
