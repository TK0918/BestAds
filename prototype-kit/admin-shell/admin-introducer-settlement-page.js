/*
 * 介绍人吐点结算增量：财务审核可改入账金额，计算金额保留。
 * 覆盖介绍人和吐点页的「吐点结算」Tab，不改介绍人列表和关系配置。
 */
(function () {
  'use strict';

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const asText = value => value == null || value === '' ? '-' : String(value);
  const icon = name => `<i class="fas fa-${name}" aria-hidden="true"></i>`;
  const merchant = value => `<span class="merchant-id">${esc(asText(value))}</span>`;
  const money = value => {
    const text = asText(value);
    if (text === '-') return '<span class="muted">-</span>';
    const number = Number(String(text).replace(/,/g, ''));
    const cls = number > 0 ? 'amount-positive' : number < 0 ? 'amount-negative' : 'amount-zero';
    return `<span class="${cls}">${esc(text)}</span>`;
  };
  const status = value => {
    const text = asText(value);
    const cls = /已完结/.test(text) ? 'status-success'
      : /已作废|入账失败/.test(text) ? 'status-danger'
      : /待业务|待财务/.test(text) ? 'status-warning'
      : 'status-info';
    return `<span class="status-tag ${cls}">${esc(text)}</span>`;
  };

  const currentUser = '欧伟权';
  const batches = ['2026Q3', '2026Q2'];

  function moneyNumber(value) {
    return Number(String(value == null ? '0' : value).replace(/,/g, '')) || 0;
  }

  function formatMoney(value) {
    return moneyNumber(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fillMoney(row) {
    row.calcAmount = row.calcAmount || '0.00';
    row.postAmount = row.postAmount || row.calcAmount;
    row.diffAmount = formatMoney(moneyNumber(row.postAmount) - moneyNumber(row.calcAmount));
    return row;
  }

  function opsOf(row) {
    if (row.status === '待业务') return ['详情', '业务审核'];
    if (row.status === '待财务') return ['详情', '财务审核'];
    if (row.status === '入账失败') return ['详情', '重试入账'];
    return ['详情'];
  }

  const settlements = [
    fillMoney({
      orderId: 'SP2026Q3-14229', introducerId: '14229', introducerName: 'test金额变动', period: '2026Q3',
      customerCount: '6', spendTotal: '86,400.00', calcAmount: '1,728.00', postAmount: '1,728.00',
      status: '待业务', trigger: '自动', remark: '季度结束后第 45 天自动出数',
      bizApprover: '-', financeApprover: '-', createdAt: '2026-11-14 02:10:00'
    }),
    fillMoney({
      orderId: 'SP2026Q3-14282', introducerId: '14282', introducerName: '介绍人测试客户', period: '2026Q3',
      customerCount: '3', spendTotal: '24,100.00', calcAmount: '482.00', postAmount: '482.00',
      status: '待财务', trigger: '自动', remark: '业务已通过',
      bizApprover: '汤秀梅', financeApprover: '-', createdAt: '2026-11-14 02:10:08'
    }),
    fillMoney({
      orderId: 'SP2026Q3-12351', introducerId: '12351', introducerName: '海外电商客户', period: '2026Q3',
      customerCount: '12', spendTotal: '152,000.00', calcAmount: '3,040.00', postAmount: '3,040.00',
      status: '待财务', trigger: '自动', remark: '业务已通过',
      bizApprover: '欧伟权', financeApprover: '-', createdAt: '2026-11-14 02:10:16'
    }),
    fillMoney({
      orderId: 'SP2026Q2-14229', introducerId: '14229', introducerName: 'test金额变动', period: '2026Q2',
      customerCount: '5', spendTotal: '64,200.00', calcAmount: '1,284.00', postAmount: '1,200.00',
      status: '已完结', trigger: '自动', remark: '财务按对账结果将入账金额改为 1,200.00 USD',
      bizApprover: '汤秀梅', financeApprover: '王荣荣', createdAt: '2026-08-14 02:08:22'
    }),
    fillMoney({
      orderId: 'SP2026Q2-13672', introducerId: '13672', introducerName: '品牌客户A', period: '2026Q2',
      customerCount: '2', spendTotal: '9,600.00', calcAmount: '192.00', postAmount: '192.00',
      status: '已作废', trigger: '手动', remark: '业务驳回：关系期需修正后重跑',
      bizApprover: '欧伟权', financeApprover: '-', createdAt: '2026-08-15 11:20:41'
    })
  ].map(row => {
    row.ops = opsOf(row);
    return row;
  });

  const details = {
    'SP2026Q3-14229': [
      { customer: '14656 / test测试币种GBP', accountId: 'act_123456789', source: '特殊吐点', rate: '3.00', period: '2026-07-01 ~ 2026-09-30', spend: '32,000.00', amount: '960.00' },
      { customer: '1128 / adstest', accountId: 'act_102938475', source: '介绍人吐点', rate: '2.00', period: '2026-07-01 ~ 2026-09-30', spend: '38,400.00', amount: '768.00' }
    ],
    'SP2026Q3-14282': [
      { customer: '14651 / 测试用户_1785922215', accountId: 'act_146510001', source: '客户基础', rate: '2.50', period: '2026-07-01 ~ 2026-09-30', spend: '19,280.00', amount: '482.00' }
    ],
    'SP2026Q3-12351': [
      { customer: '13664 / 品牌客户B', accountId: 'act_136640001', source: '介绍人吐点', rate: '2.00', period: '2026-07-01 ~ 2026-09-30', spend: '152,000.00', amount: '3,040.00' }
    ],
    'SP2026Q2-14229': [
      { customer: '14656 / test测试币种GBP', accountId: 'act_123456789', source: '特殊吐点', rate: '3.00', period: '2026-04-01 ~ 2026-06-30', spend: '42,800.00', amount: '1,284.00' }
    ],
    'SP2026Q2-13672': [
      { customer: '13664 / 品牌客户B', accountId: 'act_136640002', source: '客户基础', rate: '2.00', period: '2026-04-01 ~ 2026-06-30', spend: '9,600.00', amount: '192.00' }
    ]
  };

  function findRow(orderId) {
    return settlements.find(item => item.orderId === orderId);
  }

  function detailHtml(row) {
    const lines = details[row.orderId] || [];
    const body = lines.length ? lines.map(item => `<tr>
      <td class="left">${esc(item.customer)}</td>
      <td class="left">${esc(item.accountId)}</td>
      <td>${status(item.source)}</td>
      <td class="num">${esc(item.rate)}</td>
      <td>${esc(item.period)}</td>
      <td class="num">${money(item.spend)}</td>
      <td class="num">${money(item.amount)}</td>
    </tr>`).join('') : `<tr><td class="empty-state" colspan="7">暂无分段明细</td></tr>`;
    return `<div class="modal-backdrop"><section class="modal modal-lg"><div class="modal__header"><h2 class="modal__title">吐点结算详情</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body">
      <dl class="detail-grid">
        <div><dt>结算单号</dt><dd>${esc(row.orderId)}</dd></div>
        <div><dt>介绍人商户ID</dt><dd>${esc(row.introducerId)}</dd></div>
        <div><dt>介绍人名称</dt><dd>${esc(row.introducerName)}</dd></div>
        <div><dt>结算季度</dt><dd>${esc(row.period)}</dd></div>
        <div><dt>消耗总额</dt><dd>${esc(row.spendTotal)} USD</dd></div>
        <div><dt>计算金额</dt><dd>${esc(row.calcAmount)} USD</dd></div>
        <div><dt>入账金额</dt><dd>${esc(row.postAmount)} USD</dd></div>
        <div><dt>差额</dt><dd>${esc(row.diffAmount)} USD</dd></div>
        <div><dt>状态</dt><dd>${status(row.status)}</dd></div>
        <div><dt>业务审核人</dt><dd>${esc(row.bizApprover)}</dd></div>
        <div><dt>财务审核人</dt><dd>${esc(row.financeApprover)}</dd></div>
        <div><dt>备注</dt><dd>${esc(row.remark)}</dd></div>
      </dl>
      <div class="table-scroll" style="margin-top:12px"><table class="admin-table admin-table--fixed"><thead><tr><th class="left">被介绍客户</th><th class="left">广告账户ID</th><th>比例来源</th><th class="num">吐点(%)</th><th>时间段</th><th class="num">消耗小计</th><th class="num">计算小计</th></tr></thead><tbody>${body}</tbody></table></div>
    </div><div class="modal__footer"><button type="button" class="btn btn-primary" data-modal-close>关闭</button></div></section></div>`;
  }

  function auditHtml(row, kind) {
    const title = kind === 'biz' ? '业务审核' : '财务审核';
    const financeFields = kind === 'finance' ? `
      <div class="form-field"><label>计算金额</label><input value="${esc(row.calcAmount)} USD" disabled></div>
      <div class="form-field"><label>入账金额 (USD) <span style="color:var(--admin-danger)">*</span></label><input name="postAmount" inputmode="decimal" value="${esc(row.postAmount || row.calcAmount)}"></div>
      <div class="form-field full"><div class="notice">财务可直接改入账金额，计算金额保持不变。改金额时备注必填。明细仍按计算快照展示。</div></div>` : '';
    return `<div class="modal-backdrop" data-introducer-audit-modal data-introducer-audit="${esc(kind)}" data-order-id="${esc(row.orderId)}"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">${esc(title)}</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">结算单 ${esc(row.orderId)}，计算金额 ${esc(row.calcAmount)} USD。</div><div class="form-grid">
      ${financeFields}
      <div class="form-field"><label>审核结果 <span style="color:var(--admin-danger)">*</span></label><select name="decision"><option value="通过">通过</option><option value="驳回">驳回</option></select></div>
      <div class="form-field full"><label>备注</label><textarea name="remark" placeholder="驳回时必填；财务改金额时必填"></textarea></div>
    </div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>提交</button></div></section></div>`;
  }

  function applyAudit(row, kind, decision, remark, postAmount) {
    if (!row) return { ok: false, message: '未找到结算单' };
    if (decision === '驳回' && !String(remark || '').trim()) return { ok: false, message: '驳回时备注必填' };
    if (kind === 'biz' && row.status !== '待业务') return { ok: false, message: '仅待业务的结算单可做业务审核' };
    if (kind === 'finance' && row.status !== '待财务') return { ok: false, message: '仅待财务的结算单可做财务审核' };
    if (kind === 'finance' && row.bizApprover === currentUser) return { ok: false, message: '同一账号不能自审自批' };
    if (decision === '驳回') {
      row.status = '已作废';
      row.remark = remark;
      if (kind === 'biz') row.bizApprover = currentUser;
      else row.financeApprover = currentUser;
      row.ops = opsOf(row);
      fillMoney(row);
      return { ok: true, message: '已驳回并作废，修正源数据后可重跑' };
    }
    if (kind === 'biz') {
      row.status = '待财务';
      row.bizApprover = currentUser;
      row.remark = remark || '业务已通过';
      row.ops = opsOf(row);
      fillMoney(row);
      return { ok: true, message: '业务审核已通过，进入待财务' };
    }
    if (!Number.isFinite(moneyNumber(postAmount)) || moneyNumber(postAmount) < 0) return { ok: false, message: '入账金额须为大于等于 0 的数字' };
    const nextPost = formatMoney(postAmount);
    if (moneyNumber(nextPost) !== moneyNumber(row.calcAmount) && !String(remark || '').trim()) return { ok: false, message: '财务改入账金额时备注必填' };
    row.postAmount = nextPost;
    row.status = '已完结';
    row.financeApprover = currentUser;
    row.remark = remark || '财务已通过，已按入账金额入账介绍人钱包';
    row.ops = opsOf(row);
    fillMoney(row);
    return { ok: true, message: `财务审核已通过，已按 ${row.postAmount} USD 入账` };
  }

  function retryPosting(row) {
    if (!row || row.status !== '入账失败') return { ok: false, message: '仅入账失败的结算单可重试' };
    row.status = '已完结';
    row.remark = '重试入账成功';
    row.ops = opsOf(row);
    return { ok: true, message: '已按结算单幂等重试入账成功' };
  }

  function batchBizApprove(rows) {
    const targets = rows.filter(item => item.status === '待业务');
    if (!targets.length) return { ok: false, message: '请勾选待业务的结算单' };
    targets.forEach(row => {
      row.status = '待财务';
      row.bizApprover = currentUser;
      row.remark = '批量业务通过';
      row.ops = opsOf(row);
    });
    return { ok: true, message: `已批量业务通过 ${targets.length} 张结算单` };
  }

  const config = window.BESTADS_ADMIN_MODULE_CONFIGS && window.BESTADS_ADMIN_MODULE_CONFIGS['introducer-spitpoint'];
  const tab = config && (config.tabs || []).find(item => item.id === 'settlement');
  if (tab) {
    tab.selectable = true;
    tab.filters = [
      { key: 'orderId', label: '结算单号', placeholder: '请输入结算单号' },
      { key: 'introducerId', label: '介绍人商户ID', placeholder: '请输入介绍人商户ID' },
      { key: 'period', label: '结算季度', type: 'select', options: batches },
      { key: 'status', label: '状态', type: 'select', options: ['待业务', '待财务', '入账失败', '已完结', '已作废'] }
    ];
    tab.actions = [
      { id: 'introducer-batch-biz-approve', label: '批量业务通过', icon: 'check', requiresSelection: true }
    ];
    tab.columns = [
      { key: 'orderId', label: '结算单号', width: 160 },
      { key: 'introducerId', label: '介绍人商户ID', format: merchant, width: 130 },
      { key: 'introducerName', label: '介绍人名称', align: 'left', width: 160 },
      { key: 'period', label: '结算季度', width: 110 },
      { key: 'customerCount', label: '客户数', num: true, width: 90 },
      { key: 'spendTotal', label: '消耗总额', num: true, format: money, width: 130 },
      { key: 'calcAmount', label: '计算金额', num: true, format: money, width: 120 },
      { key: 'postAmount', label: '入账金额', num: true, format: money, width: 120 },
      { key: 'diffAmount', label: '差额', num: true, format: money, width: 100 },
      { key: 'status', label: '状态', format: status, width: 110 },
      { key: 'remark', label: '备注', align: 'left', width: 240 }
    ];
    tab.rows = settlements;
    tab.tableMinWidth = 1680;
    tab.opsWidth = 180;
    tab.footerNote = '财务审核可改入账金额，计算金额保留。已完结不回算。同一结算单禁止自审自批。入账交易类型仍为介绍人吐点结算。';
  }

  window.BESTADS_INTRODUCER_SETTLEMENT = {
    currentUser,
    handleRowAction(action, row, api) {
      if (!row || !row.orderId || String(row.orderId).indexOf('SP') !== 0) return false;
      if (action === '详情') {
        api.openModal(detailHtml(row));
        return true;
      }
      if (action === '业务审核') {
        api.state.processingRow = row;
        api.openModal(auditHtml(row, 'biz'));
        return true;
      }
      if (action === '财务审核') {
        if (row.bizApprover === currentUser) {
          api.showToast('同一账号不能自审自批', 'error');
          return true;
        }
        api.state.processingRow = row;
        api.openModal(auditHtml(row, 'finance'));
        return true;
      }
      if (action === '重试入账') {
        const result = retryPosting(row);
        api.render();
        api.showToast(result.message, result.ok ? 'success' : 'error');
        return true;
      }
      return false;
    },
    handleToolbar(action, api) {
      if (action !== 'introducer-batch-biz-approve') return false;
      const selectedRows = Array.from(api.selectedSet(api.tab)).map(index => api.rows(api.tab)[index]).filter(Boolean);
      const pending = selectedRows.filter(item => item.status === '待业务');
      if (!pending.length) {
        api.showToast('请勾选待业务的结算单', 'error');
        return true;
      }
      api.openModal(`<div class="modal-backdrop" data-confirm-action="introducer-batch-biz"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">批量业务通过</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><p>将对已选 <strong>${pending.length}</strong> 张待业务结算单执行业务通过，进入待财务。</p></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>确认</button></div></section></div>`);
      return true;
    },
    handleSubmit(backdrop, api) {
      if (backdrop?.dataset.confirmAction === 'introducer-batch-biz') {
        const selectedRows = Array.from(api.selectedSet(api.tab)).map(index => api.rows(api.tab)[index]).filter(Boolean);
        const result = batchBizApprove(selectedRows);
        api.selectedSet(api.tab).clear();
        api.closeModal();
        api.render();
        api.showToast(result.message, result.ok ? 'success' : 'error');
        return true;
      }
      if (backdrop?.matches('[data-introducer-audit-modal]')) {
        const row = api.state.processingRow || findRow(backdrop.dataset.orderId);
        const result = applyAudit(
          row,
          backdrop.dataset.introducerAudit,
          backdrop.querySelector('[name="decision"]')?.value,
          backdrop.querySelector('[name="remark"]')?.value,
          backdrop.querySelector('[name="postAmount"]')?.value
        );
        if (!result.ok) {
          api.showToast(result.message, 'error');
          return true;
        }
        api.state.processingRow = null;
        api.closeModal();
        api.render();
        api.showToast(result.message, 'success');
        return true;
      }
      return false;
    }
  };
})();
