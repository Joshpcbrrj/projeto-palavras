# PROMPT 17 — Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ

**Critério da revisão de qualidade (Decisão 94)** — Preservar conteúdo original ao trocar escrita da interface. Conferir campos editáveis e busca.

- [ ] Feito

```txt
Escopo: escrita da interface em japonês. Fica fora: traduzir conteúdo do usuário e rōmaji na interface: o rōmaji vale só para a leitura das palavras estudadas (Decisão 35, Prompts 15 e 16).

Contexto: Projeto "Aprendendo Palavras". Decisão 18, aprovada em 04/12/2026. Os prompts anteriores a este na fila já estão concluídos: a leitura em kana do japonês no modo Palavras existe desde os Prompts 15 e 16, e os catálogos de tradução ficam um por idioma desde o Prompt 15 (feito). Este prompt trata só da interface e não depende dos dicionários.

Tarefa: Quando o idioma da interface for japonês, deixar a pessoa escolher a escrita: 漢字かな (padrão, como hoje), ひらがな ou カタカナ. A escolha vale para a interface e para os rótulos do PDF e do EPUB, avulsos e do Caderno.

## 1. Levantamento antes de editar
- Ler o núcleo da tradução e o catálogo ja-JP (separados no Prompt 15 (feito)), as chaves com marcador (como 'Lição {n}'), js/services/settings.js, o seletor de idioma do index.html e como js/pdf/ e js/epub/ recebem `idiomaInterface`.
- Propor como guardar a escolha: uma preferência de escrita, e não novos códigos de idioma, para "8 idiomas" (IDIOMAS_INTERFACE) continuar valendo no código e nos testes. A preferência segue a mesma regra do idioma da interface (nada guardado no site além do que já é guardado hoje).
- Datas: o Intl.DateTimeFormat em japonês escreve 年, 月, 日 e 曜日 em kanji. Propor se as datas ficam assim ou ganham versão em kana.
- Apresentar a proposta e aguardar aprovação antes de editar.

## 2. Catálogos
- Catálogo em hiragana escrito a partir do ja-JP atual, frase a frase (sem conversão automática de kanji), com os mesmos marcadores ({n}, {t}), num arquivo próprio ao lado do ja-JP. Propor se haverá espaço entre palavras (分かち書き) para facilitar a leitura.
- Catálogo em katakana convertido do hiragana por uma função pura (troca de bloco Unicode), com teste.
- Teste: todas as chaves do ja-JP existem nas duas versões, e nenhuma delas tem kanji, salvo uma lista fechada de exceções conferida no próprio teste (os nomes dos idiomas no seletor, como 日本語 e 中文, e a opção 漢字かな).

## 3. Interface
- A segunda escolha (文字) aparece só com o japonês selecionado; ao trocar para outro idioma, some. Acessível por teclado e com rótulo.
- O rótulo da escolha e as opções nos 8 idiomas de IDIOMAS_INTERFACE.

## 4. PDF e EPUB
- Os rótulos do PDF e do EPUB, avulsos e do Caderno, seguem a escrita escolhida. O PDF já desenha japonês pelo rasterizador. Como no ja-JP, o PDF em kana não permite refazer o JSON (Decisão 11), e a identificação visível do Caderno (Prompt 10, feito) continua em caracteres latinos. A recuperação a partir do EPUB (Prompt 11, feito) precisa reconhecer os rótulos nas três escritas (kanji, hiragana e katakana), com teste.
- EPUBCheck sem erros.

## 5. Documentação e testes
- Atualizar o README, docs/ARQUITETURA.md e o CHANGELOG com a versão nova, e marcar no docs/plans/PLANO-DE-MELHORIAS.md o item P13.
- Testes: as três escritas na tela, troca de escrita e volta ao padrão, troca para outro idioma escondendo a escolha, PDF e EPUB nas três escritas, catálogos completos, conversão de hiragana para katakana, datas conforme a escolha aprovada e mapa de páginas do Caderno com os rótulos em kana (Prompt 24, feito).

## Validação
`npm run check`. Conferir a tela, um PDF e um EPUB nas três escritas, no navegador e num leitor de EPUB.

## Git
- Branch: `feat/escrita-japones`.
- Commit: `feat: let the Japanese interface use kanji, hiragana or katakana`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Onde a escolha fica, catálogos, datas, arquivos, testes e limitações (sem revisão de falante nativo, como as outras traduções).
```
