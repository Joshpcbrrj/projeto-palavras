# Decisão pendente 04 — "Lição" → "Conteúdo" no PDF, no EPUB e na recuperação

- [x] Respondida

Origem: análise da fila sob a Decisão 80 (a). Conflito entre a decisão e a regra dos formatos do `CLAUDE.md`.

## Contexto

A Decisão 80 (a) troca "Lição" por "Conteúdo" na interface nos 8 idiomas, no PDF, no EPUB, no calendário e no guia. No livro, cada conteúdo mostra "Título: …" e "Tipo: …" (a demo mostra "CONTEÚDO 13", "Título: Texto teste", "Tipo: Texto de idiomas"). Os nomes internos continuam, e o nome do campo no formato final fica para o Prompt 46.

A recuperação do Caderno pelas páginas ("Refazer o JSON", para o PDF leve ou o arquivo convertido fora do app) lê os rótulos visíveis: a etiqueta "LIÇÃO N · MODO", as entradas do sumário "Lição N · Modo · título", os avisos "já estudada na Lição N" e os rótulos dos links "(Lição N · título)" (`js/study/notebook-recovery.js:165`, `:181`, `:234`, `:455`; `js/pdf/notebook-recovery.js:14`, `:595`; `js/epub/notebook-recovery.js:169`, `:310`). Se os arquivos novos disserem "CONTEÚDO N", a recuperação precisa ler o rótulo novo. Para continuar recuperando os PDFs e EPUBs já baixados, precisa ler também o antigo.

A regra dos formatos do `CLAUDE.md` diz: "mudança incompatível exige nova versão do marcador, sem leitura da versão anterior nem migração… Não criar camada de compatibilidade". O JSON embutido no PDF e no EPUB completos não muda. Só a recuperação pelas páginas depende dos rótulos.

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta.
- **Evidência:** Decisão 80 (a); demo `fluxo-por-conteudo-demo.png` (item 4, "O conteúdo no livro"); regra dos formatos do `CLAUDE.md`; os arquivos de recuperação citados acima; cerca de 155 textos com "Lição" ou "lições" no catálogo `js/i18n/en-US.js` (e o mesmo em cada idioma).
- **Alternativas e consequências:**

| Alternativa                                                                                                                                                                                      | Consequências                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Manter como está até a 4.0: "Lição" na interface e nos arquivos, e "Conteúdo" em tudo só no Prompt 46                                                                                         | Sem risco para a recuperação e sem exceção à regra. A tela da Decisão 80 chega dizendo "Lição", diferente da demo aprovada, por todo o Bloco C e o Bloco D.                                                                                                                                                                           |
| B. Interface já na etapa da Decisão 80; PDF e EPUB só no Prompt 46, junto com o Caderno v2                                                                                                       | A recuperação dos arquivos v1 continua intacta, e a troca nos arquivos vai junto com a conversão da v1 (Prompt 65). Durante meses a tela diz "Conteúdo" e o livro baixado diz "Lição", e o guia de uso (Prompts 51 e 52) precisa explicar as duas palavras.                                                                           |
| C. Interface e arquivos juntos na etapa da Decisão 80; a recuperação lê os rótulos novos e os antigos ("Lição"), como exceção aprovada à regra dos formatos, limitada aos rótulos da recuperação | Tela e livro iguais desde a etapa, como na demo. Os arquivos já baixados continuam recuperáveis. É uma exceção à regra, pequena e testada (os dois rótulos, nos 8 idiomas), registrada na decisão. O JSON embutido não muda e o marcador continua o mesmo. O Prompt 47 tira a leitura do rótulo antigo junto com os formatos antigos. |
| D. Interface e arquivos juntos, sem ler o rótulo antigo                                                                                                                                          | Sem exceção à regra. Um PDF leve baixado antes da troca deixa de ser recuperável pelas páginas: perda real para quem só guardou o PDF leve.                                                                                                                                                                                           |

- **Recomendação:** C. Mantém a tela e o livro com a mesma palavra, como a 80 (a) pede, sem tirar de ninguém a recuperação de um arquivo já baixado. A exceção fica restrita aos rótulos da recuperação e termina no Prompt 47.
- **Bloqueio ou retomada:** bloqueia o plano da etapa da Decisão 80 (a parte dos arquivos, sugerida para a 2/2 na questão 03) e a reescrita dos Prompts 46, 47, 51 e 52. Retomada: antes da reescrita da fila.
- **Critério de aceite:** a escolha registrada em `DECISOES.md` e, na C, a exceção escrita na regra dos formatos do `CLAUDE.md`. Na etapa: um PDF leve e um EPUB gerados antes da troca e outros gerados depois são recuperados com o mesmo resultado (fixtures em `tests/fixtures/recuperar/`). O `npm run epubcheck` passa.

## Prompts afetados

Etapa da Decisão 80, E16, E17 (os nomes "modo por lição" e "limite de lições"), 43, 46, 47, 51, 52 e o `CLAUDE.md` (regra "Termo 'Lição' → 'Conteúdo'").

## Resposta do dono

Respondida em 17/12/2026. **Alternativa C:** interface e arquivos trocam juntos na etapa da Decisão 80, e a recuperação lê os rótulos novos e os antigos até o Prompt 47, como exceção aprovada à regra dos formatos, limitada aos rótulos da recuperação.

Observação do dono: "preciso trocar o rótulo de 'lição N' para 'conteúdo N' pra ficar compatível com a mudança que fizemos de lição para conteúdo." A etiqueta do livro passa a ser "CONTEÚDO N" (e "Conteúdo N" no sumário, nos avisos e nos rótulos dos links), nos 8 idiomas.
