# PROMPT 15 — Base de qualidade (1/2): i18n, diálogos e aviso dos arquivos da versão 3

- [ ] Feito

> **Divisão (planejamento 04, 10/12/2026):** O antigo Prompt 15 foi dividido em duas partes (Decisão 49): esta (1/2) cuida da internacionalização, dos diálogos e do aviso; a [2/2](15-base-de-qualidade-2-2-logica-cobertura-e-husky.md) cuida da lógica fora das telas, da cobertura e do Husky. O aviso segue a Decisão 51.

```txt
Escopo: reorganizar a internacionalização e os diálogos sem mudar o comportamento, mais o aviso dos arquivos da versão 3. Fica para depois: lógica fora das telas, cobertura e Husky (15, 2/2), CI nova (17 e 18), nomes em inglês (16) e revisão final de arquitetura (44).

Contexto: Projeto SkillHNotes. Fase Q do PLANO-DE-MELHORIAS.md (Q3, primeira parte) e Decisões 24, 25, 49 e 51. Os Prompts 0 a 13 e a rodada de planejamento (01 a 04) estão concluídos. Os próximos prompts acrescentam textos nos 8 idiomas e criam diálogos novos (revisão, Gerenciar, notas, tipos de Caderno). Hoje js/services/i18n.js tem cerca de 7500 linhas e há dois jeitos de abrir um diálogo.

Tarefa: Dividir os catálogos de tradução, unificar os diálogos e mostrar o aviso da Decisão 51, sem mudar o resto do comportamento.

## 1. Levantamento antes de editar
- Ler js/services/i18n.js, js/ui/dialog.js, js/ui/cadernoAcoes.js (`mostrarDialogo`), as telas que abrem diálogos, os testes de i18n (tests/i18n.test.js, tests/i18n-telas.test.js) e docs/ARQUITETURA.md.
- Medir o tempo dos testes e o tamanho dos arquivos antes.
- Apresentar o plano (estrutura antes e depois, um tema por commit) e aguardar aprovação.

## 2. Internacionalização
- Dividir js/services/i18n.js: o núcleo (traduzir, traduzirModelo, aplicarIdiomaInterface) num arquivo e um catálogo por idioma (por exemplo, js/i18n/pt-BR.js). A interface pública não muda. Propor se os catálogos continuam importados de uma vez ou se o idioma escolhido é carregado sob demanda, medindo o ganho.
- Trocar as tabelas de tradução por posição (`CRIAR_CADERNO_PT` e `ROTULOS_CRIAR_CADERNO`, e outras do mesmo tipo) por objetos com chave.
- Os testes de paridade de chaves e marcadores continuam valendo para os arquivos novos. Atualizar `ARQUIVOS_APP` do sw.js.

## 3. Diálogos
- Unificar `mostrarDialogo` (js/ui/cadernoAcoes.js) e os diálogos de js/ui/dialog.js num só componente, com foco, teclado e rótulos acessíveis. As telas passam a usar só ele.

## 4. Aviso dos arquivos da versão 3 (Decisões 24 e 51)
- Os Cadernos da versão 3 serão convertidos na 4.0.0 (Decisão 51). O aviso fala só dos arquivos avulsos, que deixam de abrir no app a partir da 4.0.0: os PDFs e EPUBs avulsos e o progresso em JSON. O PDF e o EPUB continuam legíveis em qualquer leitor.
- Onde aparece: no lembrete do topo (Prompt 10) quando um desses arquivos está em uso, no README (seção "Quais arquivos guardar") e no CHANGELOG. Propor o texto no plano.
- Textos nos 8 idiomas. Commit separado (`feat:`), com testes com e sem arquivo avulso em uso.

## 5. Documentação
- docs/ARQUITETURA.md: registrar a estrutura nova (catálogos e diálogo).
- CLAUDE.md e CONTRIBUTING.md: onde ficam os catálogos e como acrescentar um texto.
- Registrar no PLANO-DE-MELHORIAS.md (Q3) o que foi feito aqui.

## Validação
`npm run check` a cada commit. No navegador: trocar o idioma da interface nos 8 idiomas, abrir os diálogos pelo teclado, conferir o aviso com e sem arquivo avulso em uso. Comparar o tempo dos testes.

## Git
- Branch: `refactor/base-qualidade-i18n-dialogos`.
- Commits pequenos, um tema por commit. Commit final: `refactor: split i18n catalogs and unify dialogs`.
- Abrir PR contra a main. O aviso sobe o segundo número da versão (Decisão 62). Não fazer push sem autorização.

## Relatório final
Estrutura antes e depois, tempo dos testes antes e depois, texto do aviso, o que a parte 2/2 precisa saber e limitações.
```
