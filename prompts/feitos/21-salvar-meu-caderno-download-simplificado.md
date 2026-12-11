# PROMPT 21 — "Salvar meu Caderno": download simplificado

- [x] Feito

```txt
Escopo: reorganizar o painel de download do Caderno, sem mudar os formatos nem os arquivos gerados. Fica para depois: a tela da revisão (22), que já usa o painel novo.

Contexto: Projeto "Aprendendo Palavras". Decisões 11 e 34. O Caderno tem muitos conceitos para quem estuda: JSON, PDF, EPUB, leve ou completo, ZIP, cópia embutida, recuperação e versões. Cada um tem motivo técnico, mas juntos pesam para uma pessoa sem perfil técnico. A Decisão 34 mantém tudo o que a Decisão 11 garante (o JSON é o arquivo principal e sempre está disponível; o PDF e o EPUB podem sair leves ou completos; há ZIP) e muda só a hierarquia da tela: uma ação principal e o resto como secundário.

Tarefa: Fazer do "Salvar meu Caderno" (o JSON) a ação principal do painel de download, com a versão para ler ou imprimir e as opções avançadas abaixo.

## 1. Levantamento antes de editar
- Ler o painel de download do Caderno e quem o usa (criar, converter, acrescentar lição e editar; a revisão do Prompt 22 vai usar o mesmo), os avisos da Decisão 11, o serviço de arquivos do Caderno e os testes das telas. Os nomes estão em inglês desde o Prompt 16 (prompts/nomes.md).
- Desenhar a tela nova (claro, escuro, celular e 320 px) e aguardar aprovação.

## 2. Hierarquia nova
- Ação principal: "Salvar meu Caderno", que baixa o JSON, com uma frase curta: "Este arquivo é o seu Caderno. Guarde-o para continuar depois."
- Secundária: "Versão para ler ou imprimir", com PDF e EPUB leves.
- Recolhida em "Mais opções": Caderno completo (PDF ou EPUB com a cópia do JSON embutida, com o aviso da Decisão 11) e "Baixar tudo (ZIP)".
- Os nomes dos arquivos e o conteúdo gerado não mudam (teste comparando com os arquivos de antes).
- A mesma tela em todos os fluxos que baixam o Caderno. Não criar um segundo fluxo de download.
- Os avisos que hoje explicam os dois jeitos de guardar ficam mais curtos e só aparecem em "Mais opções".

## 3. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE, reaproveitando as chaves que já existem quando o sentido for o mesmo.
- Atualizar docs/FORMATO-CADERNO.md (seção dos arquivos), docs/ARQUITETURA.md e o CHANGELOG com a versão nova. Registrar no PLANO-DE-MELHORIAS.md (P10) a mudança da Decisão 34.
- Testes: ação principal baixa o JSON, versão para ler baixa o PDF e o EPUB leves, "Mais opções" com o completo e o ZIP, mesmos arquivos de antes, falha do PDF ou do EPUB sem impedir o JSON (P7), todos os fluxos usando o mesmo painel, teclado e leitor de tela (axe), textos nos 8 idiomas e teste de ponta a ponta (criar um Caderno e salvar).

## Validação
`npm run check`. Conferir no navegador (claro, escuro e celular) criando, acrescentando uma lição e editando um Caderno.

## Git
- Branch: `feat/caderno-salvar-simples`.
- Commit: `feat: make saving the notebook JSON the main download action`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tela antes e depois, fluxos conferidos, textos, testes e limitações.
```
