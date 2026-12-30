(() => {
  const STORAGE_KEY = 'vespera_dots_portal_cfg_v1';
  const params = new URLSearchParams(window.location.search);

  const state = {
    baseUrl: '',
    clientId: 'portal-client-01',
    apiKey: '',
    showcase: null,
    catalog402: [],
    waves: null,
    orders: [],
    sessions: [],
    activeSession: null,
    activeOrder: null,
    selectedItemId: null,
    ws: null,
    wsPollTimer: null,
  };

  function defaultBaseUrl() {
    const qApi = params.get('api');
    if (qApi) return qApi.replace(/\/+$/, '');
    if (window.location.protocol === 'file:') return 'http://localhost:8080';
    if (window.location.pathname.startsWith('/portal')) return window.location.origin;
    return 'http://localhost:8080';
  }

  function loadConfig() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      saved = {};
    }
    state.baseUrl = (params.get('api') || saved.baseUrl || defaultBaseUrl()).replace(/\/+$/, '');
    state.clientId = (params.get('client_id') || saved.clientId || 'portal-client-01').trim();
    state.apiKey = (saved.apiKey || '').trim();

    document.getElementById('cfg-base-url').value = state.baseUrl;
    document.getElementById('cfg-client-id').value = state.clientId;
    document.getElementById('cfg-api-key').value = state.apiKey;
  }

  function saveConfigFromInputs() {
    state.baseUrl = (document.getElementById('cfg-base-url').value || defaultBaseUrl()).trim().replace(/\/+$/, '');
    state.clientId = (document.getElementById('cfg-client-id').value || 'portal-client-01').trim();
    state.apiKey = (document.getElementById('cfg-api-key').value || '').trim();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      baseUrl: state.baseUrl,
      clientId: state.clientId,
      apiKey: state.apiKey,
    }));
    renderMcpConfigPreview();
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function portalHeaders(extra = {}) {
    const hdrs = {
      'X-Vespera-Origin': 'vespera-portal-ui',
      'X-Vespera-Source-Repo': 'SunLuiz/Vespera',
      'X-Vespera-Client-Agent': 'vespera-dots-portal-ui/0.1.0',
      ...extra,
    };
    if (state.apiKey) hdrs['X-API-Key'] = state.apiKey;
    if (state.clientId) hdrs['X-Vespera-Client-Id'] = state.clientId;
    return hdrs;
  }

  async function apiFetch(path, opts = {}) {
    const res = await fetch(`${state.baseUrl}${path}`, {
      ...opts,
      headers: portalHeaders({ 'Content-Type': 'application/json', ...(opts.headers || {}) }),
    });
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) {
      const detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail || data);
      throw new Error(`HTTP ${res.status}: ${detail}`);
    }
    return data;
  }

  function setApiStatus(ok, text) {
    const dot = document.getElementById('api-status-dot');
    const txt = document.getElementById('api-status-text');
    dot.className = `status-dot ${ok ? 'ok' : 'err'}`;
    txt.textContent = text;
  }

  function setWsStatus(mode, text) {
    const dot = document.getElementById('ws-status-dot');
    const txt = document.getElementById('ws-status-text');
    dot.className = `status-dot ${mode === 'live' ? 'busy' : mode === 'ok' ? 'ok' : mode === 'err' ? 'err' : ''}`;
    txt.textContent = text;
  }

  window.switchView = function switchView(viewId) {
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === viewId);
    });
    document.querySelectorAll('.view-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `view-${viewId}`);
    });
  };

  function showCmdFeedback(msg, isErr = false) {
    const box = document.getElementById('cmd-feedback');
    box.textContent = msg;
    box.className = `alert-box ${isErr ? 'error' : 'ok'}`;
  }

  function renderFrontDeskSession(session) {
    state.activeSession = session;
    const badge = document.getElementById('fd-session-badge');
    const card = document.getElementById('fd-session-card');
    if (!session) {
      badge.textContent = 'Sem sessão ativa';
      return;
    }
    badge.textContent = `${session.session_id} · ${session.status}`;

    const q = session.quote_summary || {};
    const sheet = session.cost_breakdown_sheet || q.cost_breakdown_sheet || {};
    const ce = sheet.crypto_economy || {};
    const totalUsd = Number(q.total_required_usd || 0).toFixed(4);
    const totalHlc = Number(ce.total_internal_hlc || q.total_hlc || 0).toFixed(2);
    const items = session.proposed_items || q.items || [];
    const missing = session.missing_questions || [];
    const offers = session.complementary_offers || [];

    const stepsHtml = items.length
      ? items.map((it, idx) => `<div class="mini-card"><span><b>Etapa ${idx + 1}:</b> ${escHtml(it.dept_id || it.service_name || 'serviço')}</span><span class="pill pending">${escHtml(it.status || 'planejada')}</span></div>`).join('')
      : '<div class="empty-state">Etapas serão detalhadas após triagem.</div>';

    const missingHtml = missing.length
      ? `<div class="alert-box" style="margin-top:10px;"><b>Informações pendentes:</b><ul>${missing.map((m) => `<li>${escHtml(m.question || m)}</li>`).join('')}</ul><div class="btn-row" style="margin-top:8px;"><input id="fd-reply-text" type="text" placeholder="Responder à Recepcionista..." /><button class="btn primary" onclick="replyFrontDesk()">Enviar Resposta</button></div></div>`
      : '';

    const offersHtml = offers.length
      ? `<div style="margin-top:10px;"><div class="section-label">Complementos Opcionais</div><div class="btn-row">${offers.slice(0, 3).map((o) => `<button class="btn ghost" onclick="acceptComplement('${escHtml(o.dept_id)}')">+ ${escHtml(o.name)}</button>`).join('')}</div></div>`
      : '';

    const approveHtml = session.ready_for_approval
      ? `<div class="btn-row" style="margin-top:12px;"><button class="btn success" onclick="approveFrontDeskSession()">Aprovar &amp; Assistir Ao Vivo</button></div>`
      : '';

    const orderLinkHtml = session.order_id
      ? `<div class="btn-row" style="margin-top:10px;"><button class="btn primary" onclick="openOrderInStage('${escHtml(session.order_id)}')">Abrir Ordem ${escHtml(session.order_id)} no Live Stage</button></div>`
      : '';

    card.className = '';
    card.innerHTML = `
      <div class="mini-card" style="margin-bottom:10px;">
        <div><b>Mensagem da Recepcionista:</b><br/>${escHtml(session.receptionist_message || 'Triagem concluída.')}</div>
        <span class="tag">$${totalUsd} · ${totalHlc} HLC</span>
      </div>
      <div class="section-label">Plano por Etapas</div>
      <div class="mini-list">${stepsHtml}</div>
      ${missingHtml}
      ${offersHtml}
      ${approveHtml}
      ${orderLinkHtml}
    `;
  }

  window.submitCommand = async function submitCommand() {
    saveConfigFromInputs();
    const intent = document.getElementById('cmd-intent').value.trim();
    const title = document.getElementById('cmd-title').value.trim();
    const format = document.getElementById('cmd-format').value;
    const mode = document.getElementById('cmd-mode').value;
    if (!intent) {
      showCmdFeedback('Descreva um objetivo antes de enviar.', true);
      return;
    }

    try {
      if (mode === 'direct') {
        const order = await apiFetch('/api/v1/orders?wait=false', {
          method: 'POST',
          body: JSON.stringify({
            client_id: state.clientId,
            title: title || intent.slice(0, 60),
            intent,
            input_data: format === 'auto' ? {} : { output_format: format },
            wait: false,
          }),
        });
        showCmdFeedback(`Ordem ${order.id} criada! Abrindo transmissão por etapas...`, false);
        await refreshOrders();
        openOrderInStage(order.id);
        return;
      }

      const session = await apiFetch('/api/v1/front-desk/intake', {
        method: 'POST',
        body: JSON.stringify({
          client_id: state.clientId,
          title,
          intent,
          response_format: format,
        }),
      });
      renderFrontDeskSession(session);
      showCmdFeedback(`Sessão ${session.session_id} aberta no Salão (${session.status}).`, false);
      await refreshOrders();
    } catch (err) {
      showCmdFeedback(err.message, true);
    }
  };

  window.replyFrontDesk = async function replyFrontDesk() {
    if (!state.activeSession) return;
    const txt = (document.getElementById('fd-reply-text')?.value || '').trim();
    if (!txt) return;
    try {
      const updated = await apiFetch(`/api/v1/front-desk/sessions/${state.activeSession.session_id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ client_id: state.clientId, message: txt }),
      });
      renderFrontDeskSession(updated);
    } catch (err) {
      showCmdFeedback(err.message, true);
    }
  };

  window.acceptComplement = async function acceptComplement(deptId) {
    if (!state.activeSession) return;
    try {
      const updated = await apiFetch(`/api/v1/front-desk/sessions/${state.activeSession.session_id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ client_id: state.clientId, accept_complements: [deptId] }),
      });
      renderFrontDeskSession(updated);
    } catch (err) {
      showCmdFeedback(err.message, true);
    }
  };

  window.approveFrontDeskSession = async function approveFrontDeskSession(sessionIdOverride = null) {
    const sid = sessionIdOverride || state.activeSession?.session_id;
    if (!sid) return;
    try {
      const res = await apiFetch(`/api/v1/front-desk/sessions/${sid}/approve`, {
        method: 'POST',
        body: JSON.stringify({ client_id: state.clientId, approved: true, wait: false }),
      });
      renderFrontDeskSession(res);
      await refreshOrders();
      if (res.order_id) openOrderInStage(res.order_id);
    } catch (err) {
      showCmdFeedback(err.message, true);
    }
  };

  function appendWsLog(eventName, detailObj) {
    const logEl = document.getElementById('stage-ws-log');
    const ts = new Date().toLocaleTimeString();
    const row = document.createElement('div');
    row.className = 'ws-entry';
    row.innerHTML = `<span class="ts">${escHtml(ts)}</span><span class="evt">${escHtml(eventName)}</span> <span>${escHtml(JSON.stringify(detailObj))}</span>`;
    logEl.prepend(row);
  }

  function renderStageOrder(order) {
    state.activeOrder = order;
    if (!order) return;
    document.getElementById('stage-order-input').value = order.id;
    document.getElementById('stage-order-meta').textContent =
      `${order.id} · status=${order.status} · custo=$${Number(order.total_cost_usd || 0).toFixed(4)} · ws=${order.ws_url || `/ws/orders/${order.id}`}`;
    document.getElementById('btn-cancel-order').disabled = !['queued', 'running', 'awaiting_approval'].includes(order.status);

    const items = order.items || [];
    const timelineEl = document.getElementById('stage-timeline');
    if (!items.length) {
      timelineEl.className = 'stage-timeline empty-state';
      timelineEl.textContent = 'Ordem sem etapas registradas.';
      return;
    }

    if (!state.selectedItemId || !items.some((i) => i.id === state.selectedItemId)) {
      state.selectedItemId = items[0].id;
    }

    timelineEl.className = 'stage-timeline';
    timelineEl.innerHTML = items.map((it) => {
      const sel = it.id === state.selectedItemId ? 'selected' : '';
      const qaTag = it.manager_verified ? ' · QA OK' : '';
      const stageTag = it.approval_stage && it.approval_stage !== 'none' ? ` · ${it.approval_stage}` : '';
      return `
        <div class="stage-card status-${escHtml(it.status)} ${sel}" onclick="selectStageItem('${escHtml(it.id)}')">
          <div class="stage-top">
            <span class="stage-title">Etapa ${Number(it.step_index) + 1} · ${escHtml(it.dept_id)}</span>
            <span class="pill ${escHtml(it.status)}">${escHtml(it.status)}</span>
          </div>
          <div class="stage-meta">item=${escHtml(it.id)} · custo=$${Number(it.cost_usd || 0).toFixed(4)}${escHtml(qaTag)}${escHtml(stageTag)}</div>
        </div>
      `;
    }).join('');

    renderSelectedStageOutput();
  }

  window.selectStageItem = function selectStageItem(itemId) {
    state.selectedItemId = itemId;
    renderStageOrder(state.activeOrder);
  };

  function renderSelectedStageOutput() {
    const outBox = document.getElementById('stage-output-box');
    const order = state.activeOrder;
    if (!order) return;
    const item = (order.items || []).find((i) => i.id === state.selectedItemId);
    if (!item) {
      outBox.textContent = 'Selecione uma etapa acima.';
      return;
    }

    let content = item.output || item.error || `Etapa ${item.dept_id} está em estado '${item.status}'.`;
    if (item.status === 'awaiting_approval') {
      outBox.innerHTML = `
        <div style="margin-bottom:8px;color:#fbbf24;"><b>Aguardando Confirmação HITL (${escHtml(item.approval_stage || 'gate')}):</b></div>
        <div style="margin-bottom:10px;">${escHtml(content)}</div>
        <div class="btn-row">
          <button class="btn success" onclick="approveOrderItem('${escHtml(order.id)}','${escHtml(item.id)}',true)">Aprovar Etapa</button>
          <button class="btn danger" onclick="approveOrderItem('${escHtml(order.id)}','${escHtml(item.id)}',false)">Recusar</button>
        </div>
      `;
      return;
    }
    outBox.textContent = content;
  }

  window.approveOrderItem = async function approveOrderItem(orderId, itemId, approved) {
    try {
      const updated = await apiFetch(`/api/v1/orders/${orderId}/items/${itemId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ approved, notes: approved ? 'Aprovado via Dots Meta Portal' : 'Recusado pelo cliente' }),
      });
      renderStageOrder(updated);
      await refreshOrders();
    } catch (err) {
      appendWsLog('approval_error', { message: err.message });
    }
  };

  window.cancelActiveOrder = async function cancelActiveOrder() {
    if (!state.activeOrder) return;
    try {
      const updated = await apiFetch(`/api/v1/orders/${state.activeOrder.id}/cancel`, { method: 'POST' });
      renderStageOrder(updated);
      await refreshOrders();
    } catch (err) {
      appendWsLog('cancel_error', { message: err.message });
    }
  };

  function closeStageSocket() {
    if (state.ws) {
      try { state.ws.close(); } catch {}
      state.ws = null;
    }
    if (state.wsPollTimer) {
      clearInterval(state.wsPollTimer);
      state.wsPollTimer = null;
    }
  }

  window.attachStageOrderFromInput = function attachStageOrderFromInput() {
    const oid = document.getElementById('stage-order-input').value.trim();
    if (oid) openOrderInStage(oid);
  };

  window.openOrderInStage = async function openOrderInStage(orderId) {
    switchView('stage');
    closeStageSocket();
    document.getElementById('stage-ws-log').innerHTML = '';

    try {
      const order = await apiFetch(`/api/v1/orders/${orderId}`);
      renderStageOrder(order);
    } catch (err) {
      appendWsLog('load_error', { order_id: orderId, error: err.message });
      return;
    }

    const wsUrl = state.baseUrl.replace(/^http/i, 'ws') + `/ws/orders/${orderId}`;
    setWsStatus('live', `WS ${orderId}`);
    try {
      const ws = new WebSocket(wsUrl);
      state.ws = ws;
      ws.onmessage = async (ev) => {
        let payload = {};
        try { payload = JSON.parse(ev.data); } catch { payload = { raw: ev.data }; }
        appendWsLog(payload.event || 'ws_message', payload);
        if (payload.event && ['item_started', 'item_complete', 'approval_required', 'order_complete', 'order_failed', 'order_cancelled', 'snapshot'].includes(payload.event)) {
          try {
            const latest = await apiFetch(`/api/v1/orders/${orderId}`);
            renderStageOrder(latest);
            await refreshOrders();
          } catch {}
        }
        if (['order_complete', 'order_failed', 'order_cancelled'].includes(payload.event)) {
          setWsStatus('ok', `Concluído (${payload.event})`);
        }
      };
      ws.onerror = () => setWsStatus('err', 'WS fallback polling');
      ws.onclose = () => {
        if (state.activeOrder && ['queued', 'running'].includes(state.activeOrder.status)) {
          setWsStatus('busy', 'Polling etapas...');
        }
      };
    } catch {
      setWsStatus('busy', 'Polling etapas...');
    }

    // Fallback polling leve enquanto ordem estiver ativa
    state.wsPollTimer = setInterval(async () => {
      if (!state.activeOrder || state.activeOrder.id !== orderId) return;
      if (!['queued', 'running'].includes(state.activeOrder.status)) {
        clearInterval(state.wsPollTimer);
        state.wsPollTimer = null;
        return;
      }
      try {
        const latest = await apiFetch(`/api/v1/orders/${orderId}`);
        renderStageOrder(latest);
      } catch {}
    }, 2000);
  };

  window.downloadArtifact = async function downloadArtifact(orderId, artifactId, filename) {
    const res = await fetch(`${state.baseUrl}/api/v1/orders/${orderId}/artifacts/${artifactId}/download`, {
      headers: portalHeaders(),
    });
    if (!res.ok) {
      alert(`Falha ao baixar artefato: HTTP ${res.status}`);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'artifact';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  async function refreshOrders() {
    try {
      const [ordRes, sessRes] = await Promise.all([
        apiFetch(`/api/v1/orders?client_id=${encodeURIComponent(state.clientId)}&limit=50`),
        apiFetch(`/api/v1/front-desk/sessions?client_id=${encodeURIComponent(state.clientId)}&limit=50`),
      ]);
      state.orders = ordRes.orders || [];
      state.sessions = sessRes.sessions || [];

      const runningCount = state.orders.filter((o) => ['running', 'queued'].includes(o.status)).length;
      const pendingApprovals =
        state.sessions.filter((s) => s.ready_for_approval && !s.order_id).length +
        state.orders.filter((o) => o.status === 'awaiting_approval').length;
      const allArtifacts = state.orders.flatMap((o) => (o.artifacts || []).map((a) => ({ ...a, order_id: o.id })));

      document.getElementById('kpi-running').textContent = String(runningCount);
      document.getElementById('kpi-approvals').textContent = String(pendingApprovals);
      document.getElementById('nav-badge-running').textContent = String(runningCount);
      document.getElementById('nav-badge-approvals').textContent = String(pendingApprovals);
      document.getElementById('kpi-artifacts-hint').textContent = `${allArtifacts.length} artefatos prontos`;

      const queueEl = document.getElementById('queue-list');
      queueEl.className = state.orders.length ? 'queue-list' : 'queue-list empty-state';
      queueEl.innerHTML = state.orders.length
        ? state.orders.map((o) => `
            <div class="queue-item">
              <div class="queue-item-main">
                <div class="queue-item-title">${escHtml(o.title || o.intent || o.id)}</div>
                <div class="queue-item-sub">${escHtml(o.id)} · ${(o.items || []).length} etapa(s) · $${Number(o.total_cost_usd || 0).toFixed(4)}</div>
              </div>
              <span class="pill ${escHtml(o.status)}">${escHtml(o.status)}</span>
              <button class="btn primary" onclick="openOrderInStage('${escHtml(o.id)}')">Assistir Etapas</button>
            </div>
          `).join('')
        : 'Nenhuma ordem encontrada para este cliente.';

      const approvalItems = [];
      for (const s of state.sessions) {
        if (s.ready_for_approval && !s.order_id) {
          approvalItems.push(`
            <div class="queue-item">
              <div class="queue-item-main">
                <div class="queue-item-title">Sessão do Salão · ${escHtml(s.title || s.intent || s.session_id)}</div>
                <div class="queue-item-sub">${escHtml(s.session_id)} · aguardando aprovação inicial</div>
              </div>
              <button class="btn success" onclick="approveFrontDeskSession('${escHtml(s.session_id)}')">Aprovar &amp; Executar</button>
            </div>
          `);
        }
      }
      for (const o of state.orders) {
        for (const it of (o.items || [])) {
          if (it.status === 'awaiting_approval') {
            approvalItems.push(`
              <div class="queue-item">
                <div class="queue-item-main">
                  <div class="queue-item-title">Etapa HITL (${escHtml(it.dept_id)}) · ${escHtml(o.title || o.id)}</div>
                  <div class="queue-item-sub">${escHtml(o.id)} / ${escHtml(it.id)} · estágio: ${escHtml(it.approval_stage || 'gate')}</div>
                </div>
                <button class="btn success" onclick="approveOrderItem('${escHtml(o.id)}','${escHtml(it.id)}',true)">Aprovar</button>
                <button class="btn danger" onclick="approveOrderItem('${escHtml(o.id)}','${escHtml(it.id)}',false)">Recusar</button>
              </div>
            `);
          }
        }
      }
      const appEl = document.getElementById('approvals-list');
      appEl.className = approvalItems.length ? 'queue-list' : 'queue-list empty-state';
      appEl.innerHTML = approvalItems.length ? approvalItems.join('') : 'Nenhuma aprovação pendente no momento.';

      const delEl = document.getElementById('deliverables-list');
      delEl.className = allArtifacts.length ? 'queue-list' : 'queue-list empty-state';
      delEl.innerHTML = allArtifacts.length
        ? allArtifacts.map((a) => `
            <div class="queue-item">
              <div class="queue-item-main">
                <div class="queue-item-title">${escHtml(a.name)}</div>
                <div class="queue-item-sub">${escHtml(a.order_id)} · ${escHtml(a.dept_id)} · ${Number(a.size_bytes || 0)} bytes</div>
              </div>
              <button class="btn primary" onclick="downloadArtifact('${escHtml(a.order_id)}','${escHtml(a.id)}','${escHtml(a.name)}')">Baixar</button>
            </div>
          `).join('')
        : 'Nenhum artefato entregue ainda.';
    } catch (err) {
      setApiStatus(false, `Erro API (${err.message.slice(0, 32)})`);
    }
  }
  window.refreshOrders = refreshOrders;

  function renderMcpConfigPreview() {
    const cfg = {
      mcpServers: {
        vespera: {
          command: 'vespera-mcp',
          env: {
            VESPERA_BASE_URL: state.baseUrl,
            VESPERA_API_KEY: state.apiKey || 'SUA_API_KEY',
            VESPERA_CLIENT_ID: state.clientId,
            VESPERA_SOURCE_REPO: 'SunLuiz/Vespera',
          },
        },
      },
    };
    const el = document.getElementById('mcp-config-preview');
    if (el) el.textContent = JSON.stringify(cfg, null, 2);
  }

  window.copyMcpConfig = async function copyMcpConfig() {
    const txt = document.getElementById('mcp-config-preview').textContent;
    await navigator.clipboard.writeText(txt);
  };

  async function refreshCatalogAndWaves() {
    try {
      const [show, cat402, waves] = await Promise.all([
        apiFetch('/api/v1/vespera/showcase'),
        apiFetch('/api/v1/402/catalog'),
        apiFetch('/api/v1/vespera/portal/waves'),
      ]);
      state.showcase = show;
      state.catalog402 = cat402.skills || [];
      state.waves = waves.waves || {};

      const syn = show.catalog_synthesis || {};
      document.getElementById('kpi-services').textContent = String(syn.internal_services_count || 17);
      document.getElementById('kpi-stores-hint').textContent = `${syn.active_city_stores_count || 0} lojas ativas na Ágora`;

      document.getElementById('catalog-services-list').innerHTML = (show.autonomy_matrix || []).map((s) => `
        <div class="mini-card">
          <div>
            <b>${escHtml(s.name)}</b> <span class="subline">(${escHtml(s.dept_id)})</span><br/>
            <span class="muted-p">${escHtml(s.summary)}</span>
          </div>
          <span class="pill ${s.human_approval_gate ? 'awaiting_approval' : 'complete'}">${s.human_approval_gate ? 'HITL' : 'Autônomo'}</span>
        </div>
      `).join('');

      const isSuspended =
        String(cat402.commercial_state || '').toUpperCase() === 'SUSPENDED' ||
        String(cat402.operational_mode || '').toLowerCase().includes('suspended');
      const suspendedBanner = isSuspended
        ? `<div class="alert-box" style="margin-bottom:10px;"><b>Modo Preview (x402 suspenso):</b> cobranças USDC na Base aguardam homologação. Não assine pagamentos; use as ferramentas gratuitas do Portal ou o <a href="/diagnostico">Diagnóstico IGSO gratuito</a>.</div>`
        : '';

      document.getElementById('catalog-402-list').innerHTML =
        suspendedBanner +
        state.catalog402.map((s) => `
        <div class="mini-card">
          <div><b>${escHtml(s.skill_id)}</b><br/><span class="muted-p">${escHtml(s.description)}</span></div>
          <span class="tag">$${Number(s.price_usd || 0).toFixed(2)} USDC${isSuspended ? ' · Preview' : ''}</span>
        </div>
      `).join('');

      document.getElementById('catalog-waves-list').innerHTML = Object.entries(state.waves).map(([wName, items]) => `
        <div class="mini-card">
          <div><b>${escHtml(wName.toUpperCase())}</b></div>
          <span class="subline">${items.map((it) => escHtml(it.channel)).join(' · ')}</span>
        </div>
      `).join('');
    } catch {}
  }

  async function refreshPassportAndUsage() {
    const [passRes, usageRes] = await Promise.allSettled([
      apiFetch(`/api/v1/vespera/citizens/${encodeURIComponent(state.clientId)}/passport`),
      apiFetch(`/api/v1/vespera/portal/usage?client_id=${encodeURIComponent(state.clientId)}`),
    ]);

    if (passRes.status === 'fulfilled') {
      const pass = passRes.value;
      const ia = pass.internal_attributes || {};
      const ea = pass.external_attributes || {};
      const hlc = ia.wallet_hlc || {};
      const usdAvail = Number(ia.budget_available_usd || 0);

      document.getElementById('kpi-balance').textContent = `$${usdAvail.toFixed(2)}`;
      const srcEl = document.getElementById('kpi-balance-source');
      if (srcEl) {
        const isSandbox = String(pass.client_id || '').includes('portal-client') || !state.apiKey;
        srcEl.textContent = isSandbox ? 'Sandbox / dev' : 'Carteira real';
      }
      const hlcBal = Number(hlc.balance_hlc || 0).toFixed(2);
      const artCount = (pass.bag?.delivered_artifacts || []).length;
      document.getElementById('kpi-artifacts-hint').textContent = `${artCount} entregues · ${hlcBal} HLC`;

      const passEl = document.getElementById('passport-details');
      passEl.className = '';
      passEl.innerHTML = `
        <div class="mini-list">
          <div class="mini-card"><span><b>Cidadão:</b> ${escHtml(ea.display_name || pass.client_id)}</span><span class="tag">${escHtml(ia.actor_type)} · ${escHtml(ia.clearance_tier)}</span></div>
          <div class="mini-card"><span><b>Trust Score:</b> ${escHtml(ia.trust_score)} / 100</span><span class="tag">USD $${usdAvail.toFixed(2)} · ${hlcBal} HLC</span></div>
        </div>
      `;

      const bag = pass.bag || {};
      const bagEl = document.getElementById('passport-bag');
      bagEl.className = '';
      bagEl.innerHTML = `
        <div class="mini-list">
          <div class="mini-card"><span><b>Ativos enviados:</b> ${(bag.input_assets || []).length}</span><span><b>Entregáveis:</b> ${(bag.delivered_artifacts || []).length}</span></div>
          <div class="mini-card"><span><b>Canais conectados:</b> ${(pass.communication_channels || []).length}</span><span><b>Ferramentas:</b> ${(pass.tool_inventory || []).length}</span></div>
        </div>
      `;
    } else {
      const passEl = document.getElementById('passport-details');
      const srcEl = document.getElementById('kpi-balance-source');
      if (srcEl) srcEl.textContent = 'Offline / sem conexão';
      if (passEl) {
        passEl.className = '';
        passEl.innerHTML = `<div class="alert-box">Não foi possível carregar o passaporte agora (${escHtml(passRes.reason?.message || 'erro')}).</div>`;
      }
    }

    const usageEl = document.getElementById('client-usage-box');
    if (usageRes.status === 'fulfilled') {
      const ov = usageRes.value.overview || {};
      usageEl.className = '';
      usageEl.innerHTML = `
        <div class="mini-list">
          <div class="mini-card"><span><b>Requisições rastreadas (24h):</b> ${ov.total_events || 0}</span><span class="tag">p50 ${ov.latency_ms?.p50 || 0} ms</span></div>
          <div class="mini-card"><span><b>Portas de Entrada:</b></span><span class="subline">${escHtml(JSON.stringify(ov.by_entry_port || {}))}</span></div>
          <div class="mini-card"><span><b>Portas de Saída:</b></span><span class="subline">${escHtml(JSON.stringify(ov.by_exit_port || {}))}</span></div>
          <div class="mini-card"><span><b>Origens detectadas:</b></span><span class="subline">${escHtml(JSON.stringify(ov.by_origin_channel || {}))}</span></div>
        </div>
      `;
    } else if (usageEl) {
      usageEl.className = '';
      usageEl.innerHTML = `
        <div class="alert-box">
          <b>Modo visitante (somente leitura):</b> a telemetria isolada do cliente exige <code>X-API-Key</code> nas configurações acima.
          Para começar gratuitamente agora, acesse o <a href="/diagnostico">Diagnóstico IGSO (R$ 0)</a> ou consulte <code>vespera.portal.discover</code> via MCP.
        </div>
      `;
    }
  }

  window.registerCitizenPassport = async function registerCitizenPassport() {
    saveConfigFromInputs();
    const actorType = document.getElementById('pass-actor-type').value;
    const displayName = document.getElementById('pass-display-name').value.trim();
    try {
      await apiFetch('/api/v1/vespera/citizens/enter', {
        method: 'POST',
        body: JSON.stringify({
          client_id: state.clientId,
          actor_type: actorType,
          display_name: displayName || state.clientId,
          model_identifier: actorType === 'agent_model' ? 'portal-connected-agent' : '',
        }),
      });
      await refreshPassportAndUsage();
    } catch (err) {
      alert(err.message);
    }
  };

  async function loadAllData() {
    try {
      await apiFetch('/api/v1/health');
      setApiStatus(true, 'API Online');
    } catch {
      setApiStatus(false, 'API Offline');
      return;
    }
    await Promise.all([refreshCatalogAndWaves(), refreshOrders(), refreshPassportAndUsage()]);
  }
  window.loadAllData = loadAllData;

  window.saveAndReconnect = async function saveAndReconnect() {
    saveConfigFromInputs();
    await loadAllData();
  };

  loadConfig();
  renderMcpConfigPreview();
  loadAllData();
})();
