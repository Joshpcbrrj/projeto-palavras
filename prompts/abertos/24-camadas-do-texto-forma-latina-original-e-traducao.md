# PROMPT 24 — Camadas do texto: forma latina em cima, original e tradução embaixo

**Critério da revisão de qualidade (Decisão 94)** — Centralizar ordem das camadas e testar combinações com tradução ao final do 7.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** As camadas passam a aceitar mais de uma tradução por linha (por exemplo: romanização do tailandês em cima, o original, a tradução em laosiano e a tradução em português), cada uma ligada e desligada na tela e escolhida no download (Decisão 59). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da E02 (11/12/2026):** As camadas valem também para as notas do Caderno (Decisão 57). No PDF, a E02 desenha o bloco da nota em escrita não latina como imagem, com uma linha em letras latinas em cima levando os links internos do bloco, clicáveis. Este prompt põe nessa linha a forma latina do próprio texto da nota (Decisão 41: em cima; a tradução embaixo), e o link continua na forma latina. No EPUB e no app, o mesmo, com `<ruby>`. Vale sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** A tradução pode ficar embaixo de cada linha, em sombra (o padrão), ou ao final do texto, conforme a etiqueta Tradução de cada conteúdo (Decisões 81g e 81h, que reveem as 41 e 42); a escolha da posição, no app, no PDF e no EPUB, chega antes, na [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md) (2/2). Este prompt cuida da forma latina em cima, das camadas que a pessoa liga e desliga e das várias traduções por linha nas duas posições, e nunca põe a tradução em outra coluna. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: princípios das Decisões 41 e 42 em todos os modos (Palavras, Frases e Texto), no leitor, nos flashcards, no PDF e no EPUB: (1) todo texto falado em escrita não latina (japonês, chinês, coreano, russo e grego) mostra em cima a forma em letras latinas; (2) toda tradução vem embaixo de cada linha, em sombra, nunca no fim nem em outra coluna; (3) na tela, botões para ligar e desligar cada camada, até ficar só a escuta; (4) no download, a escolha das camadas que vão para o PDF e o EPUB. Inclui a transliteração do russo, o pinyin do chinês, o alinhamento do rōmaji, da romanização do coreano e da transliteração do grego, e a prova de conceito do japonês com kanji. Fica fora: idiomas da direita para a esquerda (Decisão 41) e mudança no texto do material.

Contexto: Projeto "Aprendendo Palavras". Decisões 18, 20, 35, 36, 40, 41 e 42. Os prompts anteriores a este na fila já estão concluídos: o japonês tem rōmaji Hepburn no modo Palavras (Prompts 15 e 16) e como entrada (Prompt 18), o coreano tem a romanização revisada (Prompt 22), o grego tem transliteração (Prompt 23), e a tradução da pessoa vem embaixo de cada linha nos materiais com origem (Prompt 21). Hoje a tradução do navegador sai no PDF em outra coluna (modo Frases) ou no fim (modo Texto), o que dificulta acompanhar, e cada escrita escolheu a sua exibição. O dono do projeto quer um princípio único, como nas letras de K-pop com a romanização: forma latina em cima, original forte no meio, tradução em sombra embaixo, igual na tela, no PDF e no EPUB, com a opção de desligar camadas para treinar só o listening. Coreano, grego, russo e japonês só em kana saem por regras; chinês e japonês com kanji precisam de dicionário (a Decisão 35 deixou o japonês com kanji para uma prova de conceito).

Tarefa: Criar as camadas do texto e aplicá-las em todo o app e nos arquivos.

## 1. Levantamento antes de editar
- Ler a exibição do rōmaji (Prompts 15 a 18), da romanização do coreano (Prompt 22), da transliteração do grego (Prompt 23) e da tradução linha a linha (Prompt 21); a tradução do navegador no PDF e no EPUB (js/pdf/translate.js, js/pdf/exporter.js, js/services/export-epub.js) e as traduções alinhadas (H6); o leitor com realce e os flashcards; e a recuperação do JSON a partir do PDF (js/pdf/caderno-recuperar.js), que hoje lê a tradução em coluna ou no fim.
- Medir as bibliotecas de pinyin (tamanho, licença, polifonia) e os analisadores morfológicos do japonês (tamanho do dicionário, carregamento sob demanda).
- Decidir com o dono do projeto como a recuperação trata os PDFs gerados antes desta mudança (recomendação: a recuperação passa a ler o layout novo; o JSON embutido e o EPUB continuam sendo o caminho principal; a lista do que se perde é atualizada). Apresentar o plano e aguardar aprovação.

