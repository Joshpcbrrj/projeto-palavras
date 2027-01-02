# PROMPT 43 — Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML

**Critério da revisão de qualidade (Decisão 94)** — Manter o núcleo independente de APIs das extensões. Exercitar o site sem a porta de extensão.

- [ ] Feito

```txt
Escopo: criar a porta de plataforma e o script de empacotamento e tirar o script de tema do HTML, sem mudar o comportamento do site. Fica para depois: o calendário e a privacidade (Prompt 44) e a extensão (Prompts 45 a 48).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 4 e 16, e Decisão 34. O Prompt 42 conferiu o plano e as regras das lojas. Até aqui o site é a única plataforma: não existe app de computador (Decisão 34), e a porta de plataforma e o empacotamento, que antes nasceriam no instalador para computador, nascem aqui. A extensão (Prompts 45 a 48) usa os mesmos arquivos do site, com as bibliotecas dentro do pacote, e as páginas de extensão MV3 não aceitam código remoto nem script inline, nem liberado por hash.

Tarefa: Criar a porta `js/platform/` com o que muda entre o site e a extensão, criar o script que monta o pacote a partir da lista de arquivos do app e tirar o script de tema do HTML.

## 1. Levantamento antes de editar
- Ler js/config.js (objeto CDN), index.html (script de tema, CSP), sw.js (ARQUIVOS_APP), o bloco "Apoie o projeto", o registro do service worker em js/main.js, os downloads e a abertura de arquivos, js/audio/ (Kokoro, Workers, WebGPU e WASM) e os testes de CSP e de versão.
- Listar tudo o que vai mudar entre o site e a extensão (endereço das bibliotecas, service worker, apoio, compartilhamento, agenda, avisos). Apresentar a interface da porta e o plano e aguardar aprovação.

## 2. Porta de plataforma (js/platform/)
- Interface pequena, só com o que muda entre plataformas: endereço de cada biblioteca, registrar ou não o service worker, como apoiar o projeto (bloco completo ou link para o site), compartilhar arquivo (Web Share, quando houver), agenda (ausente no site) e textos de aviso da plataforma.
- `web.js` com o comportamento atual do site (CDN, service worker, bloco de apoio completo). A implementação da extensão (`extension.js`) é do Prompt 45. O app consulta só a porta, nunca `chrome.*` ou `browser.*` direto, e não há condições de plataforma espalhadas.
- Os módulos novos entram em ARQUIVOS_APP do sw.js. Testes da porta com o Vitest.

## 3. Empacotamento (scripts/package/)
- Script em Node, sem dependência nova, que recebe o destino (por enquanto, a extensão) e a implementação da porta, sem substituição de texto espalhada.
- A lista de arquivos não é escrita à mão: sai de ARQUIVOS_APP do sw.js, mais dicionarios/ e o que o app abre de docs/ (conferir o guia e as imagens). Teste que falha se um arquivo da lista não existir e que confere se todo arquivo da mesma origem que o app pede está na lista.
- As bibliotecas da internet (objeto CDN) são baixadas pelo script, com a URL e a versão fixas e a conferência do hash: o pacote não é gerado se o hash não bater.
- Inventário das bibliotecas (origem, versão, licença e hash), que as lojas podem pedir.

## 4. Script de tema
- Levar o script inline do index.html para um arquivo próprio, carregado de forma síncrona no <head>, sem piscar o tema ao abrir (claro, escuro e automático).
- Atualizar a CSP do index.html (sem o hash) e o teste dela, como pede o CLAUDE.md.

## 5. Documentação e testes
- Documentação técnica (três idiomas): a porta e o empacotamento em architecture.md. CHANGELOG com a versão nova. Marcar no docs/plans/PLANO-EXTENSOES.md.
- Testes: porta web, lista de arquivos completa, hash recusando arquivo alterado, troca da porta no pacote, tema sem script inline, CSP sem hash, site sem mudança de comportamento.

## Validação
`npm run check`. Abrir o site (temas claro, escuro e automático, sem piscar) e conferir os fluxos principais do Prompt 30. Gerar um pacote de teste e conferir o inventário.

## Git
- Branch: `refactor/porta-plataforma`.
- Commit: `refactor: add the platform port and packaging script`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Interface da porta, lista de arquivos, inventário das bibliotecas, mudança na CSP, testes e limitações.
```
