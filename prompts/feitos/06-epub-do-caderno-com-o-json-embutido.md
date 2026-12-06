# PROMPT 6 — Epub Do Caderno Com O Json Embutido

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fases P4b, P4c e P4d (parte EPUB) do PLANO-DE-MELHORIAS.md. O Prompt 5 já está concluído. Regra: PDF e EPUB são equivalentes no Caderno.

Tarefa: Gerar o EPUB do Caderno a partir do JSON, com o JSON embutido, e reabrir esse EPUB na tela Revisar.

## 1. Reutilização
- Usar js/epub/ (exporter, importer, libs) e a montagem de conteúdo criada no Prompt 5. Não duplicar a obtenção nem a formatação dos dados.
- Não alterar a exportação EPUB dos materiais avulsos.

## 2. Estrutura do EPUB
- Capa com as mesmas informações do PDF (título, link do app, idioma, imagem opcional, criador, datas e `versaoConteudo`).
- Sumário do livro (`nav`) com data, título e modo de cada sessão.
- Um capítulo por sessão, com "Criado em", "Revisar em" e "Etapa", e o mesmo conteúdo do PDF.
- Metadados e idioma como em docs/FORMATO-EPUB.md. Validar com o EPUBCheck, como no Prompt 1.

## 3. JSON embutido
- O EPUB leva o JSON completo do Caderno, no mesmo lugar em que o pacote dos materiais já fica (OPF), com o marcador e a versão do Caderno.
- Medir o teto real do EPUB com o mesmo Caderno grande do Prompt 5. Comparar com o teto do PDF e registrar em docs/FORMATO-CADERNO.md qual formato comporta mais.

## 4. Reabrir
- A área de EPUB da tela Revisar reconhece o EPUB do Caderno e o distingue de um material avulso.
- Versão diferente do formato: recusada com mensagem.

## 5. Testes
Uma e várias sessões, conteúdo longo, caracteres especiais e não latinos, imagem da capa válida e indisponível, ida e volta JSON → EPUB → reabrir com o Caderno idêntico, e equivalência: o mesmo Caderno gerado em PDF e em EPUB reabre com o mesmo JSON.

## 6. Documentação
Atualizar docs/FORMATO-CADERNO.md e docs/FORMATO-EPUB.md.

## Validação
`npm run check`. EPUBCheck sem erros. Abrir um EPUB de exemplo num leitor (por exemplo, Calibre ou Apple Books) antes do commit.

## Git
- Branch: `feat/caderno-epub`.
- Commit: `feat: add study notebook EPUB generation`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Arquivos, estrutura do EPUB, teto medido e comparação com o PDF, testes, resultado do EPUBCheck, limitações.
```
