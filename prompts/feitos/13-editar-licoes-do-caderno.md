# PROMPT 13 — Editar Lições Do Caderno

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fases P5d, P5e e P5h do PLANO-DE-MELHORIAS.md e Decisão 19. O Prompt 12 já está concluído. A marca das palavras repetidas entre lições é o Prompt 14.

Tarefa: Permitir editar uma lição existente do Caderno, dentro do app, ao abrir o Caderno.

## 1. Onde editar
- Só no app, ao abrir o Caderno: na lista "Cadernos abertos" da tela Revisar, cada lição aparece separada (rótulo 'Lição {n}', título, modo e datas), com o seu botão "Editar". Esta é a área de ações do Caderno; o Prompt 15 acrescenta nela "Consultar e revisar", sem outro ponto de entrada.
- A lista de lições já existe desde o Prompt 12: `htmlListaLicoes` (js/ui/cadernoAcoes.js), no `<details>` do card do Caderno em ReviewScreen.js, com a variante de cada lição. Acrescentar nela as datas e o botão "Editar", sem criar outra lista.
- Reutilizar o que o Prompt 12 criou: `mostrarDialogo` e o seletor de variante (js/ui/cadernoAcoes.js), `varianteDaLicao` (js/study/caderno-material.js), `lerCadernoEnviado` e `situacaoEnvio` (js/services/caderno-enviado.js).
- Decisão pendente (limitação registrada no Prompt 12): na tela Estudo, "Criar Caderno" e "Incrementar ao Caderno" usam a mesma seleção de itens da exportação em PDF ou EPUB, que pode não ser o material inteiro. Apresentar as opções ao dono do projeto antes de editar.
- Caderno leve enviado sozinho pede o JSON e oferece "Refazer o JSON a partir das lições"; cópia quebrada segue o Prompt 11 (funções dos Prompts 10 e 11).
- O "Exportar PDF/EPUB combinado" continua juntando os itens repetidos como hoje (`metadadosCombinados` em ReviewScreen.js); o Caderno não junta lições (Decisão 19).

## 2. Editar lições de Palavras e Frases (P5d)
- Acrescentar itens (entram sem progresso), editar significado, nota e contexto, e remover itens com confirmação.
- Item que já está na mesma lição não entra de novo: aviso "Essa palavra já está nesta lição". A comparação é uma função pura (Decisão 19: mesmo texto, sem diferenciar maiúsculas e minúsculas e sem os espaços das pontas; acentos diferenciam), que o Prompt 14 reutiliza.
- Itens removidos são apagados de vez na nova versão. A versão anterior, que a pessoa já tem, continua com eles.
- Os itens antigos mantêm o progresso.

## 2b. Variante do idioma (Decisão 22)
- "Editar" permite trocar a variante da lição (por exemplo, inglês dos EUA para britânico), dentro do idioma-base do Caderno, mantendo o progresso. O idioma-base não muda. O Gerenciar (Prompt 17) não troca idioma nem variante.

## 3. Editar lições de Texto (P5e)
- Acrescentar parágrafos no final.
- As marcações "Revisar" e a tradução alinhada dos trechos antigos continuam valendo.

## 4. Saída
- Mesma regra de nova versão do Prompt 12: novo JSON, PDF e EPUB, JSON sempre oferecido, arquivo enviado intocado, versão montada com `cadernoParaDownload`.
- Reutilizar `mostrarNovaVersao` (js/ui/cadernoAcoes.js) e `situacaoNovaVersao` (js/study/caderno-material.js). Hoje os dois fixam `EVENTOS_ESTUDO.licaoNova`: acrescentar o parâmetro `evento` (padrão `licaoNova`), com teste dos dois eventos.
- Dia de estudo (Decisão 9, funções do Prompt 8): salvar uma edição de conteúdo registra o dia de hoje (`registrarDiaEstudo`, sem duplicar). Se ainda houver lições atrasadas ou para hoje (`revisoesPendentes`), mostrar na tela o aviso "Lição editada, mas falta revisar X lições" (`avisoRevisoesPendentes(caderno, EVENTOS_ESTUDO.licaoEditada)`) e gerar o PDF e o EPUB com a opção `evento: EVENTOS_ESTUDO.licaoEditada`, para o painel de estudo mostrar o mesmo aviso. O "Status do caderno" vem de `statusCaderno`: "Dia de estudo adicionado, mas revisões em atraso" ou "..., mas revisões para hoje", e as lições pendentes ficam marcadas no sumário. Editar não é revisar: a etapa e a data de revisão da lição não mudam.
- Textos nos 8 idiomas; no Caderno, "Lição" (Decisão 10).

## 5. Testes (P5h)
Lista de lições com o botão Editar em cada uma, Caderno leve pedindo o JSON e oferecendo a recuperação, troca da variante mantendo o progresso (sem trocar o idioma-base), palavra repetida na mesma lição recusada com aviso (maiúsculas, espaços e acentos), combinado em PDF e EPUB igual ao de antes, acréscimo e remoção de itens, edição de campos, acréscimo de parágrafos com marcações preservadas, dia de estudo registrado ao salvar uma edição (sem duplicar no mesmo dia), aviso de revisões pendentes e Status do caderno, etapa e data de revisão inalteradas pela edição, ida e volta JSON → PDF → reabrir e JSON → EPUB → reabrir com o Caderno idêntico.

## Validação
`npm run check`.

## Git
- Branch: `feat/caderno-editar`.
- Commit: `feat: edit study notebook lessons`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Onde editar, comparação de palavras, edições suportadas, arquivos, testes e limitações.
```
