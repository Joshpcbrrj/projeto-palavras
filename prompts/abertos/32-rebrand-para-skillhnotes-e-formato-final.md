# PROMPT 32 — Rebrand para SkillHNotes e formato final (1/2 do lançamento 4.0.0)

**Critério da revisão de qualidade (Decisão 94)** — Confirmar release/4.0.0 e preservar identidade da instalação. Exercitar conversão antes da troca pública.

- [ ] Feito

> **Ajuste da Decisão 118 (30/12/2026):** O ícone do app passa a ser o [livro](../planejamento/saidas/telas/identidade/identidade-proposta.png): trocar `icons/icon.svg` por `skillhnotes-livro.svg`, ajustar o fundo da versão "maskable" em `scripts/generate-icons.js` e gerar os PNG com `npm run icons`.

> **Ajuste da Decisão 97 (20/12/2026; prevalece sobre os ajustes abaixo):** sem conversão do Caderno v1 (revê a Decisão 51): na 4.0.0, nada da versão 3 abre, nem o Caderno. O aviso do app e do CHANGELOG fala de todos os arquivos da versão 3, sem prometer conversão. Leva ao formato final o `.shn`, o PDF e o EPUB só com o conteúdo e a recuperação que recria o `.shn` a partir deles.

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** O Prompt 31 vem antes deste (Decisão 49). O Caderno v1 deixa de ser recusado: é convertido para a v2 por função pura, com arquivos de referência, preservando as escolhas explícitas de estudo, inclusive falso. Aplicar o padrão histórico só quando faltar o campo (Decisões 51, 53 e 79). O lançamento se apresenta como "SkillHNotes 1.0" (Decisão 52): a entrada do CHANGELOG fica "4.0.0 — SkillHNotes 1.0". Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Levar ao formato final os campos das etapas E01 a E03 com os nomes em inglês da proposta v2 do `docs/plans/PLANO-EVOLUCAO.md` (`type`, `review`, `study`, `tags`, `fields`, `notesEnabled`, `notes`), com valor explícito na v2. A conversão da v1 (Prompt 31) converte também o JSON dentro do PDF e do EPUB completos e os pacotes v3 dentro das lições; dizer quais entradas v1 são aceitas. Acrescentar, conforme a seção 5 da [arquitetura do planejamento 03](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/03-arquitetura.md): o slogan e a descrição seguindo a Decisão 50; o script inline do `index.html` (prefixo dos caches) e o hash da CSP; os ícones e as cores do `manifest.json` e do `theme-color` (paleta do plano); o prefixo `ap:` e a URI do OPF do EPUB; a tag ID3 do MP3; o nome dos arquivos baixados; o registro do service worker antigo, se o endereço mudar; e o que o rodapé mostra ("v4.0.0", Decisão 52). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da E02 (11/12/2026, Decisão 65):** Na v2, o Caderno pode ter só notas, sem nenhuma lição: o validador aceita zero lições quando há pelo menos uma nota (e continua recusando o Caderno sem lições e sem notas), o Caderno pode ser criado pela primeira nota, e o painel, o PDF e o EPUB de um Caderno sem lições ficam sem a parte de revisão (Decisão 53c). A posição das notas entre as lições (Prompt 13, `depoisDaLicao`) entra no formato final com o nome em inglês. Vale sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** Levar ao formato final, com os nomes em inglês: os campos opcionais do conteúdo avulso no pacote (Decisão 81a); a Nota de cada conteúdo (81d); os tipos Documentação, Diário e Conteúdo livre, o campo de data e o modo `markdown` (81e e 81f); as etiquetas de funcionalidade e a posição da tradução (81g e 81h); e os campos próprios (Prompt 12). Decidir aqui o nome do campo `sessoes` (adiado pela Decisão 80a: `lessons`, `contents` ou outro) e o nome dos arquivos `sessao-N.xhtml` do EPUB. O campo `depoisDaLicao` do Prompt 13 não existe mais: a "nota entre lições" virou o Conteúdo livre (81e), e o Caderno só de notas do ajuste acima é conferido à luz dele (um Caderno só de Conteúdos livres já é aceito pela v1). A regra "Termo" do CLAUDE.md passa a valer para "Conteúdo". Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: nome do app, marcadores e campos dos formatos e Caderno v2. Os identificadores do código já estão em inglês desde o Prompt 16 (feito). Fica para depois: remover a leitura antiga (Prompt 33, no mesmo lançamento) e a documentação técnica (Prompts 34 e 35).