## 2. Camadas (componente único)
- Ordem fixa: forma latina em cima (só em escrita não latina), original no meio com a cor forte do texto, tradução embaixo em sombra (mais clara e menor, contraste mínimo de 4,5:1 nos dois temas). Por linha (frases e texto) ou por palavra (modo Palavras), no estilo ruby para a forma latina.
- Usar os tokens de css/settings/tokens.css, para o tema escuro funcionar. O realce da frase ou palavra falada cobre as camadas visíveis. A voz sempre recebe o original.
- A tradução do navegador que já existe passa a seguir a mesma regra: embaixo de cada frase, nunca em outra coluna nem no fim.

## 3. Na tela: ligar e desligar
- Três botões, sempre à mão no leitor, nos flashcards e nas frases: Original, Tradução e Forma latina (este só em escrita não latina). Qualquer combinação vale, inclusive desligar tudo: o modo escuta mostra só o andamento e os controles, para treinar o listening.
- A escolha vale para o material aberto e vai nas preferências de estudo do arquivo gerado (Decisão 20). Atalhos de teclado e rótulos acessíveis.

## 4. No PDF e no EPUB: as mesmas camadas
- O PDF e o EPUB, avulsos e do Caderno, têm o mesmo comportamento da tela: forma latina em cima, original forte, tradução em sombra embaixo de cada linha, nunca no fim do arquivo, para dar para acompanhar sem internet.
- Como os leitores de EPUB não rodam botões de forma confiável, a pessoa escolhe no download as camadas que vão para o arquivo (original, tradução e forma latina; todas ligadas por padrão). A mesma escolha vale para o PDF. Pode-se baixar uma versão "só original" para treinar a leitura.
- EPUB: <ruby> e <rt> para a forma latina e uma classe de sombra para a tradução, com lang certo em cada camada, conferidos nos leitores reais (inclusive no tema escuro dos leitores). PDF: a forma latina e a tradução como texto selecionável, com o original em escrita não latina desenhado como imagem, como hoje, e a mesma solução de fontes do IPA (Prompt 16).
- PDF e EPUB juntos, no mesmo PR.

## 5. Forma latina por idioma
- Japonês: rōmaji Hepburn (Decisão 35). Texto só em kana: por regras (`kanaToRomaji`). Texto com kanji: prova de conceito de um analisador morfológico carregado só quando preciso, com versão fixa na CDN; se aprovado pelo dono do projeto (tamanho e acerto medidos), entra; se não, a forma latina aparece só onde há leitura (modo Palavras, letras com a forma linha a linha) e o app avisa nas outras.
- Chinês: pinyin com marcas de tom, por biblioteca carregada sob demanda (versão fixa em CDN, js/config.js), com os caracteres de mais de uma leitura resolvidos pela própria biblioteca; erros conhecidos listados nos testes.
- Coreano: romanização revisada (Prompt 22). Russo: transliteração por regras, num padrão único (propor entre o científico e o BGN/PCGN, com a tabela completa). Grego: transliteração (Prompt 23).
- Letras com a forma latina linha a linha (Prompt 22): a forma da pessoa tem prioridade sobre a calculada, em todos esses idiomas.

## 6. Formato e respostas
- Nada novo é guardado além do que já existe: a forma calculada sai na hora; a forma e a tradução da pessoa já têm campos opcionais (Prompts 21 e 22); a escolha das camadas vai nas preferências de estudo. O ditado e o quiz aceitam a resposta digitada na forma latina em todos esses idiomas (31, 37 e 38; chinês sem os tons e com números de tom).
- Atualizar CSP e js/config.js (objeto CDN) para as bibliotecas novas, se houver.

## 7. Textos, documentação e testes
- Textos nos 8 idiomas (botões, escolha do download, avisos). Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md (layout do PDF e do EPUB, recuperação), o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Registrar P17 no docs/plans/PLANO-DE-MELHORIAS.md e o resultado da prova de conceito do japonês em DECISOES.md.
- Testes: ordem das camadas, sombra com contraste nos dois temas, as 8 combinações dos botões (inclusive o modo escuta), preferências no arquivo gerado, tradução do navegador embaixo de cada frase nos modos Frases e Texto, escolha das camadas no download do PDF e do EPUB, EPUB com ruby e sombra, PDF com texto selecionável, recuperação do JSON a partir do PDF novo, forma da pessoa com prioridade, tabela do russo, pinyin (tons, polifonia), japonês em kana e com kanji (conforme a decisão), respostas digitadas na forma latina, CSP, acessibilidade (axe), textos nos 8 idiomas e teste de ponta a ponta (uma letra em coreano com tradução: ouvir, desligar camadas, baixar o PDF e o EPUB).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir as camadas em dois leitores de EPUB reais (claro e escuro), no PDF e no celular, com uma letra em japonês e uma em coreano. Registrar o resultado.

## Git
- Branch: `feat/camadas-do-texto`.
- Commit: `feat: show Latin form above, original and translation below in every mode`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Componente, botões e modo escuta, camadas no PDF e no EPUB, padrões de cada idioma, medições das bibliotecas, decisão do japonês com kanji, recuperação, testes e limitações.
```
