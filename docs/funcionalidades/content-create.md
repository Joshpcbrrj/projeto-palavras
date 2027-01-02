# Criar conteúdo e o editor geral

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Tela inicial, seção "Criar conteúdo": cartões Documentação, Diário, Música e Conteúdo livre, e "Mais tipos" (Receita, Poema, Roteiro, Trecho, Anotação e Frases). Rota `#/conteudo/<tipo>`, e, em Idiomas, "Texto com tradução" (`#/conteudo/traduzido`)                                                                                                                                                                                                                                                                                                                                                                                       |
| Módulos  | [`study/content-editor.js`](../../js/study/content-editor.js), [`study/home-actions.js`](../../js/study/home-actions.js) (`CONTENT_CARDS`, `MORE_CONTENT_TYPES`), [`screens/ContentEditorScreen.js`](../../js/screens/ContentEditorScreen.js), [`screens/content/form.js`](../../js/screens/content/form.js), [`ui/noteToolbar.js`](../../js/ui/noteToolbar.js), [`study/passage-translations.js`](../../js/study/passage-translations.js), [`ui/passageTranslations.js`](../../js/ui/passageTranslations.js)                                                                                                                                  |
| Testes   | [`content-editor.test.js`](../../tests/content-editor.test.js), [`content-editor-screen.test.js`](../../tests/content-editor-screen.test.js), [`content-note.test.js`](../../tests/content-note.test.js), [`content-note-screen.test.js`](../../tests/content-note-screen.test.js), [`home-actions.test.js`](../../tests/home-actions.test.js), [`e2e/content.spec.js`](../../e2e/content.spec.js), [`passage-translations.test.js`](../../tests/passage-translations.test.js), [`translated-content-screen.test.js`](../../tests/translated-content-screen.test.js), [`e2e/translated-content.spec.js`](../../e2e/translated-content.spec.js) |
| Formatos | Pacote v3 com `tipoConteudo` e `campos`: [FORMATO-PDF, "Conteúdo avulso"](../FORMATO-PDF.md#conteúdo-avulso-3440-prompt-3-parte-1b-decisões-81a-e-83f-a-83h)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Decisões | 80 (fluxo por conteúdo), 81(b, e, f) (cartões e tipos), 83 (editor geral e o de Idiomas), 87 (integridade do editor), 101 (Nota de cada conteúdo), 125 (Texto com tradução)                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Origem   | [Estabilização 01](https://github.com/Joshpcbrrj/projeto-palavras/blob/a6b1f84b71d605fcb245e9a3a1f67c4315630e26/prompts/estabilizacao/feitos/01-integridade-do-editor.md) · O editor geral vem do [Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md) (feito)                                                                                                                                                                                                                                                                          |

## Objetivo

Escrever um conteúdo de qualquer tipo, que nasce avulso e pode ir depois para um Caderno.

## Fluxo normal

1. O cartão, ou o "Novo conteúdo" do [visualizador de arquivos](open-file.md#usar-o-trecho) (já com o trecho e os campos que o arquivo informa), abre o editor geral com o tipo: tipo, idioma do conteúdo, título, os campos do tipo e o campo **Texto** ("Escreva como quiser: as quebras de linha ficam."). Embaixo do Texto, a **Nota (opcional)**, com a barra de formatação (negrito, itálico, três títulos, lista, lista numerada e checkbox).
2. No Diário, o campo Data vem com hoje ("Vem com a data de hoje; dá para mudar.").
3. Ao lado, a prévia "Como aparece no livro", com a Nota formatada no fim, sob o título "Nota". Sem Nota, nada aparece. No celular, as abas "Editar" e "Ver no livro".
4. Para guardar: [Salvar avulso](content-save-standalone.md) ou [Adicionar ao caderno](content-add-to-notebook.md).

## Texto com tradução

O quarto cartão de [Idiomas](home-screen.md) (Decisão 125). A pessoa escreve ou cola o texto, escolhe o idioma dele e o da tradução, e o editor mostra um campo de tradução embaixo de cada trecho.

- Corrigir um trecho mantém a tradução dele e a dos outros, também quando há trechos iguais. Ao dividir um trecho, a tradução fica no maior pedaço.
- Reabrir um arquivo já estudado e salvar de novo mantém os trechos "Revisar" e a revisão marcada.
- Dá para salvar antes do fim: o editor conta as traduções escritas ("2 de 5") e marca os trechos que faltam. No livro, o trecho sem tradução mostra "…"; ao reabrir, o campo volta vazio.
- A prévia traz cada trecho com a tradução embaixo.
- "Estudar agora" abre o texto em [Textos](study-text.md), com a tradução. Como ainda não foi salvo, sair de lá pergunta antes. O botão não aparece no "Novo conteúdo" de um Caderno: ali, o conteúdo entra no Caderno e se estuda no card.
- Uma versão do app anterior à 3.66.0 recusa o Caderno com este tipo: é preciso atualizar o app.

## Alternativas e cancelamento

- O cartão **Idiomas** leva à subpágina de estudo, e não ao editor ([Textos](study-text.md), [Frases](study-sentences.md), [Palavras](study-words.md)). Em "Mais tipos", Frases (citações) abre a tela de Frases.
- O cartão **Ler** abre o menu dos formatos ([Abrir arquivo](open-file.md)).
- Trocar o tipo no editor guarda os campos que o tipo novo não usa.
- Sair com algo escrito e não salvo pergunta antes ("Sair sem salvar?", com "Continuar editando").

## Regras e limites

- O Texto mantém os espaços e as quebras de linha, inclusive o recuo da primeira linha, que põe o acorde sobre a sílaba. Só saem as linhas vazias do começo e os espaços do fim.
- Acima de 100 mil letras, a prévia espera uma pausa na digitação.
- **Nota:** Markdown simples, até 10.000 caracteres. Acima disso, salvar ou adicionar é recusado com "A nota passou do limite de 10.000 caracteres.", e o texto fica inteiro no campo. A barra não tem link. A Nota também conta como algo não salvo ao sair.
- Um conteúdo de Palavras, Frases ou Texto reaberto mantém o texto só para leitura, mas a Nota pode mudar.
- Título e campos de texto: até 200 caracteres. Ano de 1 a 9999. Data real `AAAA-MM-DD`.
- As etiquetas vão para o Caderno; o avulso ainda não as guarda ("As etiquetas vão para o Caderno; o conteúdo salvo avulso ainda não as guarda.").
- O corpo é texto simples. Documentação, Diário e Conteúdo livre ainda não têm editor próprio.

## Privacidade

O conteúdo fica só na memória da página até ser salvo. O teste de ponta a ponta confere que nada vai para o armazenamento do navegador.

## Acessibilidade e idiomas

Rótulos em todos os campos, abas acessíveis no celular, nada passa da tela em 320 px. Textos nos 8 idiomas.

## Evolução

Editor Markdown estilo Joplin ([Prompt 10](../../prompts/abertos/10-editor-markdown-completo.md)), Música com blocos ([Prompts 11 a 11e](../../prompts/abertos/11-musica-pesquisa-e-contrato.md)), Conteúdo livre completo ([Prompt 13](../../prompts/abertos/13-conteudo-livre.md)) e subtelas ([Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md)).
