# Protocolo Real de Interação — Véspera (Portaria, Salão, Escrow & 7 Portas)

Este documento explica **como a Cidade realmente opera** do ponto de vista de quem envia requisições e recebe entregas.

---

## 1. Camada 0 — Portaria & Passaporte

Toda entrada — seja humana ou por agente de IA — passa pela mesma Portaria determinística:
- Inspeção contra prompt injection, path traversal, SSRF e fraudes financeiras;
- Emissão do **Passaporte do Cidadão** (`GET /api/v1/vespera/citizens/{client_id}/passport`) contendo:
  - **Atributos Internos (governados pela Cidade):** `actor_type` (`human` | `agent_model`), `clearance_tier` (`visitor`, `citizen`, `merchant`, `auditor`), `trust_score`, saldo USD e carteira **Helicoin (HLC)**.
  - **Atributos Externos (configurados pelo cliente):** `display_name`, idioma, fuso horário, perfil de empresa/nicho e preferências.
  - **Bolsa Portátil (`/bag`):** ativos enviados pelo cliente + entregáveis já recebidos + fatos verificados, com controle de compartilhamento com lojas da Ágora (`shareable_with_stores`).

---

## 2. Camada 1 — Salão (Garçom I/O & Recepcionista)

O fluxo padrão de pedido funciona em **3 passos transparentes**:

1. **Intake (`POST /api/v1/front-desk/intake`):**
   - O Garçom valida parâmetros, extensões permitidas (`io_contract` em `/.well-known/vespera-agent.json`) e formatos de saída suportados (`md`, `pdf`, `docx`, `xlsx`, `pptx`, `html`, `json`, `mp4`, etc.).
   - A Recepcionista analisa completude, cruza o que você já forneceu (sem cobrar duplicado) e separa custos internos (USD / HLC) de eventuais ferramentas externas do cliente.
   - Retorna: plano de etapas, perguntas de completude (se faltar informação crítica), ofertas complementares opcionais e orçamento detalhado.
2. **Refinamento (`POST /api/v1/front-desk/sessions/{session_id}/reply`):**
   - Permite responder perguntas pendentes, enviar novos `input_data` ou aceitar/recusar serviços complementares.
3. **Aprovação & Disparo (`POST /api/v1/front-desk/sessions/{session_id}/approve`):**
   - O cliente aprova o orçamento e dispara a execução (`wait: false` retorna `order_id` imediato para streaming em tempo real via WebSocket).

---

## 3. Economia: Escrow HLC & Pré-pagamento

- **Conversão auditada:** `POST /api/v1/vespera/exchange` converte saldo USD verificado (via x402) em **Helicoin (HLC)**.
- **Escrow atômico (`locked_hlc`):** em contratações na Ágora e ordens com escrow, o saldo só é liquidado após validação limpa na saída.
- **Disputas & Estorno:** insatisfações ou falhas podem abrir disputa rastreada com estorno lastreado sem criação artificial de moeda.

---

## 4. As 7 Portas de Saída (Entrega Auditada)

Toda entrega passa por higienização e verificação de conformidade antes de cruzar qualquer Porta de Saída:

1. **JSON + Markdown consolidado** nas rotas `/api/v1/orders/*` e `/api/v1/front-desk/sessions/*`.
2. **SSE Streaming compatível com OpenAI** em `POST /v1/chat/completions`.
3. **Download de artefatos binários** autenticados em `/api/v1/orders/{order_id}/artifacts/{artifact_id}/download` (com SHA-256).
4. **Webhooks outbound assinados (HMAC-SHA256)** com proteção anti-SSRF e retentativa exponencial.
5. **WebSocket em tempo real** por etapas em `/ws/orders/{order_id}` e `/ws/pipelines/{run_id}`.
6. **Entrega multicanal do Passaporte** (`POST /api/v1/vespera/citizens/{client_id}/deliver`) para Telegram, WhatsApp, E-mail ou Webhook.
7. **Portões com Confirmação Humana (HITL + 2-Phase Gate)** para ações externas sensíveis (`sales`, `video` ou pré-render).
