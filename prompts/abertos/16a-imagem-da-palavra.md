# PROMPT 16a — Imagem da palavra: uma foto opcional em cada palavra do estudo

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Em duas partes, uma por PR.

## Objetivo

Depois de escolher as palavras, a pessoa pode anexar a cada uma uma foto do aparelho que a represente, e a foto aparece no estudo, na revisão e, se ela quiser, no livro.

## Estado atual

- O `.shn` (Prompt 4c) guarda imagens, cada uma uma vez só, e tem os campos da imagem previstos no contrato.
- O modo Palavras escolhe as palavras e segue para a tela de estudo (`js/screens/StudyScreen.js` e `js/screens/study/`). Os campos de cada item passam por `js/study/notebook-items.js`, que os mantém alinhados ao editar, mover e remover.
- A única imagem que o Caderno guarda fora do `.shn` é a de capa.

## Pré-condições e dependências

Depende dos Prompts 4c, 15 e 16. Demo aprovada antes do código: a tela depois da escolha das palavras, o cartão com imagem e o editor, no claro, no escuro e no celular.

## Decisões

Valem 33, 37, 53, 61(b), 97(d, e), 100(a, l, o, p) e 102(c, k). Abertas, para o quadro:

- os limites medidos por imagem e por Caderno, a partir dos que o 4c fixou, e o tamanho e o formato depois de recodificar;
- como o estudo avulso guarda as imagens: `.shn` de conteúdo (recomendação) ou aviso de que elas valem só na visita;
- o tamanho da imagem no PDF e no EPUB.

## Escopo e exclusões

**Entra:** anexar, trocar e tirar a imagem; os três campos de texto; a imagem no cartão e na revisão; a imagem com som; o PDF e o EPUB.

**Fica para outro prompt:** "ver a imagem e digitar a palavra", no 18a, que traz a comparação da resposta. Depois do 1.0: "ver a palavra e escolher entre quatro imagens" e o dicionário ilustrado.

**Fora:** desenho à mão (102k), imagem por endereço da web, busca de imagens e geração de imagens.

## Partes

1. **Modelo, `.shn`, editor e cartão.** Os campos, a recodificação, o botão na tela depois da escolha e a imagem no cartão de estudo.
2. **Revisão e livro.** A imagem em todas as revisões, a imagem com som, o PDF, o EPUB e a recuperação.

## Requisitos

### Anexar

- **Decidido (102k):** a tela depois da escolha mostra em cada palavra um botão opcional para a foto. Nenhum passo é obrigatório, e o botão de começar o estudo fica disponível desde o início.
- **Decidido (100a):** a imagem vem do aparelho, nunca de um endereço.
- **Decidido (100a):** o app recodifica a imagem, confere que localização, aparelho e data não ficaram e recusa o resultado se não puder conferir. O nome interno é neutro, e o nome original não vai para nenhum arquivo.
- **Decidido (100a):** três campos opcionais: a descrição (livro e leitor de tela), a pista do exercício, que não entrega a resposta, e a resposta.
- **Decidido (100a):** a mesma imagem em várias palavras é guardada uma vez e só sai do arquivo quando nenhuma palavra a usa.
- **Decidido (97d, 102c):** com imagem, o Caderno é salvo em `.shn`, e o JSON é recusado com o motivo. O aviso aparece na primeira imagem anexada, e não só ao baixar.

### Estudar

- **Decidido (100a):** a imagem aparece em todas as revisões. Para lembrar sem ela, continuam os modos sem imagem.
- **Decidido (100a):** na imagem com som, a voz fala só depois da tentativa.
- **Decidido (100a):** sem descrição nem pista, o modo de imagem não é oferecido ao leitor de tela para aquela palavra, e entra o equivalente em texto (significado → palavra). O leitor de tela nunca anuncia a resposta antes da tentativa.
- **Decidido (100a):** as imagens são decodificadas só quando aparecem na tela.

### Livro

- **Decidido (100a):** a imagem vai ao PDF e ao EPUB só quando a pessoa a inclui no download, com o aviso de que a foto vai junto. Os dois formatos mudam no mesmo PR.

### Parar e perguntar

Mudança no contrato do `.shn` além dos campos previstos; biblioteca nova; formato de imagem que o navegador não recodifica.

## Contratos e fluxos

- Um Caderno sem imagens continua igual em JSON, `.shn`, PDF e EPUB.
- Cancelar a escolha, arquivo que não é imagem, imagem corrompida, grande demais ou sem conferência dos metadados: a palavra fica como estava, com o motivo.
- Trocar de palavra ou sair da tela durante a recodificação descarta o resultado atrasado.
- Editar, mover, remover e combinar palavras mantém cada imagem na palavra certa.

## Privacidade e acessibilidade

Tudo acontece no navegador. O app diz que o que a foto mostra (rostos, placas, documentos) e o que a pessoa escreve podem identificar alguém. Botão com o nome da palavra no rótulo, alvo de toque de 44 px, foco de volta ao botão depois da escolha, 320 px, 8 idiomas.

## Testes e aceite

- **Recodificar:** fotos com localização, aparelho e data, uma por formato aceito, saem sem eles; a que não pode ser conferida é recusada.
- **Dados:** imagem compartilhada guardada uma vez; a última referência removida tira o arquivo; alinhamento em cada operação; ida e volta do `.shn` campo a campo.
- **Estudo:** palavra com e sem imagem, com e sem descrição e pista; nada da resposta no nome acessível antes da tentativa.
- **Livro:** com e sem a inclusão, no PDF e no EPUB, com `npm run epubcheck`; o que a recuperação traz e o que lista como perda.
- **Ponta a ponta com axe:** escolher três palavras, anexar uma foto a uma delas, estudar, salvar e reabrir; e o mesmo caminho sem tocar em nenhum botão de foto.
- **Aceite:** quem não usa fotos começa o estudo com o mesmo número de passos de hoje.

## Documentação

[study-words](../../docs/funcionalidades/study-words.md), página nova da imagem da palavra, [privacidade](../../docs/funcionalidades/privacy.md), os `FORMATO-*` afetados com a matriz de preservação, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo das Decisões 100(a) e [102(k)](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): foto opcional sem passo a mais no estudo, e metadados conferidos antes de guardar.

## Encerramento

Branches `feat/word-image-model` e `feat/word-image-review`; commits `feat: …` com o mesmo assunto. Depois do merge da parte 2, o Prompt 17.
