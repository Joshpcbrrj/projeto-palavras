# PROMPT E03 — Tipos de Caderno e de lição, com os modelos prontos

- [ ] Feito

```txt
Escopo: o catálogo de tipos, os campos opcionais `tipo` (Caderno e lição), `campos` e `etiquetas`, a regra de idioma da Decisão 64, o valor inicial de "Estudar" por tipo, a escolha do tipo e do modo de revisão ao criar o Caderno, a escolha do tipo, dos campos e das etiquetas ao acrescentar e editar uma lição, e a exibição no app, no PDF e no EPUB, com a recuperação. Fica para depois: a cifra e a tablatura com letra de largura fixa (horizonte, aprovado no planejamento 04); a estrutura da discografia (Decisão 56, horizonte), por isso o tipo Discografia não aparece na escolha ainda; Matemática (Decisão 60); modelos criados pela pessoa (horizonte); ícones de cada tipo (43); revisão dos materiais com origem (34 a 36, depois desta etapa).

Contexto: Projeto SkillHNotes, etapa E03 da série E (Decisão 48). Decisão 55 (tipos de Caderno e de lição; (d) campos guardados ao trocar o tipo, com a medição do tamanho; (e) etiquetas; (f) origem dos materiais), Decisão 64 (idioma por lição fora do tipo Idiomas), Decisão 53 (b): "Estudar" marcada em Idiomas e desmarcada nos outros tipos, Decisão 22 (idioma-base no tipo Idiomas), Decisões 1, 4, 11 e 13. Catálogo, campos de cada tipo, Caderno misto calculado e princípios 3 e 9 em PLANO-EVOLUCAO.md ("Modelo de dados", "Tipos"). Ler o "Diário de aprendizado" do PLANO-EVOLUCAO.md com o que a E01 e a E02 ensinaram.
Origem: Notion, modalidades de Caderno (contexto/CONFLITOS-E-SOBREPOSICOES.md, C2 e N4; respostas 3 e 4 em saidas/02-decisoes.md; contexto/02-visao-e-expansao.md, seção 3). Depende da E01 (modo de revisão e `estudar`), da E02 (notas) e do Prompt 14 (palavras repetidas), que passa a comparar só lições de estudo do mesmo idioma.

Tarefa: Dar um tipo a cada Caderno e a cada lição, com os modelos prontos e os campos de cada tipo, sem mudar o fluxo de estudo.

## 1. Pré-condições
- A E02 está mesclada na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão (por exemplo, 1/2 modelo, validador, PDF e EPUB; 2/2 telas).

## 2. Levantamento antes de editar
- js/config.js (`TIPOS`, `nomeTipo`, `IDIOMAS`, `IDIOMAS_BASE`, `idiomaBase`).
- js/study/caderno.js (`validarCaderno`, `validarSessao`, `novaSessao`, a checagem `idiomaLicao` e o erro `outroIdioma`), o módulo do modo de revisão da E01 e o das notas da E02.
- js/study/caderno-material.js (`criarCadernoDoMaterial`, `incrementarComMaterial`, `mensagemErroCaderno`), o módulo das palavras repetidas do Prompt 14.
- js/ui/cadernoAcoes.js (`abrirCriarCaderno`, `abrirIncrementarCaderno`, `TEXTOS_CRIAR_CADERNO`), js/ui/cadernoEditar.js (`abrirEditarLicao`) ou os módulos para onde o Prompt 15 os levou.
- js/study/caderno-conteudo.js, js/pdf/caderno.js, js/epub/caderno.js e os leitores da recuperação (`PERDAS`).
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Catálogo
- Em js/config.js, congelado, uma fonte só para telas, validador, PDF, EPUB e i18n: tipos de Caderno (idiomas, musica, poesia, roteiro, livro, frases, anotacoes; discografia fica reservado para a etapa dela), tipos de lição (palavras, frases, texto, letra, poema, roteiro, trecho, anotacao), o modo de estudo do corpo de cada tipo de lição (palavras → palavras; frases → frases; os outros → texto), os tipos de lição sugeridos e o valor inicial de "Estudar" de cada tipo de Caderno, e os campos de cada tipo, com o formato (texto curto ou ano).
- Campos propostos no PLANO-EVOLUCAO.md: letra (artista, música, álbum, ano), poema (autor, obra, ano), roteiro (obra ou projeto, cena), trecho (autor, livro, ano, capítulo, páginas), frases (autor, fonte). Conferir e propor no plano antes de gravar.
- Regras puras num módulo novo (provisório: js/study/notebook-types.js; acrescentar a `ARQUIVOS_APP`): tipo efetivo do Caderno e da lição (com os padrões), tipos de lição permitidos para cada corpo, Caderno misto calculado (lições de mais de um tipo; nunca gravado), valor inicial de "Estudar".

## 4. Modelo (campos opcionais da v1)
- Caderno: `tipo` (sem o campo, idiomas).
- Lição: `tipo` (sem o campo, igual ao `modo`), `campos` (sem o campo, objeto vazio), `etiquetas` (sem o campo, lista vazia).
- Validador: tipo do catálogo e compatível com o `modo` do corpo; `campos` aceita qualquer campo do catálogo, de qualquer tipo (Decisão 55d), com o formato certo; etiquetas sem repetição (maiúsculas e minúsculas não contam), com limite de quantidade e tamanho proposto no plano. Ida e volta idêntica com e sem os campos.
- Trocar o tipo da lição guarda os `campos` que o tipo novo não usa. Medir o efeito no tamanho do JSON com um Caderno grande; se for significativo, parar e perguntar (Decisão 55d prevê apagar com aviso).

## 5. Idioma (Decisão 64)
- Tipo Idiomas: a regra de hoje continua (um idioma-base, material de outro idioma recusado).
- Outros tipos: cada lição tem o próprio idioma no `conteudo.idioma`; o idioma do Caderno é só o padrão das lições novas. A checagem `idiomaLicao` e o erro `outroIdioma` passam a valer só no tipo Idiomas, com teste dos dois lados.
- Palavras repetidas (Prompt 14): só entre lições de estudo do mesmo idioma.

## 6. App
- Criar Caderno: escolher o tipo (padrão Idiomas) e o modo de revisão da E01 (padrão: escada; nos tipos fora de Idiomas, propor o padrão no plano); "Estudar" das lições novas vem do tipo.
- Acrescentar e editar lição: o tipo (os sugeridos do Caderno primeiro, os outros depois), os campos do tipo e as etiquetas.
- Card "Cadernos abertos": o tipo do Caderno, a marca "Misto" quando calculada, e o tipo e as etiquetas de cada lição.
- Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43.

## 7. PDF e EPUB (juntos, montagem única)
- Capa ou painel com o tipo do Caderno; no sumário, o tipo de cada lição quando o Caderno é misto; no início da lição, os campos preenchidos e as etiquetas.
- Escrita não latina pelo caminho de hoje (js/pdf/raster.js). EPUBCheck sem erros.
- Recuperação: ler de volta o tipo, os campos e as etiquetas, ou listá-los em `PERDAS`, com teste.

## 8. Textos nos 8 idiomas
Nomes dos tipos de Caderno e de lição, dos campos, "Misto", etiquetas, opções da criação, mensagens e `PERDAS`, com o teste de paridade.

## 9. Testes (os dois lados de cada condição)
- Catálogo congelado e completo nos 8 idiomas.
- Validador: com e sem os campos (o Caderno de hoje continua igual), tipo incompatível com o corpo, campo fora do catálogo, ano inválido, etiquetas repetidas com maiúsculas diferentes, limites; ida e volta idêntica (JSON, PDF e EPUB completos).
- Idioma: tipo Idiomas recusa outro idioma; tipo Música aceita lições em coreano e inglês no mesmo Caderno.
- Misto calculado; trocar o tipo guarda os campos; "Estudar" inicial em Idiomas e em outro tipo.
- Palavras repetidas só entre lições de estudo do mesmo idioma.
- Telas de criação, acréscimo e edição; PDF e EPUB; recuperação com e sem perda. A cobertura não cai.

## 10. Critérios de aceitação
- Um Caderno de hoje abre como tipo Idiomas e se comporta exatamente como antes.
- Um Caderno de Música criado no app, com letras em dois idiomas, campos e etiquetas, passa por JSON → PDF/EPUB → reabrir com o JSON idêntico, e as lições nascem sem "Estudar".
- O tamanho do JSON com os campos guardados está medido e registrado.

## 11. Parar e perguntar
- Campo ou tipo que não está no PLANO-EVOLUCAO.md nem na Decisão 55; mudança no fluxo de estudo por tipo (princípio 3).
- Efeito significativo no tamanho do JSON (Decisão 55d).
- Qualquer mudança no pacote ou em campo existente do Caderno.
- Ideias novas (cifra, discografia, ícones) vão para o relatório.

## 12. Documentação
docs/FORMATO-CADERNO.md (campos, catálogo, regra de idioma), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md, docs/ARQUITETURA.md (catálogo e módulo de tipos) e o CHANGELOG.

## Validação
`npm run check`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): criar um Caderno de cada tipo, acrescentar lições de tipos diferentes, trocar o tipo de uma lição, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/caderno-tipos`.
- Commit: `feat: add notebook and lesson types with ready-made templates`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Catálogo e campos, regra de idioma, telas, o que aparece no PDF e no EPUB, recuperação e perdas, tamanho do JSON medido, testes (com números), cobertura e o que os Prompts 34 a 36 precisam rever.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
