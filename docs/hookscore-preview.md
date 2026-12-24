# Véspera HookScore · Agent preview

## For video workflow developers

Your agent drafted two openings. Which one should your editor test first?
Véspera ranks the wording and returns five scores, so your workflow can explain
its choice. Run the [free demo](../README.md#agent-preview--hookscore) without a wallet.

## Para quem automatiza roteiros

Seu agente escreveu duas aberturas. Qual delas vale testar primeiro?
O HookScore ordena as versões e mostra onde o texto ganha ou perde pontos.
Experimente o [exemplo gratuito](../README.md#agent-preview--hookscore) sem conectar uma carteira.

## Reproducible example

Input for `vespera.youtube_hookscore`

```json
{"hooks":["Hoje vamos falar de vendas.","Por que você perde 3 clientes depois de enviar a proposta?"]}
```

Selected fields from a local execution

| Opening | Specificity | Address | Stakes | Curiosity | Conciseness | Score |
|---|---:|---:|---:|---:|---:|---:|
| Por que você perde 3 clientes depois de enviar a proposta? | 56 | 72 | 22 | 69 | 95 | 46.5 |
| Hoje vamos falar de vendas. | 28 | 24 | 22 | 25 | 50 | 26.7 |

Use `best.hook` for editorial review and `ranked` to compare alternatives.
The number in the example is fictional. Check factual claims before publication.
Actual audience retention requires a separate experiment.

## Integration status

Preview only. Target price is 0.03 USDC per call on Base.
The sample is static. It never pays, renders a video or publishes anything.
Use synthetic drafts for evaluation. Keep unpublished client scripts private.
