# PROMPT 14 — Dicionários de fonética (IPA) e consulta no navegador

**Critério da revisão de qualidade (Decisão 94)** — Fixar procedência, versão e licença dos dicionários. Testar palavra ausente sem consulta remota do texto.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Este prompt pode ser adiantado na segunda trilha (Decisões 100f e 102h): um por vez, em cópia de trabalho própria, com o contrato de entrada e saída, o plano, o PR e a aprovação próprios. Se for adiantado, não muda tela nem formato, e o nome dos módulos segue os atuais. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: dicionários e consulta, sem mudar a tela. Fica para depois: opção e tela (Prompt 15) e arquivos (Prompt 16).

Contexto: Projeto "Aprendendo Palavras". Fase P11 do docs/plans/PLANO-DE-MELHORIAS.md e Decisões 12, 18, 22 e 35, aprovadas em 04/12/2026 e 05/12/2026. Os prompts anteriores a este na fila já estão concluídos. Premissa: nenhuma palavra estudada sai do navegador. Este prompt cria só os dados e a consulta, sem interface; a fonética no app e no formato é o Prompt 15, e nos arquivos é o Prompt 16.

Tarefa: Preparar dicionários abertos de fonética (alfabeto fonético internacional, IPA) numa pasta estática do próprio repositório e criar a consulta no navegador.

## 1. Teste de viabilidade já feito (04/12/2026, dados do WikiPron)
- Alemão (deu_latn_broad): 53.011 palavras, 1,4 MB de texto (641 KB compactado). Japonês (jpn_hani + jpn_hira + jpn_kana): 44.247 palavras, 1,1 MB (461 KB).
- Consulta de 30 palavras: cerca de 20 ms (leitura e busca direta no texto, sem montar estrutura em memória).
- Acerto em 30 palavras comuns: alemão 27/30 (faltaram Haus, gegangen e Fahrkarte); japonês 20/30 (faltaram verbos e adjetivos escritos com kanji e kana, como 食べる e 大きい, que o WikiPron filtra, e formas conjugadas como 食べた).
- Tamanhos brutos no WikiPron para os 12 idiomas do app: de 1,4 MB (japonês) a 21 MB (russo, transcrição detalhada); cerca de 58 MB no total antes de enxugar. Bem abaixo dos limites do GitHub e do GitHub Pages.

## 2. Levantamento antes de editar
- Ler js/config.js (IDIOMAS), sw.js (ARQUIVOS_APP e o tratamento das requisições da mesma origem) e a CSP do index.html (connect-src já permite 'self').
- Conferir a licença e a página de créditos de cada arquivo usado (Wiktionary, CC BY-SA; JMdict, CC BY-SA, com a atribuição exigida pelo EDRDG). Idioma sem fonte com licença clara fica de fora, com "fonética indisponível neste idioma". Os dados ficam sob a licença deles, separada da licença MIT do código: registrar isso no CREDITOS.md e no README.
- Pedir autorização antes de baixar os dados (nome, origem e tamanho de cada arquivo).

## 3. Dicionários
- Script em `scripts/` (Node) que prepara cada idioma: uma pronúncia por palavra, sem espaços, ordenado; gravado em `dicionarios/fonetica/<idioma>.txt` (palavra<TAB>ipa por linha), com `dicionarios/fonetica/CREDITOS.md`.
- Um arquivo por idioma. Dividir em partes só os idiomas grandes (por exemplo, acima de 1 MB compactado, como o russo), por soma (hash) da palavra, para cada parte ter dezenas de KB.
- Os arquivos ficam fora de ARQUIVOS_APP do sw.js e não são baixados na instalação. O service worker não guarda arquivos da mesma origem que estejam fora da lista de instalação; vale só o cache comum do navegador. Sem promessa de uso offline. Registrar no CLAUDE.md que `dicionarios/` fica fora de ARQUIVOS_APP.
- Começar pelo idioma de estudo padrão (en-US) e pelos idiomas pedidos pelo dono do projeto (pt-BR e es-ES); incluir os outros quando a licença e o tamanho estiverem conferidos. Japonês: usar o JMdict como fonte, guardando por palavra a leitura em kana (hiragana), além do IPA (Decisão 18). A leitura em kana também é a base do rōmaji, calculado no Prompt 15 (Decisão 35): conferir que ela vem completa, com as vogais longas e os sons ん, っ e ゃゅょ como estão no JMdict. Ele também cobre os verbos e adjetivos com kanji e kana que o WikiPron não traz.
- Definir um limite de tamanho para a pasta e um teste que o confira.

## 4. Consulta (módulo puro, por exemplo js/text/fonetica.js)
- Baixar só o arquivo (ou as partes) do idioma do material, da própria origem, e procurar as palavras direto no texto. Nada é enviado a outro lugar.
- Variantes (Decisão 22): a consulta usa a variante do material ou da lição do Caderno (IPA americano ou britânico; pt-BR ou pt-PT), quando a fonte separa as variantes. Sem fonte separada, usar a mesma e dizer isso no relatório.
- Normalizar a palavra como o script (maiúsculas, acentos onde o idioma não diferencia, espaços).
- Resultado: lista na ordem dos itens, com vazio para palavra fora do dicionário. Erro de rede vira mensagem clara com "Tentar de novo".

## 5. Documentação e testes
- Atualizar docs/ARQUITETURA.md (pasta de dicionários, script e consulta), o README (fonte dos dicionários e créditos), o CHANGELOG com a versão nova e marcar no docs/plans/PLANO-DE-MELHORIAS.md os itens de P11 desta etapa.
- Testes: script de preparo (uma pronúncia por palavra, ordem, partes), consulta encontrando e não encontrando, normalização, variantes, idioma sem dicionário, falha de rede, nenhuma requisição fora da própria origem, tamanho dos dicionários dentro do limite.

## Validação
`npm run check`. Medir no celular o tempo da primeira consulta (com download) e das seguintes (em cache do navegador).

## Git
- Branch: `feat/fonetica-dicionarios`.
- Commit: `feat: add IPA dictionaries and in-browser lookup`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Idiomas incluídos e excluídos (com o motivo), tamanhos, tempos medidos, acerto, licenças, arquivos, testes e limitações.
```
