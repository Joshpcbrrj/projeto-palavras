# PROMPT 40a — Salvar no mesmo arquivo, com cópia da versão anterior

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só começa a implementar com o plano aprovado, com as garantias e os testes abaixo.

## Objetivo

No Chrome e no Edge, quem abriu um Caderno pode gravar por cima dele quando pedir, com uma cópia da versão anterior no disco.

## Estado atual

Todo salvamento é um download (`downloadVersion` e `markDownloaded`, em `js/study/open-notebooks.js`), com a linha de estado de [save-status](../../docs/funcionalidades/save-status.md). O `.shn` tem a soma de cada arquivo e "Verificar arquivo" (Prompt 4c). O 4.0.0 saiu só com o download (Decisão 102e).

## Pré-condições e dependências

Depende dos Prompts 4c, 32, 33 e 40. Demo aprovada do fluxo de permissão, da cópia e de cada recusa.

## Decisões

Valem 33, 54, 97, 100(b, o) e 102(e). Abertas, para o quadro:

- os limites medidos: tamanho do arquivo, número e tamanho das imagens;
- o nome da cópia e o pedido de permissão para a pasta ou para o arquivo da cópia;
- as regras de igualdade de cada campo (opcionais, valores padrão, ordem, imagens e dados calculados).

## Escopo e exclusões

**Entra:** gravar por cima do Caderno aberto em `.shn` ou JSON, só quando a pessoa pede. O download continua o padrão, em todos os navegadores.

**Fora:** gravação automática, lembrar o arquivo entre visitas, PDF e EPUB.

## Requisitos

### Cópia da versão anterior (100b)

- Antes de substituir, existe no disco uma cópia da versão anterior, e o app diz qual versão ela guarda.
- A cópia pede autorização própria. O destino nunca é o próprio arquivo, e o app não grava por cima de um arquivo que não criou como cópia: nome já usado pede outro nome ou a escolha da pessoa.
- A cópia é conferida depois de fechada, e só então o original pode ser substituído. Se criar ou atualizar a cópia falhar, a gravação para e o original fica.
- Sem autorização ou sem cópia conferida, só o download.

### Gravar e conferir (100b)

- Cada gravação salva um retrato congelado do Caderno. O que a pessoa mudar durante a gravação continua pendente.
- O arquivo gerado é reaberto e comparado com um retrato separado do que devia ser salvo. "Salvo" só aparece depois da conferência.
- Antes de gravar, o arquivo no disco é comparado pelo conteúdo com o que foi lido. Se mudou, a gravação é recusada.
- As abas do app no mesmo navegador e perfil gravam uma de cada vez, e a comparação se repete dentro dessa vez. Outro navegador, perfil ou ambiente conta como programa externo.
- "O mesmo Caderno" (o mesmo id) não é "o mesmo arquivo".

### Recusar sem tocar no destino (100b)

- O formato mudaria: um JSON que passou a ter imagem pede um `.shn` novo.
- O arquivo tem dados que esta versão não entende, inclusive entradas extras do ZIP, detectados ao abrir e lembrados durante a visita. O download, nesse caso, avisa que a cópia não é igual ao original.
- O Caderno passa dos limites medidos.

### Dizer os limites (100b)

- A comparação não pega uma mudança de outro programa no mesmo instante nem a pessoa apagar algo e salvar: para isso fica a cópia anterior.
- O app não promete memória livre até o fim. Um encerramento brusco da aba perde o que não estava salvo, e a cópia no disco protege o arquivo.
- A referência ao arquivo fica só na memória da visita. O navegador pode lembrar a permissão, e o app diz isso.

### Parar e perguntar

Garantia que o navegador não permite cumprir; qualquer dado guardado no navegador; mudança no formato.

## Contratos e fluxos

- A opção só aparece onde o navegador oferece a gravação e a permissão de fato. Nos outros, nada muda.
- Permissão revogada, disco cheio ou resultado diferente: as mudanças ficam na memória e o download é oferecido.
- Gravar conta como download para a versão nova (`newNotebookVersion`, uma vez) e para o aviso ao sair, só depois da conferência.

## Privacidade e acessibilidade

Nada é enviado, e a referência ao arquivo não é guardada. Passos e erros anunciados, foco de volta ao botão, estado em texto, 320 px, 8 idiomas.

## Testes e aceite

No mínimo os da Decisão 100(b), cada um com a versão que continua recuperável:

- arquivo alterado com a mesma data e o mesmo tamanho; duas abas ao mesmo tempo; edição durante a gravação;
- permissão revogada; disco cheio; memória acima do limite;
- interrupção durante a cópia, antes de substituir, durante a escrita e depois de fechar;
- campo opcional que some; entrada desconhecida no ZIP; imagem corrompida; resultado diferente depois de fechar; JSON que ganhou imagem;
- recuperação depois de duas gravações; duas cópias com o mesmo id.

Os testes apagam ou alteram de propósito cada tipo de dado, para provar que a conferência acusa. Ponta a ponta com axe no Chromium; no Firefox e no WebKit, a opção não aparece e o download funciona. Roteiro manual com um arquivo real no Chrome e no Edge.

**Aceite:** em nenhum caso o disco fica sem uma versão íntegra do Caderno.

## Documentação

[notebook-save](../../docs/funcionalidades/notebook-save.md), [save-status](../../docs/funcionalidades/save-status.md), [privacidade](../../docs/funcionalidades/privacy.md), a documentação técnica nos idiomas em vigor, o guia de uso (fonte) e o CHANGELOG. No mesmo PR, a regra das instruções "progresso só em arquivos que a pessoa baixa" e a do [PLANO-DE-MELHORIAS](../../docs/plans/PLANO-DE-MELHORIAS.md).

## Rastreabilidade

ID novo das Decisões 100(b) e [102(e)](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): cada garantia com um teste que a quebra de propósito.

## Encerramento

Branch `feat/save-in-place`; commit `feat: save over the open notebook with a verified backup`. Se uma garantia não puder ser cumprida, parar e levar ao dono a recusa da opção. Depois do merge, o Prompt 41.
