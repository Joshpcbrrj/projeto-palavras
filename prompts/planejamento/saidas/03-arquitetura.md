# 03 — Arquitetura e princípios

Saída do planejamento 03 ([../03-arquitetura-e-principios.md](https://github.com/Joshpcbrrj/projeto-palavras/blob/f4e961e4222408fe5cece390c354368ba789cb9c/prompts/planejamento/03-arquitetura-e-principios.md)), em 10/12/2026, na versão 3.24.13. O resultado principal é o [PLANO-EVOLUCAO.md](../../../PLANO-EVOLUCAO.md) (princípios, arquitetura-alvo, modelo de dados, direção visual e horizonte). Aqui fica o que apoia o plano e o que o 04 precisa saber.

**Como ler:** [F] é fato conferido no código ou no navegador, [I] é conclusão a partir dele e [R] é recomendação.

## Pré-condições

- [F] O PR do 01 e do 02 (#60) está mesclado na `main` (`fc7e641`).
- [F] `npm run check` passou: lint, formatação e 1213 testes em 67 arquivos.
- [F] Todas as linhas de `CONFLITOS-E-SOBREPOSICOES.md` (C1 a C10 e N1 a N10) têm decisão.
- [F] Uma pergunta nova apareceu ao desenhar o modelo (o idioma nos Cadernos que não são de Idiomas). O dono do projeto decidiu nesta sessão: **idioma por lição** fora do tipo Idiomas. Registrada como **Decisão 64**.

## Fontes lidas

`CLAUDE.md`, `DECISOES.md` (1 a 63), `saidas/01-diagnostico.md`, `saidas/02-decisoes.md`, `docs/ARQUITETURA.md`, `docs/FORMATO-CADERNO.md`, `contexto/04-identidade-visual.md`, `contexto/originais/05-analise-tecnica.md` (seções F, G, I, J e 5), os Prompts 46 e 65, `js/study/caderno.js` (validação), `js/pdf/format.js` (pacote), `js/config.js`, `css/base.css`, `index.html`, `manifest.json` e `sw.js`.

## 1. Achados que moldam o modelo

1. **[F] O validador descarta o que não conhece.** `validarCaderno` e `validarSessao` (`js/study/caderno.js:383-463`) e `validarPacote` (`js/pdf/format.js:174`) montam o objeto de saída campo a campo. Um campo que não está no validador some na primeira validação, sem aviso.
   - **[I]** Toda etapa que acrescenta um campo precisa acrescentá-lo ao validador e testar a ida e volta. Senão, o campo some no primeiro download.
   - **[I]** Um app mais antigo (outra aba aberta, extensão uma versão atrás) descarta o campo novo e, se a pessoa baixar de novo, o dado se perde. Até o 46 isso se resolve pela atualização do `sw.js`; depois, é uma decisão do Prompt 65 (proposta no plano: número de revisão do formato e recusa com "Atualize o app").
2. **[F] Toda lição exige um pacote com conteúdo.** `validarSessao` aceita só `modo` palavras, frases ou texto e um `conteudo` com itens ou texto não vazio; o Caderno exige pelo menos uma lição (`semSessoes`).
   - **[I]** Um tipo de lição sem corpo (só campos, ou uma discografia) não cabe na v1 sem mudança incompatível. Por isso o modelo dá a todo tipo de lição um corpo de pacote e põe a discografia como seção do Caderno.
   - **[R]** Isso é também o que o princípio 3 pede: o poema, a letra e o roteiro são textos, e as telas de estudo, a voz e as camadas já funcionam com eles.
3. **[F] O idioma-base é exigido em todas as lições** (`idiomaLicao`). Com a Decisão 64, essa checagem passa a valer só no tipo Idiomas (E03).
4. **[F] A escada está só em `calcularProximaRevisao`.** O modo de revisão entra como um parâmetro a mais, sem segunda escada.

## 2. Mudanças estruturais

Só entram mudanças com um problema do 01 ou uma necessidade aprovada no 02. Nenhuma refatoração geral é proposta; a concentração em `i18n.js` e nas telas continua com o Prompt 15.

| Mudança                                     | Problema que resolve                                    | Por que a estrutura atual não serve                                                        | Benefício                                                                 | Risco                                                                                | Esforço                        | Alternativa mais simples                                                                    |
| ------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------- |
| Módulo puro do modo de revisão (E01)        | Decisão 53: escada, intervalo fixo ou nenhum; "Estudar" | A escada está fixa em `calcularProximaRevisao`, e a fila não conhece lições fora do estudo | A fila, o jardim (74), a fila do dia (81) e o FSRS (70) usam uma regra só | Esquecer um lugar que classifica revisões (`situacaoRevisoes`, `marcasRevisao`)      | Pequeno                        | Um parâmetro a mais em `calcularProximaRevisao`, sem módulo novo (aceitável se ficar curto) |
| Catálogo de tipos em `js/config.js` (E03)   | Decisão 55: oito modelos prontos, campos por tipo       | `TIPOS` só tem os três modos de estudo                                                     | Uma fonte para telas, validador, PDF, EPUB e i18n                         | Catálogo crescer sem freio; campos demais por tipo                                   | Pequeno                        | Nenhuma: é o mínimo para não espalhar listas                                                |
| Notas e renderizador Markdown próprio (E02) | Decisão 57                                              | Não há texto formatado no app; o HTML só sai pela tag `html`                               | Sem dependência nova; segue a regra do HTML seguro                        | O desenho do Markdown no PDF (jsPDF) dá trabalho; a recuperação precisa ler as notas | Médio (o PDF é o maior pedaço) | Uma biblioteca da CDN e um sanitizador: mais peso, CSP nova e o PDF continua por fazer      |
| Seções no Caderno (notas, discografia)      | Decisões 56 e 57                                        | O Caderno só tem lições                                                                    | Discografia e notas sem fingir que são lições                             | Mais um caminho na montagem do PDF e do EPUB e na recuperação                        | Médio                          | Discografia como lições de texto gerado: duplica dados e quebra ao editar                   |
| Editor e painéis em `js/ui/`, sem tela nova | Telas das etapas E01 a E03                              | `ReviewScreen.js` já tem 1172 linhas                                                       | Não cresce a tela; segue o padrão de `cadernoEditar.js`                   | Diálogos demais até o redesign                                                       | Pequeno                        | É a alternativa simples; uma tela do Caderno fica para o Prompt 43 decidir                  |

## 3. Plataformas

| Mudança              | Instalação pelo navegador (`sw.js`, Prompt 54)                                                                           | Extensões (Prompts 56 a 63, `js/platform/`)                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Módulos puros novos  | Entram em `ARQUIVOS_APP` e sobem a versão; nada muda no cache                                                            | Entram no pacote sem ajuste; não usam rede nem armazenamento                   |
| Fonte Spectral       | Cerca de 80 KB a mais na instalação; `font-src 'self'` já permite                                                        | Entra no pacote; sem mudança de CSP                                            |
| Ícones SVG           | Arquivos pequenos, no cache                                                                                              | No pacote                                                                      |
| Campos novos no JSON | O app antigo, ainda no cache, descarta os campos (achado 1)                                                              | A extensão publicada uma versão atrás descarta os campos: decisão do Prompt 65 |
| Rebrand (46)         | Nome do cache novo; apagar os caches `aprendendo-palavras-*`; o `id` do manifest decide se a instalação continua a mesma | O pacote e as lojas já nascem com o nome novo (56 a 63 vêm depois do 46)       |

## 4. Interface atual (capturas)

Capturas do `npm run dev` pelo Edge em modo sem janela, com o tema claro e o escuro, no computador (1280 px) e no celular (390 px): tela inicial e tela Revisar.

- [F] **Funciona bem e fica:** hierarquia clara da tela inicial; tema que segue o sistema; navegação inferior no celular; foco visível; QR codes num fundo claro no escuro; versão discreta no rodapé.
- [F] **Destoa da identidade:** violeta e azul com gradientes radiais no fundo escuro; três cores fortes nos cartões de modo (azul, rosa, roxo) com ícones em blocos com gradiente; emojis como ícones (🎧 💬 📖 📂 💾 💜); títulos em 800; texto de destaque em maiúsculas espaçadas; links com "→".
- [I] **Pede mais atenção:** a tela inicial é organizada pelos três modos de estudo. Com os tipos de Caderno, a entrada natural passa a ser "meus Cadernos". É uma mudança estrutural e cabe ao Prompt 43.
- **Limitação:** na captura de 390 px, o topo e o texto de destaque parecem passar da largura. O Edge sem janela tem largura mínima, então a captura não é conclusiva. Conferir no Prompt 43 com as ferramentas do navegador ou com o Playwright do Prompt 18.

## 5. Rebrand

Partindo do levantamento do 01 (nome antigo em 98 lugares no i18n, 13 no resto de `js/`, 7 no `index.html`, 3 no `sw.js`) e conferido de novo agora:

| Onde                            | O que muda                                                                                                                                                                                                                            | O Prompt 46 cobre?                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Interface, 8 idiomas            | Nome nos textos do `i18n.js` (inclusive "Abra o Aprendendo Palavras…" no PDF e no EPUB e a mensagem de `progresso.js`); o slogan "Cole, ouça e revise" e a descrição falam só de estudo de idiomas e precisam seguir a Decisão 50     | Nome sim; **slogan e descrição não**                                                               |
| `index.html`                    | `<title>`, `apple-mobile-web-app-title` ("Palavras"), marca, texto de apoio, rodapé, `theme-color`; e o **script inline**, que limpa os caches pelo prefixo `aprendendo-palavras`: mudar o texto muda o hash da CSP (teste existente) | Parcial: **o script e a CSP não**                                                                  |
| `manifest.json`                 | `name`, `short_name` ("SkillHNotes" cabe), `description`, `theme_color` e `background_color` da nova paleta, ícones. `id`, `start_url` e `scope` só mudam se o endereço mudar; mudar o `id` cria outro app instalado                  | Sim, salvo as cores e os ícones                                                                    |
| Ícones                          | `icons/icon.svg`, PNGs, maskable e `apple-touch-icon` com o símbolo novo                                                                                                                                                              | **Não**                                                                                            |
| `sw.js`                         | `skillhnotes-${VERSAO}` e `skillhnotes-cdn`; a ativação apaga os dois prefixos, só os nossos (outros sites de `joshpcbrrj.github.io` dividem a mesma origem)                                                                          | Sim                                                                                                |
| Endereço novo (se escolhido)    | O Cache Storage é por origem, então o app no caminho novo consegue apagar os caches antigos; mas o service worker antigo continua registrado no escopo velho e pode ser removido por `getRegistrations()`                             | **Não cita o registro antigo**                                                                     |
| Armazenamento                   | `storage.js` só apaga chaves antigas do `localStorage`; nada novo é guardado                                                                                                                                                          | Sim (mapeamento)                                                                                   |
| Marcadores e metadados          | `APP.id` (pacote, progresso, Caderno), identificação visível, o prefixo `ap:` e a URI `https://joshpcbrrj.github.io/projeto-palavras/epub#` do OPF do EPUB, a tag ID3 do MP3 (`id3.js`), o nome dos arquivos (`caderno_…`)            | Marcador sim; **`ap:`, a URI do EPUB, ID3 e o nome dos arquivos não**                              |
| Conversão da v1 (Decisão 51)    | Converter o JSON v1, a cópia dentro do PDF e do EPUB completos e os pacotes v3 dentro das lições; reconhecer o leve v1 para pedir o JSON; a recuperação pelas páginas (Prompt 11) de arquivos v1 fica fora, como perda escrita        | O texto ainda diz "sem ler a v1"; a nota do topo remete à Decisão 51, **sem dizer quais entradas** |
| Documentação e endereço do site | README, `docs/`, `package.json` (`name`, `homepage`), CHANGELOG "4.0.0 — SkillHNotes 1.0"                                                                                                                                             | Sim; a escolha do endereço continua no 46                                                          |
| Versão (Decisão 52)             | O rodapé mostra o número técnico ("v4.0.0") e o aviso de versão nova (54) também; "SkillHNotes 1.0" fica no README, no guia e nas notas                                                                                               | **Não diz o que aparece no rodapé**                                                                |

## 6. Riscos

- **Perda silenciosa de campos** (achado 1): o maior risco técnico da nova visão. Mitigação: teste de ida e volta para cada campo novo e a política de versão do Prompt 65.
- **O 46 fica grande:** nome, formato v2, conversão, campos novos com nomes em inglês, ícones e endereço. Mitigação: o modelo já desenhado aqui e o 65 antes dele.
- **O Markdown no PDF:** desenhar títulos, listas e negrito com o jsPDF, inclusive em escrita não latina (que vira imagem em `raster.js`). Mitigação: a E02 começa pelo subconjunto mínimo e mede.
- **Recuperação pelas páginas:** notas, tipos, campos e discografia precisam ser lidos de volta ou listados como perda. Mitigação: cada etapa atualiza `PERDAS` e a medição de fidelidade.
- **Tamanho do JSON:** notas e campos guardados ao trocar o tipo crescem o arquivo dentro do limite de 20 MB (Decisão 55d: a E03 mede).
- **Fonte própria e idiomas:** a Spectral não cobre japonês nem chinês; a regra por `:lang` precisa de teste nos 8 idiomas.

## 7. O que o 04 precisa saber

**Etapas**

- **E01 (modo de revisão):** campos `revisao` (Caderno) e `estudar` (lição), opcionais, com o valor de hoje quando faltam; entram no validador com teste de ida e volta; `situacaoRevisoes`, `marcasRevisao` e o painel ignoram as lições não marcadas e o modo "nenhum"; o intervalo fixo não mexe em `etapaRevisao`. Depende do Prompt 20 (`novaVersaoCaderno`).
- **E02 (notas):** `notasAtivas` e `notas`, renderizador próprio, links `#licao:` e `#nota:` com o título do link, seção no sumário do PDF e do EPUB, recuperação das notas ou perda escrita. Continua exigindo pelo menos uma lição.
- **E03 (tipos):** catálogo em `js/config.js`, `tipo` no Caderno e na lição, `campos`, `etiquetas`, a regra de idioma da Decisão 64, o valor inicial de "Estudar" por tipo, o bloco monoespaçado da cifra e a medição do tamanho do JSON.
- Discografia, biblioteca e lado a lado ficam no horizonte do plano, para o ciclo 05 escolher depois da E03.

**Ajustes nos prompts existentes** (além dos já listados no 01)

- **46:** slogan e descrição pela Decisão 50; script inline e hash da CSP; ícones e cores do manifest; prefixo `ap:` e URI do EPUB; tag ID3; nome dos arquivos; registro do service worker antigo se o endereço mudar; quais entradas v1 são convertidas; o que o rodapé mostra (Decisão 52); os campos do `PLANO-EVOLUCAO.md` com os nomes em inglês.
- **65:** a pré-condição e o contexto ainda dizem "desde o Prompt 47, o app lê só o formato final", mas ele vem antes do 46; acrescentar a decisão sobre campos desconhecidos (proposta no plano) e a conversão dos pacotes dentro das lições.
- **43:** usar a "Direção visual" do plano; decidir a tela inicial pelos Cadernos; conferir a largura do celular.
- **34 a 36:** origem como `tipo` + `campos` (Decisão 55f).
- **14:** palavras repetidas só entre lições de estudo do mesmo idioma (Decisão 64).
- **39:** várias traduções por linha com `traducoesAdicionais` na v1.
- **20:** `novaVersaoCaderno` já recebe o Caderno com os campos da E01.

## Limitações

- O app foi visto só pelo `npm run dev`, no Edge sem janela; o site publicado não foi aberto.
- Os contrastes foram calculados pela fórmula do WCAG, não medidos na tela com o axe (Prompt 18).
- O tamanho da Spectral é estimado; confirmar ao gerar o subconjunto no Prompt 43.
- O Notion não foi consultado nem alterado.