Contexto: Projeto "Aprendendo Palavras". Decisões 3, 5, 13, 24, 25, 34, 47 e 48. O nome é **SkillHNotes**, com H maiúsculo, em tudo o que a pessoa vê (Decisão 47); nos identificadores técnicos (marcador do Caderno, `APP.id`, nomes de arquivo, domínio), a forma em minúsculas `skillhnotes`. Antes deste prompt, conferir em docs/plans/PLANO-EVOLUCAO.md (Decisão 48) quais campos do modelo de dados da nova visão precisam entrar no formato final aqui. O Prompt 29 revisou o código e listou o que muda, e o Prompt 30 validou o app em aparelhos reais. Decisão 34: o rebrand (este prompt) e a remoção dos formatos antigos (Prompt 33) saem num lançamento incompatível só, a 4.0.0, para quem estuda ter um aviso e uma quebra só. Por isso os dois prompts abrem PR contra a branch `release/4.0.0`, e só ela vai para a main.

Tarefa: Trocar o nome do app para SkillHNotes e levar os formatos ao formato final, numa branch de lançamento.

## 1. Branch de lançamento
- Criar `release/4.0.0` a partir da main. Este prompt e o 33 abrem PR contra ela; a CI roda em PRs contra qualquer branch.
- Enquanto a branch existir, nada de PR de funcionalidade na main (só correção urgente, levada também para a branch).

## 2. Mapeamento
Partir da lista do Prompt 29 e conferir antes de qualquer alteração: nome do app nas telas, IDs HTML e seletores CSS ligados ao nome, chaves de armazenamento, `APP.id` (marcador do pacote), campos dos formatos (PDF, EPUB, JSON de progresso e Caderno) que ainda estão em português e os nomes de arquivo dentro do EPUB.

## 3. Endereço do site e repositório (decidir antes de editar)
Apresentar as opções e aguardar a decisão do dono do projeto:
- Manter o repositório e a URL `projeto-palavras` (só o nome do app muda).
- Renomear o repositório: o GitHub redireciona o repositório, mas não o endereço do GitHub Pages. A origem continua a mesma (`https://joshpcbrrj.github.io`); o que muda é o caminho (`/projeto-palavras/` passa a `/<nome-novo>/`). Com o caminho mudam o `id`, o `start_url` e o `scope` do manifest.json e o escopo do service worker: quem tem o app instalado fica com um app que não abre mais e precisa instalar de novo, os links antigos quebram e o endereço do site gravado dentro dos arquivos já baixados aponta para o caminho velho.
- Domínio próprio (por exemplo, `skillhnotes.app`, com custo anual): origem nova, com as mesmas consequências. Em troca, o endereço deixa de depender do nome do repositório.
- Em qualquer opção: conferir o `id`, o `start_url` e o `scope` do manifest.json (mudar o `id` cria outro app instalado), o `homepage` do package.json e o endereço do site gravado nos arquivos.

