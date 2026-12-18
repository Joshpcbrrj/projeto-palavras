# Estabilização 10 — Internacionalização híbrida sob demanda

- [ ] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 09 mesclada e conferida. Consultar [Decisão 92](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (A07 D).

## Ponto de partida

Idiomas · js/services/i18n.js, js/i18n/, js/study/notebook-recovery.js e sw.js. O tamanho dos fontes não mede tráfego nem memória. Obter linha de base antes de modularizar.

## Entrega e limites

Separar registro, carregador, tradução, modelos dinâmicos e observação. Preparar catálogo e modelos por idioma na entrada de cada fluxo. Reutilizar na visita, com chamadas síncronas após preparo e originais em português. Incluir idioma do arquivo e candidatos de detectUiLanguage. Manter interface anterior em falhas, invalidar trocas antigas e permitir nova tentativa. Preservar catálogos em APP_FILES. Sem fragmentação por funcionalidade.

## Aceite

Medir inicialização, recursos e primeira troca antes e depois, distinguindo importação de JS e cache de instalação. Exercitar oito idiomas, atributos acessíveis, modelos, trocas rápidas invertidas, falha e retorno. Exportar e recuperar PDF e EPUB com interface e arquivo em idiomas diferentes. Sem promessa offline antecipada.

Registrar evidências no PR. Atualizar a documentação pertinente — ARQUITETURA, idiomas e cache.
