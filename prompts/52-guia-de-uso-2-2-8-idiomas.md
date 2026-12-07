# PROMPT 52 — Guia de uso (2/2): 8 idiomas e botão no topo

- [ ] Feito

```txt
Escopo: traduções do guia, os 16 arquivos e o botão no topo.

Contexto: Projeto SkillHNotes. Decisão 27. O Prompt 51 criou o guia em inglês e a geração dos arquivos.

Tarefa: Traduzir o guia para os outros 7 idiomas de IDIOMAS_INTERFACE, gerar os 16 arquivos e criar o botão do guia no topo do app.

## 1. Tradução
- docs/guide/source/<idioma>.md para pt-BR, es-ES, fr-FR, ja-JP, zh-CN, ru-RU e it-IT, com a mesma estrutura do inglês e a terminologia da própria interface em cada idioma.
- Teste: os 8 arquivos-fonte têm os mesmos títulos de seção, na mesma ordem.

## 2. Arquivos
- Exatamente 8 PDFs e 8 EPUBs em docs/guide/, idioma correto em cada um, EPUBCheck sem erros, imagens legíveis.

## 3. Botão "Guia de uso" no topo
- No lugar previsto pelo redesign (Prompt 43): o botão abre as duas opções, PDF e EPUB, do idioma da interface; a pessoa escolhe o formato. Com a interface em japonês, vale o guia ja-JP em qualquer escrita (Prompt 30).
- Mensagem clara se o arquivo não existir ou não puder ser baixado (sem internet). Não traduzir o guia em tempo real.
- Textos nos 8 idiomas.

## 4. Documentação
- Link do guia nos três READMEs e no índice da documentação técnica. CHANGELOG com a versão nova. Marcar R1 no plano (com o nome novo: guia de uso).

## Validação
`npm run check`. Botão testado nos 8 idiomas; PDFs e EPUBs abertos num leitor real.

## Git
- Branch: `docs/guia-de-uso-idiomas`.
- Commit: `feat: add the user guide button with PDF and EPUB in 8 languages`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Traduções, 16 arquivos, botão, testes e limitações (sem revisão de falante nativo, se for o caso).
```
