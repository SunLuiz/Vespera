# Catálogo Público de Produtos, Serviços & Economia — Véspera

A Véspera organiza suas ofertas públicas em **duas Portas de Entrada (1ª Onda)** sustentadas por **17 capacidades especializadas**, **utilitários determinísticos (`$0`)**, **skills M2M via HTTP 402**, **lojas da Ágora** e **diagnóstico clínico IGSO 360°**.

---

## 0. Portas de Entrada da Plataforma (1ª Onda)

1. **Porta B2A (`HTTP 402` + `MCP`):** skills determinísticas de baixa latência (`< 250ms`, `$0 LLM`) pagas por chamada em USDC (`$0.03`–`$0.25` na Base; atualmente em `preview / suspended_pending_homologation`) — foco em auditoria normativa BR, diagnóstico IGSO 360°, unit economics, HookScore, segurança e validação de leads B2B.
2. **Porta B2B (`Portal Autenticado` + `Stream Regulatório`):** assistente contínuo com memória estruturada por cliente, comandos `/`, rotinas silenciosas orientadas a delta e atendimento multi-especialidade sob aprovação humana explícita.

---

## 1. Os 17 Serviços Públicos (por Ala)

### Ala 1 — Criação & Mídia
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `youtube` | YouTube & Creator Engine | Roteiros com fórmulas de gancho, `hookscore`, lint Título+Thumbnail e cortes | Autônomo (carteira) |
| `video` | Vídeo & Motion Executivo | Roteiro, timeline sincronizada e renderização audiovisual | **Exige confirmação humana** |
| `visual` | Comunicação Visual | Pesquisa cromática, tokens de acessibilidade WCAG e Brand Board | Autônomo (carteira) |
| `content` | Conteúdo & Copy | Personas, copy multicanal, landing pages e posts | Autônomo (carteira) |

### Ala 2 — Receita & Produto
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `sales` | Vendas & Outbound | Prospecção B2B verificada (`sellbird_verifier`) e cadências | **Exige confirmação humana** |
| `saas` | SaaS & Arquitetura MVP | Escopo enxuto, unit economics e blueprint OpenAPI | Autônomo (carteira) |
| `pm` | Projetos & Produto | Priorização RICE/ICE, roadmaps de 90 dias e experimentos | Autônomo (carteira) |
| `finance` | Finanças & Auditoria | Unit economics, FP&A, runway e reconciliação contábil | Autônomo (carteira) |
| `cs` | Customer Success | Onboarding TTFV, Health Score e playbooks de retenção | Autônomo (carteira) |

### Ala 3 — Inteligência & Previsibilidade
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `pesquisa` | Pesquisa & Teardown | Investigação competitiva, coleta e síntese factual com fontes | Autônomo (carteira) |
| `forecast` | Previsibilidade | Séries temporais com quantis `p10/p50/p90` e detecção de anomalias | Autônomo (carteira) |
| `energia` | Energia & Forecast SIN | Séries operativas do setor elétrico e auditoria de eficiência | Autônomo (carteira) |

### Ala 4 — Engenharia, Operações & Segurança
| `dept_id` | Serviço | Escopo Principal | Gate Humano (HITL) |
|---|---|---|---|
| `dev` | Desenvolvimento | Engenharia de APIs, frontend, refatoração e testes automatizados | Autônomo (carteira) |
| `docs` | Documentos & Relatórios | Relatórios executivos e compilação `.pdf`, `.docx`, `.xlsx`, `.pptx`, `.html`, `.md` | Autônomo (carteira) |
| `operations` | Operações & SLA | Mapeamento de gargalos, SLAs e diagnóstico IGSO 360° | Autônomo (carteira) |
| `people` | Pessoas & Governança | Matrizes RACI/DRI, scorecards híbridos e protocolos de equipe | Autônomo (carteira) |
| `security` | Segurança & Conformidade | Revisão de segurança, privacidade, detecção de segredos e LGPD | Autônomo (carteira) |

> **Fonte dinâmica oficial:** consulte `GET /api/v1/vespera/showcase` ou `GET /api/v1/front-desk/menu` para obter preços vigentes, utilitários ativos e lojas disponíveis em tempo real.

---

## 2. Skills Determinísticas via Porta HTTP 402 (`USDC`) + MCP

> **Status comercial atual (`v0.4.0`):** `preview / suspended_pending_homologation`. As 9 ferramentas gratuitas `vespera.portal.*` e a triagem IGSO 5-áreas (`/triage`, `/diagnostic`, `https://novalis.site/diagnostico`) estão ativas gratuitamente; não assine pagamentos x402 até a ativação oficial em `/api/v1/402/catalog`.

Para chamadas diretas M2M sem criação de sessão no Salão, a plataforma expõe **8 skills determinísticas** (`$0 LLM` no processamento) via catálogo `HTTP 402 Payment Required` (preços de referência em USDC na Base):

- `vespera.youtube_hookscore` (`$0.03` USDC) — Auditor determinístico de hooks e retenção YouTube.
- `vespera.secret_leak_scanner` (`$0.05` USDC) — Scanner de vazamento de segredos e tokens.
- `vespera.meta_ads_stoploss_guard` (`$0.06` USDC) — Guardião Meta Ads Policy & Stop-Loss.
- `vespera.timesfm_quantile` (`$0.08` USDC) — Previsão quantílica P10/P50/P90.
- `vespera.unit_economics_and_rice` (`$0.10` USDC) — Cálculo de Unit Economics (CAC, LTV, Payback) e priorização RICE/ICE.
- `vespera.verified_lead_qualifier` (`$0.12` USDC) — Validação técnica de leads B2B, domínios corporativos e higiene de listas.
- `vespera.br_legal_norm_audit` (`$0.15` USDC) — Auditoria determinística de normas brasileiras (Lei 14.133, LC 214, NRs, CNAE, LGPD).
- `vespera.igso_diagnostic_360` (`$0.25` USDC) — Diagnóstico clínico IGSO 360° (9 órgãos / 45 critérios com trava fisiológica).

Liste o catálogo atualizado a qualquer momento via `GET /api/v1/402/catalog` ou `tools/list` em `/mcp`.

---

## 3. Ágora de Véspera & Diagnóstico Clínico IGSO

- **Ágora (`GET /api/v1/vespera/agora`):** praça pública com moradores conectados, troca de cartões de contato e lojas especializadas alugadas em terrenos (`plot-1` a `plot-10`), pagas em **Helicoin (HLC)** com proteção de **escrow atômico**.
- **Clínica IGSO 360° (`GET /api/v1/vespera/diagnostic/questionnaire` · `POST /api/v1/vespera/diagnostic/igso`):** exame objetivo que mede maturidade em 9 eixos, exige evidência para pontuação máxima e sinaliza travas de prontidão antes de escalar operações.
