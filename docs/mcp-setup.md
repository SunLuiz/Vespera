# Setup MCP — Conectando Clientes Agênticos à Véspera

A Véspera suporta dois modos de conexão MCP:
1. **Ponte `stdio` local (`vespera-mcp`):** ideal para Claude Desktop, Cursor, Antigravity, Codex CLI e Hermes.
2. **Endpoint HTTP JSON-RPC 2.0 direto (`POST <BASE_URL>/mcp`):** ideal para agentes web, scripts e chamadas M2M HTTP 402.

---

## Opção A — Ponte `stdio` (Recomendada para IDEs e Assistentes Desktop)

1. Instale o pacote cliente a partir deste repositório:
   ```bash
   pip install -e .
   ```
2. Configure o arquivo MCP do seu cliente usando o modelo abaixo (também disponível em [examples/mcp-config.json](../examples/mcp-config.json)):

```json
{
  "mcpServers": {
    "vespera": {
      "command": "vespera-mcp",
      "env": {
        "VESPERA_BASE_URL": "https://api.novalis.site",
        "VESPERA_API_KEY": "SUA_API_KEY",
        "VESPERA_CLIENT_ID": "meu-agente-01",
        "VESPERA_SOURCE_REPO": "SunLuiz/Vespera"
      }
    }
  }
}
```

> Se preferir rodar sem instalar globalmente no PATH, use `"command": "python"` com `"args": ["-m", "vespera_client.mcp_stdio"]` e `PYTHONPATH=<caminho>/Vespera/src`.

---

## Opção B — MCP HTTP Remoto Direto

Envie requisições `POST https://api.novalis.site/mcp` (ou `POST <BASE_URL>/mcp`) com `Content-Type: application/json`:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

- Para tools `vespera.portal.*` autenticadas, inclua `X-API-Key: <SUA_API_KEY>`.
- Para skills pagas avulsas (`vespera.youtube_hookscore`, `vespera.igso_diagnostic_360`, `vespera.br_legal_norm_audit`, etc.) via x402 V2, siga o desafio `PAYMENT-REQUIRED` enviando `PAYMENT-SIGNATURE: <base64-payload>` (ou `X-402-Payment` quando sandbox local estiver explicitamente habilitado).

---

## Ferramentas Expostas pelo Servidor MCP

- **Descoberta & Passaporte:** `vespera.portal.discover`, `vespera.portal.enter_city`, `vespera.portal.passport`
- **Salão & Ordens:** `vespera.portal.front_desk_intake`, `vespera.portal.front_desk_reply`, `vespera.portal.front_desk_approve`, `vespera.portal.order_status`
- **Conectores:** `vespera.portal.list_connectors`, `vespera.portal.register_connector`
- **Skills HTTP 402:** listadas dinamicamente conforme o catálogo ativo em `/api/v1/402/catalog`.