## 4. Formatos e chaves
- Não há compatibilidade com formatos antigos (Decisão 5). Pode renomear chaves, `APP.id` (que muda o marcador do pacote) e campos de PDF, EPUB e JSON.
- Ativar o conversor do Prompt 31 somente depois de validar a entrada. Validar também o resultado, os pacotes internos e a preservação das escolhas individuais. Bloquear operação incompatível com risco de perda e orientar atualização.
- Registrar a lista do que mudou nos formatos, para o CHANGELOG e o Prompt 33.
- Caderno: o prefixo do marcador (`aprendendo-palavras:caderno:v1:…`) e a identificação visível do painel passam para o nome novo, e o campo `sessoes` vira `lessons`: o formato do Caderno sobe para a v2 (exceção da Decisão 13), com conversão da v1. Os arquivos `sessao-N.xhtml` do EPUB viram `lesson-N.xhtml`. Conservar as referências congeladas da v1. A identificação visível continua só com caracteres latinos, e a recuperação do Prompt 11 (feito) passa a reconhecer o prefixo novo, preservando a identificação da v1 na entrada da conversão. Gerar de novo os arquivos do Calibre em `tests/fixtures/recuperar/` com o prefixo novo. Atualizar docs/FORMATO-CADERNO.md e os testes.
- Service worker: o `sw.js` só apaga, na ativação, os caches que começam com o prefixo do nome (`aprendendo-palavras`). Ao trocar o nome dos caches para `skillhnotes-…`, a ativação também apaga os caches antigos `aprendendo-palavras-*` (inclusive o `aprendendo-palavras-cdn`), para nada ficar esquecido no aparelho de quem tem o app instalado. Teste com os dois prefixos.
- Os campos opcionais acrescentados na v1 (leitura em kana, origem dos materiais, ordem embaralhada, tempo da cena, tradução, estrofes, notas por linha a forma latina trazida pelas letras e a referência de cada versículo; Prompts 15, 16, 19 a 22, 24 e 25) entram no formato final com os nomes em inglês, sem perder nada.
- Atualizar a regra "Termo 'Lição'" do CLAUDE.md: a partir daqui não há mais nomes com "sessão" no Caderno.
- Distinguir no aviso a conversão de Cadernos v1 e a recusa dos materiais e progressos avulsos da versão 3.
- Não fazer substituição global cega.
- Plano de volta (Decisão 130): dizer o que acontece se a 4.0.0 precisar sair do ar. A versão 3 não abre os arquivos da 4.0.0; por isso, a saída preferida é corrigir com uma versão 4.0.x, e não republicar a 3. Testar também a troca de cache do service worker nos dois sentidos.

## 5. Rebranding
- Atualizar index.html, manifest.json, metadados do PWA, títulos, a identificação dos PDFs e EPUBs (incluindo os do Caderno) e os textos da interface nos 8 idiomas de IDIOMAS_INTERFACE. Não traduzir conteúdo do usuário.

## 6. Versão e documentação
- A versão 4.0.0 é única para os Prompts 32 e 33: este PR sobe para 4.0.0 em `package.json`, `package-lock.json`, `js/config.js` e `sw.js`, com a entrada do CHANGELOG ainda marcada como "em preparação"; o Prompt 33 completo a mesma entrada.
- No README.md atual, só o nome do app e o que mudou de nome. A documentação técnica é dos Prompts 34 e 35, e os três READMEs e o histórico são do Prompt 36.
- Marcar Q1 no docs/plans/PLANO-DE-MELHORIAS.md.

## 7. Validação
`npm run check`, exportação e reabertura de PDF, EPUB, JSON de progresso e Caderno no formato novo, verificação dos 8 idiomas, busca por nomes antigos esquecidos, verificação do PWA. Conferência rápida, no navegador e num celular, dos fluxos principais da lista do Prompt 30, registrada em docs/VALIDACAO-MANUAL.md.

## Estratégia
Antes de editar: mapeamento completo, lista de riscos, a decisão do endereço e o plano. Aguardar aprovação.

## Git
- Branch: `refactor/rebrand-skillhnotes`, criada a partir de `release/4.0.0`.
- Commit: `refactor!: rebrand to SkillHNotes and finalize file formats`.
- Abrir PR contra `release/4.0.0` (não contra a main). Não fazer push sem autorização.

## Relatório final
Decisão do endereço, arquivos, mudanças nos formatos, testes, conferência rápida e pendências para o Prompt 33.
```
