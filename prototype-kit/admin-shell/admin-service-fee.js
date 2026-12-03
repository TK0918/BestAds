/*
 * 服务费设置交互优化：账户服务费与代理服务费对比。
 * 不改服务费计算逻辑，只在设置入口展示代理服务费与服务费差额。
 * 口径：代理服务费取广告账户「开户代理」在代理管理中的当前费率；费率停用或未匹配代理按 0% 计算。
 * 服务费差额 = 账户服务费 − 代理服务费；大于 0 赚取，等于 0 持平，小于 0 让利。不含返点差额。
 */
(function () {
  'use strict';

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const round2 = value => Math.round(Number(value || 0) * 100) / 100;
  const pct = value => `${round2(value).toFixed(2)}%`;
  const signedPct = value => `${value > 0 ? '+' : ''}${round2(value).toFixed(2)}%`;
  const signedAmount = value => `${value > 0 ? '+' : ''}${round2(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const now = () => {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
  const OPERATOR = '管理员(admin@bestfulfill.com)';

  // 代理管理 Mock：代理英文名 → 服务费率 / 费率状态
  const AGENT_RATES = {
    Madhouse: { rate: 5, status: '启用' },
    Gimc: { rate: 20, status: '启用' },
    Rockads: { rate: 5, status: '启用' },
    MeetSocial: { rate: 10, status: '启用' },
    Panda: { rate: 3, status: '停用' },
    Wezonet: { rate: 1.5, status: '启用' },
    'it-test': { rate: 2, status: '启用' },
    'GIMC-Manual': { rate: 0, status: '启用' },
    'txm-test': { rate: 8, status: '启用' }
  };

  function agentInfo(agent) {
    const name = String(agent || '').trim();
    if (!name || name === '-') return { agent: '-', effective: 0, note: '未匹配开户代理，按 0% 计算' };
    const item = AGENT_RATES[name];
    if (!item) return { agent: name, effective: 0, note: '代理管理未配置该代理，按 0% 计算' };
    if (item.status === '停用') return { agent: name, rate: item.rate, status: item.status, effective: 0, note: '代理服务费已停用，按0%计算' };
    return { agent: name, rate: item.rate, status: item.status, effective: item.rate, note: '' };
  }

  function parseRate(value) {
    const text = String(value == null ? '' : value).trim().replace(/%$/, '');
    if (!text) return { empty: true, ok: false };
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(text) || Number(text) > 100) return { empty: false, ok: false };
    return { empty: false, ok: true, value: Number(text) };
  }

  function evaluate(accountRate, agent) {
    const info = agentInfo(agent);
    if (accountRate == null || Number.isNaN(accountRate)) return { info, spread: null, verdict: '' };
    const spread = round2(accountRate - info.effective);
    const verdict = spread > 0 ? '赚取' : spread < 0 ? '让利' : '持平';
    return { info, spread, verdict };
  }

  const verdictClass = verdict => verdict === '赚取' ? 'is-gain' : verdict === '让利' ? 'is-loss' : 'is-even';
  const verdictTag = verdict => {
    if (!verdict) return '';
    const cls = verdict === '赚取' ? 'status-success' : verdict === '让利' ? 'status-danger' : 'status-info';
    return `<span class="status-tag ${cls}">${esc(verdict)}</span>`;
  };
  const spreadHtml = result => result.spread == null
    ? '<span class="muted">-</span>'
    : `<span class="svc-spread ${verdictClass(result.verdict)}">${esc(signedPct(result.spread))}</span>`;
  const verdictHtml = result => verdictTag(result.verdict) || '<span class="muted">-</span>';
  const agentRateHtml = info => `<span class="svc-agent-rate">${esc(pct(info.status ? info.rate : info.effective))}</span>`;
  const agentStatusHtml = info => `${info.status
    ? `<span class="status-tag ${info.status === '停用' ? 'status-danger' : 'status-success'}">${esc(info.status)}</span>`
    : '<span class="muted">-</span>'}${info.note ? `<span class="svc-note">${esc(info.note)}</span>` : ''}`;

  function agentFeeCell(row) {
    return agentRateHtml(agentInfo(row?.agent));
  }

  function agentStatusCell(row) {
    return agentStatusHtml(agentInfo(row?.agent));
  }

  function rowResult(row) {
    const rate = parseRate(row?.accountFee);
    return evaluate(rate.ok ? rate.value : null, row?.agent);
  }

  function spreadCell(row) {
    return spreadHtml(rowResult(row));
  }

  function verdictCell(row) {
    return verdictHtml(rowResult(row));
  }

  function isFeePage() {
    return /service-fee-config$/.test(document.body?.dataset.adminPage || '');
  }

  function injectStyle() {
    if (document.getElementById('svc-fee-style')) return;
    const style = document.createElement('style');
    style.id = 'svc-fee-style';
    style.textContent = `
      .svc-spread{font-weight:600;font-variant-numeric:tabular-nums}
      .svc-spread.is-gain{color:var(--admin-success)}
      .svc-spread.is-loss{color:var(--admin-danger)}
      .svc-spread.is-even{color:var(--admin-text)}
      .svc-note{display:block;margin-top:2px;font-size:12px;line-height:16px;color:var(--admin-warning);white-space:normal}
      .svc-agent-rate{font-variant-numeric:tabular-nums}
      .svc-fee{display:flex;flex-direction:column;gap:14px}
      .svc-fee .form-grid{margin:0}
      .svc-fee-picker{border:1px solid var(--admin-border);border-radius:8px;overflow:hidden}
      .svc-fee-picker__search{padding:8px;border-bottom:1px solid var(--admin-border)}
      .svc-fee-picker__search input{width:100%}
      .svc-fee-picker__list{max-height:180px;overflow:auto;padding:4px 0}
      .svc-fee-picker__item{display:flex;align-items:center;gap:8px;padding:6px 12px;cursor:pointer;font-size:12px}
      .svc-fee-picker__item:hover{background:var(--admin-page-bg)}
      .svc-fee .svc-fee-picker__item input[type="checkbox"]{flex:0 0 auto;width:14px;min-width:0;height:14px;margin:0;padding:0}
      .svc-fee-picker__item span{color:var(--admin-muted)}
      .svc-fee-picker__empty{padding:12px;color:var(--admin-muted);font-size:12px}
      .svc-fee-preview__head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
      .svc-fee-preview__head strong{font-size:13px}
      .svc-fee-summary{display:flex;gap:12px;font-size:12px;color:var(--admin-muted)}
      .svc-fee-summary b{font-weight:600}
      .svc-fee-summary .is-gain{color:var(--admin-success)}
      .svc-fee-summary .is-loss{color:var(--admin-danger)}
      .svc-fee-table{width:100%;border-collapse:collapse;font-size:12px}
      .svc-fee-table th,.svc-fee-table td{padding:8px 10px;border-bottom:1px solid var(--admin-border);text-align:left;vertical-align:top}
      .svc-fee-table th{background:var(--admin-page-bg);font-weight:500;color:var(--admin-muted);white-space:nowrap}
      .svc-fee-table tr.is-loss td{background:rgba(245,63,63,.04)}
      .svc-fee-table__wrap{max-height:240px;overflow:auto;border:1px solid var(--admin-border);border-radius:8px}
      .svc-fee-empty{padding:12px;border:1px dashed var(--admin-border);border-radius:8px;color:var(--admin-muted);font-size:12px}
      .svc-fee-tip{margin:0;font-size:12px;color:var(--admin-muted)}
      .svc-fee-loss{padding:10px 12px;border:1px solid rgba(245,63,63,.35);background:rgba(245,63,63,.06);border-radius:8px;font-size:12px;line-height:20px}
      .svc-fee-loss strong{display:block;color:var(--admin-danger);margin-bottom:4px}
      .svc-fee-loss ul{margin:0;padding-left:18px}
      .svc-fee-inline{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:10px 12px;border-radius:8px;background:var(--admin-page-bg);font-size:12px}
      .svc-fee-inline>div{display:flex;flex-direction:column;gap:2px;min-width:0}
      .svc-fee-inline>div>span:first-child{color:var(--admin-muted)}
      .svc-fee-inline strong{font-weight:600;font-variant-numeric:tabular-nums}
      .svc-fee-inline.is-empty{display:block;color:var(--admin-muted)}
    `;
    document.head.appendChild(style);
  }

  let current = null;

  function previewTable(accounts, rateText) {
    if (!accounts.length) return '<div class="svc-fee-empty">请先选择广告账户，系统会带出每个账户的开户代理和代理服务费。</div>';
    const rate = parseRate(rateText);
    const accountRate = rate.ok ? rate.value : null;
    const results = accounts.map(account => ({ account, result: evaluate(accountRate, account.agent) }));
    const count = verdict => results.filter(item => item.result.verdict === verdict).length;
    const summary = accountRate == null
      ? `<span>${rate.empty ? '填写账户服务费后展示服务费差额' : '账户服务费格式不正确：0~100，最多两位小数'}</span>`
      : `<span>赚取 <b class="is-gain">${count('赚取')}</b> 个</span><span>持平 <b>${count('持平')}</b> 个</span><span>让利 <b class="is-loss">${count('让利')}</b> 个</span>`;
    const body = results.map(({ account, result }) => {
      const per1000 = result.spread == null ? '-' : `<span class="svc-spread ${verdictClass(result.verdict)}">${esc(signedAmount(result.spread * 10))}</span>`;
      return `<tr class="${result.verdict === '让利' ? 'is-loss' : ''}"><td>${esc(account.accountId)}</td><td>${esc(account.accountName || '-')}</td><td>${esc(result.info.agent)}</td><td>${agentRateHtml(result.info)}</td><td>${agentStatusHtml(result.info)}</td><td>${spreadHtml(result)}</td><td>${verdictHtml(result)}</td><td>${per1000}</td></tr>`;
    }).join('');
    return `<div class="svc-fee-preview__head"><strong>服务费对比（${accounts.length} 个账户）</strong><div class="svc-fee-summary">${summary}</div></div><div class="svc-fee-table__wrap"><table class="svc-fee-table"><thead><tr><th>广告账户ID</th><th>广告账户名称</th><th>开户代理</th><th>代理服务费</th><th>代理服务费状态</th><th>服务费差额</th><th>服务费结论</th><th>每充值 1,000 我司服务费</th></tr></thead><tbody>${body}</tbody></table></div><p class="svc-fee-tip">服务费差额 = 账户服务费 − 代理服务费，只反映服务费，不含返点。代理服务费取代理管理当前费率。</p>`;
  }

  function rateField(value) {
    return `<div class="form-field"><label><span style="color:var(--admin-danger)">*</span> 账户服务费</label><div class="input-with-suffix"><input data-svc-rate inputmode="decimal" placeholder="0~100，保留两位小数" value="${esc(value || '')}"><span class="input-suffix">%</span></div></div>`;
  }

  function statusField(value) {
    const status = value || '启用';
    return `<div class="form-field"><label><span style="color:var(--admin-danger)">*</span> 状态</label><select data-svc-status><option value="启用"${status === '启用' ? ' selected' : ''}>启用</option><option value="停用"${status === '停用' ? ' selected' : ''}>停用</option></select></div>`;
  }

  function shell(title, inner, submitText) {
    return `<div class="modal-backdrop"><section class="modal modal-lg"><div class="modal__header"><h2 class="modal__title">${esc(title)}</h2><button class="modal__close" type="button" data-modal-close><i class="fas fa-times"></i></button></div><div class="modal__body"><div class="svc-fee" data-service-fee-modal>${inner}<div data-svc-preview></div><div class="svc-fee-loss" data-fee-loss-panel hidden></div></div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>${esc(submitText)}</button></div></section></div>`;
  }

  function createModalHtml(pool) {
    const items = pool.map(account => `<label class="svc-fee-picker__item" data-svc-pick-item data-search="${esc(`${account.accountId} ${account.accountName} ${account.agent}`.toLowerCase())}"><input type="checkbox" value="${esc(account.accountId)}" data-svc-pick>${esc(account.accountId)} / ${esc(account.accountName || '-')}${account.media ? ` <span>${esc(account.media)}</span>` : ''} <span>开户代理：${esc(account.agent || '-')}</span></label>`).join('');
    const picker = `<div class="form-field full"><label><span style="color:var(--admin-danger)">*</span> 广告账户ID</label><div class="svc-fee-picker"><div class="svc-fee-picker__search"><input data-svc-search placeholder="输入广告账户ID或名称筛选，可多选"></div><div class="svc-fee-picker__list">${items || '<div class="svc-fee-picker__empty">没有可新增的广告账户（已配置的账户不可重复添加）</div>'}</div></div></div>`;
    return shell('新增配置', `<div class="form-grid">${picker}${rateField('')}${statusField('启用')}</div>`, '保存');
  }

  function editModalHtml(row) {
    const info = agentInfo(row.agent);
    const context = `<dl class="readonly-context">${row.media ? `<div><dt>媒体</dt><dd>${esc(row.media)}</dd></div>` : ''}<div><dt>广告账户ID</dt><dd>${esc(row.accountId)}</dd></div><div><dt>广告账户名称</dt><dd>${esc(row.accountName || '-')}</dd></div><div><dt>开户代理</dt><dd>${esc(info.agent)}</dd></div><div><dt>代理服务费</dt><dd>${agentRateHtml(info)}</dd></div><div><dt>代理服务费状态</dt><dd>${agentStatusHtml(info)}</dd></div></dl>`;
    const rate = parseRate(row.accountFee);
    return shell('编辑配置', `${context}<div class="form-grid">${rateField(rate.ok ? rate.value.toFixed(2) : '')}${statusField(row.status)}</div>`, '保存');
  }

  function batchModalHtml(rows) {
    return shell('批量修改服务费', `<div class="notice">将对已选 ${rows.length} 个广告账户设置同一个账户服务费。各账户的开户代理不同，服务费差额按账户分别计算。</div><div class="form-grid">${rateField('')}</div>`, '保存');
  }

  function modalAccounts(root) {
    if (!current) return [];
    if (current.mode !== 'create') return current.accounts;
    const picked = new Set(Array.from(root.querySelectorAll('[data-svc-pick]:checked')).map(input => input.value));
    return current.pool.filter(account => picked.has(account.accountId));
  }

  function refreshModal(root) {
    if (!root || !current) return;
    const preview = root.querySelector('[data-svc-preview]');
    if (preview) preview.innerHTML = previewTable(modalAccounts(root), root.querySelector('[data-svc-rate]')?.value);
  }

  function openFeeModal(mode, ctx, payload) {
    injectStyle();
    current = { mode, ctx, ...payload };
    const html = mode === 'create' ? createModalHtml(payload.pool) : mode === 'edit' ? editModalHtml(payload.row) : batchModalHtml(payload.accounts);
    ctx.openModal(html);
    refreshModal(document.querySelector('[data-service-fee-modal]'));
  }

  function poolFor(ctx) {
    const pool = ctx.config?.accountPool || [];
    const used = new Set((ctx.tab?.rows || []).map(row => String(row.accountId)));
    return pool.filter(account => !used.has(String(account.accountId)));
  }

  function handleToolbar(actionLabel, selectedRows, ctx) {
    if (!isFeePage()) return false;
    if (actionLabel === '新增配置') {
      openFeeModal('create', ctx, { pool: poolFor(ctx) });
      return true;
    }
    if (actionLabel === '批量修改服务费') {
      if (!selectedRows.length) { ctx.showToast('请先勾选需要修改的广告账户', 'error'); return true; }
      openFeeModal('batch', ctx, { accounts: selectedRows.slice() });
      return true;
    }
    return false;
  }

  function handleRowAction(action, row, ctx) {
    if (!isFeePage() || action !== '编辑') return false;
    openFeeModal('edit', ctx, { row, accounts: [row] });
    return true;
  }

  function lossItems(accounts, accountRate) {
    return accounts
      .map(account => ({ account, result: evaluate(accountRate, account.agent) }))
      .filter(item => item.result.verdict === '让利');
  }

  function gate(root, button, items, verb) {
    if (!items.length || root.dataset.svcLossConfirmed === '1') return false;
    let panel = root.querySelector('[data-fee-loss-panel]');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'svc-fee-loss';
      panel.setAttribute('data-fee-loss-panel', '');
      root.appendChild(panel);
    }
    const list = items.slice(0, 8).map(item => `<li>${esc(item.label)}：账户服务费 ${esc(pct(item.accountRate))}，代理服务费 ${esc(pct(item.agentRate))}，差额 <span class="svc-spread is-loss">${esc(signedPct(item.spread))}</span></li>`).join('');
    const more = items.length > 8 ? `<li>另有 ${items.length - 8} 个账户</li>` : '';
    panel.innerHTML = `<strong>以下 ${items.length} 个账户的账户服务费低于代理服务费，服务费将让利给客户。确认${esc(verb)}？</strong><ul>${list}${more}</ul>`;
    panel.hidden = false;
    root.dataset.svcLossConfirmed = '1';
    if (button) {
      if (!button.dataset.svcOriginalText) button.dataset.svcOriginalText = button.textContent;
      button.dataset.svcGateText = `确认${verb}`;
      button.textContent = button.dataset.svcGateText;
    }
    panel.scrollIntoView({ block: 'nearest' });
    return true;
  }

  function resetGate(root) {
    if (!root || root.dataset.svcLossConfirmed !== '1') return;
    delete root.dataset.svcLossConfirmed;
    const panel = root.querySelector('[data-fee-loss-panel]');
    if (panel) panel.hidden = true;
    const button = root.closest('.modal')?.querySelector('[data-modal-submit]');
    if (button && button.dataset.svcGateText && button.textContent === button.dataset.svcGateText) {
      button.textContent = button.dataset.svcOriginalText || '确定';
    }
  }

  function handleSubmit(backdrop, ctx) {
    const root = backdrop?.querySelector('[data-service-fee-modal]');
    if (!root || !current) return false;
    const accounts = modalAccounts(root);
    if (current.mode === 'create' && !accounts.length) { ctx.showToast('请选择广告账户', 'error'); return true; }
    const rate = parseRate(root.querySelector('[data-svc-rate]')?.value);
    if (rate.empty) { ctx.showToast('请填写账户服务费', 'error'); return true; }
    if (!rate.ok) { ctx.showToast('账户服务费需为 0~100 的数字，最多两位小数', 'error'); return true; }
    const items = lossItems(accounts, rate.value).map(item => ({
      label: `${item.account.accountId} ${item.account.accountName || ''}`.trim(),
      accountRate: rate.value,
      agentRate: item.result.info.effective,
      spread: item.result.spread
    }));
    if (gate(root, backdrop.querySelector('[data-modal-submit]'), items, '保存')) return true;

    const feeText = pct(rate.value);
    const time = now();
    const status = root.querySelector('[data-svc-status]')?.value;
    const tab = current.ctx.tab || ctx.tab;
    if (current.mode === 'create') {
      const newRows = accounts.map(account => ({
        ...(account.media ? { media: account.media } : {}),
        accountId: account.accountId,
        accountName: account.accountName,
        accountFee: feeText,
        status: status || '启用',
        updatedAt: time,
        updatedBy: OPERATOR,
        agent: account.agent || '-',
        ops: ['编辑']
      }));
      tab.rows = newRows.concat(tab.rows || []);
    } else {
      accounts.forEach(row => {
        row.accountFee = feeText;
        if (current.mode === 'edit' && status) row.status = status;
        row.updatedAt = time;
        row.updatedBy = OPERATOR;
      });
      if (current.mode === 'batch') current.ctx.clearSelection?.();
    }
    const lossCount = items.length;
    const verb = current.mode === 'create' ? `已新增 ${accounts.length} 条配置` : current.mode === 'edit' ? '配置已保存' : `已修改 ${accounts.length} 个账户的服务费`;
    current = null;
    ctx.closeModal();
    ctx.render();
    ctx.showToast(`${verb}${lossCount ? `，其中 ${lossCount} 个账户服务费让利` : ''}（原型）`, lossCount ? 'info' : 'success');
    return true;
  }

  // 登记开户结果：按槽位展示开户代理、代理服务费与服务费差额
  function openingSlotState(slot) {
    const source = slot.querySelector('[data-opening-account-source]')?.value || 'synced';
    const precharge = Number(String(slot.dataset.openingPrecharge || '0').replace(/,/g, '')) || 0;
    if (source === 'manual') {
      return {
        selected: Boolean(slot.querySelector('[data-opening-account-id]')?.value.trim()),
        agent: '-',
        manual: true,
        label: slot.querySelector('[data-opening-account-id]')?.value.trim() || '',
        currency: slot.querySelector('[data-opening-account-currency]')?.value || 'USD',
        precharge
      };
    }
    const option = slot.querySelector('[data-opening-synced-account]')?.selectedOptions?.[0];
    return {
      selected: Boolean(option?.value),
      agent: option?.dataset.agent || '-',
      manual: false,
      label: option?.value ? `${option.value} ${option.dataset.accountName || ''}`.trim() : '',
      currency: option?.dataset.currency || 'USD',
      precharge
    };
  }

  function syncOpeningSlot(slot) {
    const box = slot?.querySelector('[data-opening-fee-spread]');
    if (!box) return;
    injectStyle();
    const s = openingSlotState(slot);
    if (!s.selected) {
      box.className = 'svc-fee-inline is-empty';
      box.innerHTML = '选择或录入广告账户后，按该账户的开户代理展示代理服务费和服务费差额。';
      return;
    }
    const rate = parseRate(slot.querySelector('[data-opening-service-rate]')?.value);
    const result = evaluate(rate.ok ? rate.value : null, s.agent);
    if (s.manual) result.info.note = '录入账户暂无开户代理，按 0% 计算';
    const firstFee = result.spread == null || !(s.precharge > 0)
      ? '<strong>-</strong>'
      : `<strong class="svc-spread ${verdictClass(result.verdict)}">${esc(signedAmount(s.precharge * result.spread / 100))} ${esc(s.currency)}</strong>`;
    box.className = 'svc-fee-inline';
    box.innerHTML = `<div><span>开户代理</span><strong>${esc(result.info.agent)}</strong></div><div><span>代理服务费</span>${agentRateHtml(result.info)}</div><div><span>代理服务费状态</span><span>${agentStatusHtml(result.info)}</span></div><div><span>服务费差额</span><span>${rate.ok ? spreadHtml(result) : '<span class="muted">填写账户服务费率后展示</span>'}</span></div><div><span>服务费结论</span><span>${rate.ok ? verdictHtml(result) : '<span class="muted">-</span>'}</span></div><div><span>本次首充我司服务费</span>${firstFee}</div>`;
  }

  function gateOpeningResult(modalRoot) {
    const items = Array.from(modalRoot.querySelectorAll('[data-opening-account-slot]'))
      .filter(slot => !slot.querySelector('[data-opening-slot-failed]')?.checked)
      .map(slot => {
        const s = openingSlotState(slot);
        const rate = parseRate(slot.querySelector('[data-opening-service-rate]')?.value);
        if (!rate.ok) return null;
        const result = evaluate(rate.value, s.agent);
        if (result.verdict !== '让利') return null;
        return { label: `账户 ${slot.dataset.slotIndex} ${s.label}`.trim(), accountRate: rate.value, agentRate: result.info.effective, spread: result.spread };
      })
      .filter(Boolean);
    return gate(modalRoot, modalRoot.closest('.modal')?.querySelector('[data-opening-result-confirm]'), items, '提交');
  }

  function onInput(event) {
    const target = event.target;
    const feeRoot = target.closest?.('[data-service-fee-modal]');
    if (feeRoot) {
      if (target.matches('[data-svc-search]')) {
        const keyword = target.value.trim().toLowerCase();
        feeRoot.querySelectorAll('[data-svc-pick-item]').forEach(item => { item.hidden = Boolean(keyword) && !item.dataset.search.includes(keyword); });
        return;
      }
      resetGate(feeRoot);
      refreshModal(feeRoot);
      return;
    }
    const slot = target.closest?.('[data-opening-account-slot]');
    if (slot) {
      resetGate(slot.closest('[data-opening-result-modal]'));
      syncOpeningSlot(slot);
    }
  }

  injectStyle();
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);

  window.BESTADS_SERVICE_FEE = {
    agentInfo,
    evaluate,
    agentFeeCell,
    agentStatusCell,
    spreadCell,
    verdictCell,
    handleToolbar,
    handleRowAction,
    handleSubmit,
    syncOpeningSlot,
    gateOpeningResult
  };
})();
