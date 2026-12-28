/*
 * 客户返点原型配置。
 * 只注册给 admin-module-page.js 渲染；规则子页、结算审核、入账状态由 module-page 钩子更新。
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
    const cls = /启用|已完结|账户覆盖|入账成功|已开通/.test(text) ? 'status-success'
      : /停用|已作废|入账失败|休眠|已关闭/.test(text) ? 'status-danger'
      : /待业务|待财务|入账中|无规则/.test(text) ? 'status-warning'
      : 'status-info';
    return `<span class="status-tag ${cls}">${esc(text)}</span>`;
  };
  const currentUser = '欧伟权';
  const medias = ['Facebook', 'TikTok', 'Google'];
  const accountTypesByMedia = {
    Facebook: ['三不限', '企业户', '海外户', '绑卡户'],
    TikTok: ['企业户'],
    Google: ['海外户']
  };
  const batches = ['2026-11', '2026-10'];
  const fxToWallet = { USD: 1, GBP: 0.745, EUR: 0.872, HKD: 7.812 };

  const customers = [
    { merchantId: '14656', customerName: 'test测试币种GBP', walletCurrency: 'GBP' },
    { merchantId: '14229', customerName: 'test金额变动', walletCurrency: 'USD' },
    { merchantId: '1128', customerName: 'adstest', walletCurrency: 'USD' },
    { merchantId: '13672', customerName: '品牌客户A', walletCurrency: 'USD' },
    { merchantId: '12351', customerName: '海外电商客户', walletCurrency: 'USD' },
    { merchantId: '14880', customerName: '已关闭返点客户', walletCurrency: 'USD' },
    { merchantId: '15102', customerName: '待开通客户', walletCurrency: 'USD' },
    { merchantId: '16008', customerName: '欧洲客户EUR', walletCurrency: 'EUR' }
  ];

  const enrollments = [
    { merchantId: '14656', status: '已开通', openedAt: '2026-07-01 10:18:02', openedBy: '欧伟权', closedAt: '-', closedBy: '-' },
    { merchantId: '14229', status: '已开通', openedAt: '2026-06-01 11:02:11', openedBy: '汤秀梅', closedAt: '-', closedBy: '-' },
    { merchantId: '1128', status: '已开通', openedAt: '2026-05-12 16:05:40', openedBy: '管理员', closedAt: '-', closedBy: '-' },
    { merchantId: '13672', status: '已开通', openedAt: '2026-08-20 09:30:18', openedBy: '欧伟权', closedAt: '-', closedBy: '-' },
    { merchantId: '12351', status: '已开通', openedAt: '2026-07-01 10:28:44', openedBy: '汤秀梅', closedAt: '-', closedBy: '-' },
    { merchantId: '14880', status: '已关闭', openedAt: '2026-04-08 14:12:09', openedBy: '欧伟权', closedAt: '2026-09-01 18:20:33', closedBy: '欧伟权' }
  ];

  const bindableAccounts = {
    '14656': [
      { accountId: 'act_123456789', accountName: 'FB测试户', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定' },
      { accountId: 'act_223344556', accountName: 'FB企业户-A', media: 'Facebook', accountType: '企业户', bindStatus: '当前绑定' },
      { accountId: 'act_667788990', accountName: 'TT企业户-A', media: 'TikTok', accountType: '企业户', bindStatus: '当前绑定' },
      { accountId: 'aw_556677889', accountName: 'GG海外户-A', media: 'Google', accountType: '海外户', bindStatus: '当前绑定' },
      { accountId: 'act_888000111', accountName: '已解绑户', media: 'Facebook', accountType: '三不限', bindStatus: '历史绑定' }
    ],
    '14229': [
      { accountId: 'act_238401982', accountName: '金额变动-FB', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定' },
      { accountId: 'aw_983229001', accountName: '金额变动-GG', media: 'Google', accountType: '海外户', bindStatus: '当前绑定' }
    ],
    '1128': [
      { accountId: 'act_102938475', accountName: 'adstest-FB', media: 'Facebook', accountType: '企业户', bindStatus: '当前绑定' },
      { accountId: 'act_564738291', accountName: 'adstest-TT', media: 'TikTok', accountType: '企业户', bindStatus: '当前绑定' }
    ],
    '13672': [
      { accountId: 'act_136720001', accountName: '品牌A-FB', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定' }
    ],
    '12351': [
      { accountId: 'act_123510001', accountName: '海外电商-FB', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定' }
    ],
    '14880': [
      { accountId: 'act_148800001', accountName: '已关闭-FB', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定' }
    ],
    '15102': [
      { accountId: 'act_151020001', accountName: '待开通-FB', media: 'Facebook', accountType: '企业户', bindStatus: '当前绑定' }
    ],
    '16008': [
      { accountId: 'aw_160080001', accountName: '欧洲-GG', media: 'Google', accountType: '海外户', bindStatus: '当前绑定' }
    ]
  };

  const typeRules = [
    { id: 'TR-14656-1', merchantId: '14656', media: 'Facebook', accountType: '三不限', rate: '2.00', startDate: '2026-07-01', endDate: '', status: '启用', updatedBy: '欧伟权', updatedAt: '2026-07-01 10:20:12' },
    { id: 'TR-14656-2', merchantId: '14656', media: 'Facebook', accountType: '企业户', rate: '1.50', startDate: '2026-07-01', endDate: '', status: '启用', updatedBy: '欧伟权', updatedAt: '2026-07-01 10:21:08' },
    { id: 'TR-14656-3', merchantId: '14656', media: 'TikTok', accountType: '企业户', rate: '2.50', startDate: '2026-08-01', endDate: '', status: '启用', updatedBy: '汤秀梅', updatedAt: '2026-08-01 09:12:44' },
    { id: 'TR-14229-1', merchantId: '14229', media: 'Facebook', accountType: '三不限', rate: '1.20', startDate: '2026-06-01', endDate: '', status: '启用', updatedBy: '汤秀梅', updatedAt: '2026-06-01 11:04:35' },
    { id: 'TR-14229-2', merchantId: '14229', media: 'Google', accountType: '海外户', rate: '0.80', startDate: '2026-06-01', endDate: '', status: '启用', updatedBy: '汤秀梅', updatedAt: '2026-06-01 11:05:02' },
    { id: 'TR-1128-1', merchantId: '1128', media: 'Facebook', accountType: '企业户', rate: '1.00', startDate: '2026-05-01', endDate: '', status: '启用', updatedBy: '管理员', updatedAt: '2026-05-12 16:08:20' },
    { id: 'TR-12351-1', merchantId: '12351', media: 'Facebook', accountType: '三不限', rate: '2.00', startDate: '2026-07-01', endDate: '', status: '启用', updatedBy: '汤秀梅', updatedAt: '2026-07-01 10:30:00' },
    { id: 'TR-14880-1', merchantId: '14880', media: 'Facebook', accountType: '三不限', rate: '1.00', startDate: '2026-04-08', endDate: '2026-08-31', status: '停用', updatedBy: '欧伟权', updatedAt: '2026-09-01 18:20:33' }
  ];

  const accountOverrides = [
    { id: 'AO-14656-1', merchantId: '14656', accountId: 'act_123456789', accountName: 'FB测试户', media: 'Facebook', accountType: '三不限', bindStatus: '当前绑定', rate: '3.00', startDate: '2026-08-01', endDate: '', status: '启用', calcStatus: '生效中', updatedBy: '欧伟权', updatedAt: '2026-08-01 14:22:10' },
    { id: 'AO-14656-2', merchantId: '14656', accountId: 'act_888000111', accountName: '已解绑户', media: 'Facebook', accountType: '三不限', bindStatus: '历史绑定', rate: '4.00', startDate: '2026-05-01', endDate: '2026-07-31', status: '停用', calcStatus: '休眠中', updatedBy: '欧伟权', updatedAt: '2026-08-02 09:18:33' },
    { id: 'AO-1128-1', merchantId: '1128', accountId: 'act_564738291', accountName: 'adstest-TT', media: 'TikTok', accountType: '企业户', bindStatus: '当前绑定', rate: '1.80', startDate: '2026-08-01', endDate: '', status: '启用', calcStatus: '生效中', updatedBy: '管理员', updatedAt: '2026-08-03 11:50:34' }
  ];

  function moneyNumber(value) {
    return Number(String(value == null ? '0' : value).replace(/,/g, '')) || 0;
  }

  function formatMoney(value) {
    return moneyNumber(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function walletOf(merchantId) {
    return customerOf(merchantId).walletCurrency || 'USD';
  }

  function fxRateOf(currency) {
    return fxToWallet[currency] || 1;
  }

  function convertWallet(usdAmount, currency) {
    return formatMoney(moneyNumber(usdAmount) * fxRateOf(currency));
  }

  function fillSettlementMoney(row) {
    const currency = walletOf(row.merchantId);
    row.walletCurrency = currency;
    row.calcAmount = row.calcAmount || row.rebateAmount || '0.00';
    row.calcCurrency = row.calcCurrency || 'USD';
    row.postAmount = row.postAmount || row.calcAmount;
    row.diffAmount = formatMoney(moneyNumber(row.postAmount) - moneyNumber(row.calcAmount));
    row.bizApprovedAt = row.bizApprovedAt || '-';
    row.financeApprovedAt = row.financeApprovedAt || '-';
    if (row.status === '已完结' || row.status === '入账失败') {
      row.fxRate = currency === 'USD' ? '1.000000' : fxRateOf(currency).toFixed(6);
      row.walletAmount = convertWallet(row.postAmount, currency);
    } else {
      row.fxRate = '-';
      row.walletAmount = '-';
    }
    return row;
  }

  const settlements = [
    fillSettlementMoney({
      orderId: 'CR20261112351001', merchantId: '12351', customerName: '海外电商客户', period: '2026-11',
      accountCount: '1', spendTotal: '9,600.00', calcAmount: '192.00', postAmount: '192.00', status: '待业务', trigger: '系统自动',
      remark: '12 月 15 日自动出数', bizApprover: '-', bizApprovedAt: '-', financeApprover: '-', financeApprovedAt: '-', createdAt: '2026-12-15 02:00:08',
      ops: ['详情', '业务审核']
    }),
    fillSettlementMoney({
      orderId: 'CR20261114656001', merchantId: '14656', customerName: 'test测试币种GBP', period: '2026-11',
      accountCount: '3', spendTotal: '48,620.00', calcAmount: '1,142.40', postAmount: '1,142.40', status: '待财务', trigger: '系统自动',
      remark: '业务已通过，待财务确认入账金额并换汇', bizApprover: '汤秀梅', bizApprovedAt: '2026-12-16 10:12:08', financeApprover: '-', financeApprovedAt: '-', createdAt: '2026-12-15 02:00:11',
      ops: ['详情', '财务审核']
    }),
    fillSettlementMoney({
      orderId: 'CR20261114229001', merchantId: '14229', customerName: 'test金额变动', period: '2026-11',
      accountCount: '2', spendTotal: '31,250.00', calcAmount: '340.00', postAmount: '340.00', status: '待财务', trigger: '系统自动',
      remark: '业务已核对消耗归属', bizApprover: '汤秀梅', bizApprovedAt: '2026-12-16 10:18:22', financeApprover: '-', financeApprovedAt: '-', createdAt: '2026-12-15 02:00:18',
      ops: ['详情', '财务审核']
    }),
    fillSettlementMoney({
      orderId: 'CR20261111280001', merchantId: '1128', customerName: 'adstest', period: '2026-11',
      accountCount: '2', spendTotal: '12,180.00', calcAmount: '145.80', postAmount: '140.00', status: '入账失败', trigger: '系统自动',
      remark: '财务将入账金额改为 140.00；Fund 超时，可按结算单重试', bizApprover: '汤秀梅', bizApprovedAt: '2026-12-16 11:02:15', financeApprover: '王荣荣', financeApprovedAt: '2026-12-16 15:40:08', createdAt: '2026-12-15 02:00:31',
      ops: ['详情', '重试入账']
    }),
    fillSettlementMoney({
      orderId: 'CR20261014656001', merchantId: '14656', customerName: 'test测试币种GBP', period: '2026-10',
      accountCount: '2', spendTotal: '36,800.00', calcAmount: '736.00', postAmount: '700.00', status: '已完结', trigger: '系统自动',
      remark: '财务按对账结果将入账金额改为 700.00 USD，已按入账时汇率换汇入账', bizApprover: '汤秀梅', bizApprovedAt: '2026-11-16 09:40:11', financeApprover: '王荣荣', financeApprovedAt: '2026-11-16 16:22:40', createdAt: '2026-11-15 02:00:09',
      ops: ['详情']
    }),
    fillSettlementMoney({
      orderId: 'CR20261014229001', merchantId: '14229', customerName: 'test金额变动', period: '2026-10',
      accountCount: '2', spendTotal: '22,100.00', calcAmount: '240.80', postAmount: '240.80', status: '已作废', trigger: '人工手动',
      remark: '业务驳回：10 月绑定切片需修正后重跑', bizApprover: '欧伟权', bizApprovedAt: '2026-11-16 14:05:33', financeApprover: '-', financeApprovedAt: '-', createdAt: '2026-11-16 10:18:09',
      ops: ['详情']
    }),
    fillSettlementMoney({
      orderId: 'CR20261011280001', merchantId: '1128', customerName: 'adstest', period: '2026-10',
      accountCount: '2', spendTotal: '10,373.33', calcAmount: '122.40', postAmount: '122.40', status: '已完结', trigger: '系统自动',
      remark: '已入账钱包', bizApprover: '汤秀梅', bizApprovedAt: '2026-11-16 09:51:20', financeApprover: '王荣荣', financeApprovedAt: '2026-11-16 16:30:05', createdAt: '2026-11-15 02:00:16',
      ops: ['详情']
    })
  ];

  const settlementDetails = {
    CR20261112351001: [
      { accountId: 'act_123510001', accountName: '海外电商-FB', media: 'Facebook', accountType: '三不限', source: '类型规则', rate: '2.00', startDate: '2026-11-01', endDate: '2026-11-30', spend: '9,600.00', rebate: '192.00' }
    ],
    CR20261114656001: [
      { accountId: 'act_123456789', accountName: 'FB测试户', media: 'Facebook', accountType: '三不限', source: '账户覆盖', rate: '3.00', startDate: '2026-11-01', endDate: '2026-11-30', spend: '12,400.00', rebate: '372.00' },
      { accountId: 'act_223344556', accountName: 'FB企业户-A', media: 'Facebook', accountType: '企业户', source: '类型规则', rate: '1.50', startDate: '2026-11-01', endDate: '2026-11-30', spend: '18,220.00', rebate: '273.30' },
      { accountId: 'act_667788990', accountName: 'TT企业户-A', media: 'TikTok', accountType: '企业户', source: '类型规则', rate: '2.50', startDate: '2026-11-01', endDate: '2026-11-30', spend: '18,000.00', rebate: '450.00' }
    ],
    CR20261114229001: [
      { accountId: 'act_238401982', accountName: '金额变动-FB', media: 'Facebook', accountType: '三不限', source: '类型规则', rate: '1.20', startDate: '2026-11-01', endDate: '2026-11-30', spend: '20,000.00', rebate: '240.00' },
      { accountId: 'aw_983229001', accountName: '金额变动-GG', media: 'Google', accountType: '海外户', source: '类型规则', rate: '0.80', startDate: '2026-11-01', endDate: '2026-11-30', spend: '12,500.00', rebate: '100.00' }
    ],
    CR20261111280001: [
      { accountId: 'act_102938475', accountName: 'adstest-FB', media: 'Facebook', accountType: '企业户', source: '类型规则', rate: '1.00', startDate: '2026-11-01', endDate: '2026-11-30', spend: '9,180.00', rebate: '91.80' },
      { accountId: 'act_564738291', accountName: 'adstest-TT', media: 'TikTok', accountType: '企业户', source: '账户覆盖', rate: '1.80', startDate: '2026-11-01', endDate: '2026-11-30', spend: '3,000.00', rebate: '54.00' }
    ],
    CR20261014656001: [
      { accountId: 'act_123456789', accountName: 'FB测试户', media: 'Facebook', accountType: '三不限', source: '类型规则', rate: '2.00', startDate: '2026-10-01', endDate: '2026-10-31', spend: '20,000.00', rebate: '400.00' },
      { accountId: 'act_223344556', accountName: 'FB企业户-A', media: 'Facebook', accountType: '企业户', source: '类型规则', rate: '1.50', startDate: '2026-10-01', endDate: '2026-10-31', spend: '16,800.00', rebate: '252.00' }
    ],
    CR20261014229001: [
      { accountId: 'act_238401982', accountName: '金额变动-FB', media: 'Facebook', accountType: '三不限', source: '类型规则', rate: '1.20', startDate: '2026-10-01', endDate: '2026-10-31', spend: '14,000.00', rebate: '168.00' },
      { accountId: 'aw_983229001', accountName: '金额变动-GG', media: 'Google', accountType: '海外户', source: '类型规则', rate: '0.80', startDate: '2026-10-01', endDate: '2026-10-31', spend: '8,100.00', rebate: '64.80' }
    ],
    CR20261011280001: [
      { accountId: 'act_102938475', accountName: 'adstest-FB', media: 'Facebook', accountType: '企业户', source: '类型规则', rate: '1.00', startDate: '2026-10-01', endDate: '2026-10-31', spend: '8,040.00', rebate: '80.40' },
      { accountId: 'act_564738291', accountName: 'adstest-TT', media: 'TikTok', accountType: '企业户', source: '账户覆盖', rate: '1.80', startDate: '2026-10-01', endDate: '2026-10-31', spend: '2,333.33', rebate: '42.00' }
    ]
  };

  function customerOf(merchantId) {
    return customers.find(item => item.merchantId === merchantId) || { merchantId, customerName: '-', walletCurrency: 'USD' };
  }

  function enrollmentOf(merchantId) {
    return enrollments.find(item => item.merchantId === merchantId) || null;
  }

  function isOpened(merchantId) {
    return enrollmentOf(merchantId)?.status === '已开通';
  }

  function hasUsableRule(merchantId) {
    const hasType = typeRules.some(item => item.merchantId === merchantId && item.status === '启用');
    const hasOverride = accountOverrides.some(item => item.merchantId === merchantId && item.status === '启用' && item.calcStatus === '生效中');
    return hasType || hasOverride;
  }

  function unopenedCustomers() {
    const openedIds = new Set(enrollments.map(item => item.merchantId));
    return customers.filter(item => !openedIds.has(item.merchantId));
  }

  function enabledTypeCount(merchantId) {
    return typeRules.filter(item => item.merchantId === merchantId && item.status === '启用').length;
  }

  function overrideCount(merchantId) {
    return accountOverrides.filter(item => item.merchantId === merchantId).length;
  }

  function latestChange(merchantId) {
    return typeRules.concat(accountOverrides)
      .filter(item => item.merchantId === merchantId)
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0] || null;
  }

  function latestUpdate(merchantId) {
    return latestChange(merchantId)?.updatedAt || '-';
  }

  function latestOperator(merchantId) {
    const latest = latestChange(merchantId);
    if (latest?.updatedBy) return latest.updatedBy;
    const enrollment = enrollmentOf(merchantId);
    if (!enrollment) return '-';
    return enrollment.status === '已关闭' ? (enrollment.closedBy || '-') : (enrollment.openedBy || '-');
  }

  function accountTypesOf(media) {
    return accountTypesByMedia[media] || [];
  }

  function mediaOptionsHtml(selected) {
    return medias.map(item => `<option value="${esc(item)}"${item === selected ? ' selected' : ''}>${esc(item)}</option>`).join('');
  }

  function accountTypeOptionsHtml(media, selected) {
    const options = accountTypesOf(media);
    const current = options.includes(selected) ? selected : options[0] || '';
    return options.map(item => `<option value="${esc(item)}"${item === current ? ' selected' : ''}>${esc(item)}</option>`).join('');
  }

  function overrideAccountOptionsHtml(merchantId, media, row) {
    const accounts = bindableAccounts[merchantId] || [];
    const configured = new Set(accountOverrides.filter(item => item.merchantId === merchantId && (!row || item.id !== row.id)).map(item => item.accountId));
    const options = (row ? accounts : accounts.filter(item => !configured.has(item.accountId))).filter(item => item.media === media);
    const selectedId = row?.accountId && options.some(item => item.accountId === row.accountId) ? row.accountId : (options[0]?.accountId || '');
    return options.length
      ? options.map(item => `<option value="${esc(item.accountId)}"${item.accountId === selectedId ? ' selected' : ''}>${esc(item.accountId)} / ${esc(item.accountName)}（${esc(item.accountType)} · ${esc(item.bindStatus)}）</option>`).join('')
      : '<option value="">当前媒体下没有可新增覆盖的账户</option>';
  }

  function syncTypeRuleAccountTypes(modal) {
    const media = modal?.querySelector('[name="media"]')?.value || 'Facebook';
    const typeSelect = modal?.querySelector('[name="accountType"]');
    if (!typeSelect) return;
    typeSelect.innerHTML = accountTypeOptionsHtml(media, typeSelect.value);
  }

  function syncOverrideAccounts(modal) {
    const media = modal?.querySelector('[name="media"]')?.value || 'Facebook';
    const accountSelect = modal?.querySelector('[name="accountId"]');
    const merchantId = modal?.dataset.rebateMerchant || '';
    const rowId = modal?.dataset.rebateId || '';
    const row = rowId ? accountOverrides.find(item => item.id === rowId) : null;
    if (!accountSelect) return;
    accountSelect.innerHTML = overrideAccountOptionsHtml(merchantId, media, row);
  }

  function merchantOps(status) {
    return status === '已开通' ? ['规则配置', '关闭'] : ['规则配置', '重新开通'];
  }

  function syncMerchantRows(rows) {
    rows.forEach(row => {
      const enrollment = enrollmentOf(row.merchantId);
      row.status = enrollment?.status || '已关闭';
      row.typeRuleCount = String(enabledTypeCount(row.merchantId));
      row.overrideCount = String(overrideCount(row.merchantId));
      row.updatedAt = latestUpdate(row.merchantId) !== '-' ? latestUpdate(row.merchantId) : (enrollment?.closedAt !== '-' ? enrollment.closedAt : enrollment?.openedAt || '-');
      row.operator = latestOperator(row.merchantId);
      row.ops = merchantOps(row.status);
    });
    return rows;
  }

  const merchantRows = [];

  function rebuildMerchantRows() {
    merchantRows.splice(0, merchantRows.length, ...syncMerchantRows(enrollments.map(item => {
      const customer = customerOf(item.merchantId);
      return {
        merchantId: item.merchantId,
        customerName: customer.customerName,
        walletCurrency: customer.walletCurrency,
        status: item.status,
        typeRuleCount: '0',
        overrideCount: '0',
        updatedAt: '-',
        operator: '-',
        ops: merchantOps(item.status)
      };
    })));
    return merchantRows;
  }

  rebuildMerchantRows();

  function periodLabel(startDate, endDate) {
    return `${startDate || '-'} ~ ${endDate || '长期'}`;
  }

  function settlementOps(row) {
    if (row.status === '待业务') return ['详情', '业务审核'];
    if (row.status === '待财务') return ['详情', '财务审核'];
    if (row.status === '入账失败') return ['详情', '重试入账'];
    return ['详情'];
  }

  function nowStamp() {
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  function overlap(aStart, aEnd, bStart, bEnd) {
    const startA = aStart || '0000-01-01';
    const endA = aEnd || '9999-12-31';
    const startB = bStart || '0000-01-01';
    const endB = bEnd || '9999-12-31';
    return startA <= endB && startB <= endA;
  }

  function tableHtml(columns, rows, actionAttr) {
    const opsWidth = 140;
    const minWidth = columns.reduce((sum, column) => sum + (column.width || 140), 0) + opsWidth;
    const colgroup = `<colgroup>${columns.map(column => `<col style="width:${column.width || 140}px">`).join('')}<col style="width:${opsWidth}px"></colgroup>`;
    const headers = columns.map(column => `<th class="${column.num ? 'num' : ''} ${column.align === 'left' ? 'left' : ''}">${esc(column.label)}</th>`).join('');
    const body = rows.length ? rows.map(row => {
      const cells = columns.map(column => {
        const raw = row[column.key];
        const rendered = column.format ? column.format(raw, row) : esc(asText(raw));
        return `<td class="${column.num ? 'num' : ''} ${column.align === 'left' ? 'left' : ''}">${rendered}</td>`;
      }).join('');
      const ops = (row.ops || []).map(op => `<button type="button" class="btn btn-link op-link ${/停用/.test(op) ? 'op-link--danger' : 'op-link--info'}" ${actionAttr}="${esc(op)}" data-rebate-id="${esc(row.id)}">${esc(op)}</button>`).join('');
      return `<tr>${cells}<td class="ops"><div class="command-group">${ops}</div></td></tr>`;
    }).join('') : `<tr><td class="empty-state" colspan="${columns.length + 1}">暂无数据</td></tr>`;
    return `<div class="table-scroll"><table class="admin-table admin-table--fixed" style="min-width:${minWidth}px">${colgroup}<thead><tr>${headers}<th class="ops">操作</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }

  function merchantDetailHtml(merchantId, navHtml) {
    const customer = customerOf(merchantId);
    const typeRows = typeRules.filter(item => item.merchantId === merchantId).map(item => ({
      ...item,
      period: periodLabel(item.startDate, item.endDate),
      ops: item.status === '启用' ? ['编辑', '停用'] : ['编辑', '启用']
    }));
    const overrideRows = accountOverrides.filter(item => item.merchantId === merchantId).map(item => ({
      ...item,
      period: periodLabel(item.startDate, item.endDate),
      ops: item.status === '启用' ? ['编辑', '停用'] : ['编辑', '启用']
    }));
    const typeColumns = [
      { key: 'media', label: '媒体', width: 120 },
      { key: 'accountType', label: '账户类型', align: 'left', width: 120 },
      { key: 'rate', label: '返点(%)', num: true, width: 100 },
      { key: 'period', label: '生效时间', width: 180 },
      { key: 'status', label: '状态', format: status, width: 100 },
      { key: 'updatedBy', label: '更新人', width: 120 },
      { key: 'updatedAt', label: '更新时间', width: 180 }
    ];
    const overrideColumns = [
      { key: 'media', label: '媒体', width: 100 },
      { key: 'accountType', label: '账户类型', align: 'left', width: 100 },
      { key: 'accountId', label: '广告账户ID', align: 'left', width: 150 },
      { key: 'accountName', label: '广告账户名称', align: 'left', width: 140 },
      { key: 'rate', label: '返点(%)', num: true, width: 90 },
      { key: 'period', label: '生效时间', width: 180 },
      { key: 'status', label: '配置状态', format: status, width: 100 },
      { key: 'updatedBy', label: '更新人', width: 100 },
      { key: 'updatedAt', label: '更新时间', width: 180 }
    ];
    return `<div class="admin-page module-page">${navHtml}
      <section class="admin-card"><div class="admin-card__header"><div class="command-bar command-bar--split"><div class="command-group command-group--primary"><button type="button" class="btn btn-default" data-rebate-back>${icon('arrow-left')}返回商户列表</button></div></div></div>
      <div class="admin-card__body"><p>商户ID ${merchant(customer.merchantId)}　客户名称 ${esc(customer.customerName)}　钱包币种 ${esc(customer.walletCurrency)}</p></div></section>
      <section class="admin-card list-card"><div class="admin-card__header"><div class="command-bar command-bar--split"><div class="command-group command-group--primary"><strong>类型规则</strong></div><div class="command-group command-group--secondary"><button type="button" class="btn btn-primary" data-rebate-add-type>${icon('plus')}新增类型规则</button></div></div></div>${tableHtml(typeColumns, typeRows, 'data-rebate-type-action')}</section>
      <section class="admin-card list-card"><div class="admin-card__header"><div class="command-bar command-bar--split"><div class="command-group command-group--primary"><strong>账户覆盖</strong></div><div class="command-group command-group--secondary"><button type="button" class="btn btn-default" data-rebate-add-override>${icon('plus')}新增账户覆盖</button></div></div></div>${tableHtml(overrideColumns, overrideRows, 'data-rebate-override-action')}</section>
    </div>`;
  }

  function typeRuleModalHtml(row, merchantId) {
    const isEdit = Boolean(row);
    const value = row || { merchantId, media: 'Facebook', accountType: accountTypesOf('Facebook')[0], rate: '', startDate: '', endDate: '', status: '启用' };
    return `<div class="modal-backdrop" data-rebate-type-modal data-rebate-id="${esc(row?.id || '')}" data-rebate-merchant="${esc(merchantId || '')}"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">${isEdit ? '编辑类型规则' : '新增类型规则'}</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">同商户同媒体同账户类型的启用段不可重叠。结束日期留空表示长期。</div><div class="form-grid">
      <div class="form-field"><label>媒体 <span style="color:var(--admin-danger)">*</span></label><select name="media" data-rebate-media>${mediaOptionsHtml(value.media || 'Facebook')}</select></div>
      <div class="form-field"><label>账户类型 <span style="color:var(--admin-danger)">*</span></label><select name="accountType">${accountTypeOptionsHtml(value.media || 'Facebook', value.accountType)}</select></div>
      <div class="form-field"><label>返点比例(%) <span style="color:var(--admin-danger)">*</span></label><input name="rate" inputmode="decimal" placeholder="例如 2.00" value="${esc(value.rate || '')}"></div>
      <div class="form-field"><label>生效开始日期 <span style="color:var(--admin-danger)">*</span></label><input name="startDate" type="date" value="${esc(value.startDate || '')}"></div>
      <div class="form-field"><label>生效结束日期</label><input name="endDate" type="date" value="${esc(value.endDate || '')}"></div>
      <div class="form-field"><label>状态 <span style="color:var(--admin-danger)">*</span></label><select name="status"><option value="启用"${value.status === '启用' ? ' selected' : ''}>启用</option><option value="停用"${value.status === '停用' ? ' selected' : ''}>停用</option></select></div>
    </div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>保存</button></div></section></div>`;
  }

  function overrideModalHtml(row, merchantId) {
    const isEdit = Boolean(row);
    const value = row || { media: 'Facebook', accountId: '', rate: '', startDate: '', endDate: '', status: '启用' };
    const media = value.media || 'Facebook';
    return `<div class="modal-backdrop" data-rebate-override-modal data-rebate-id="${esc(row?.id || '')}" data-rebate-merchant="${esc(merchantId || '')}"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">${isEdit ? '编辑账户覆盖' : '新增账户覆盖'}</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">账户覆盖优先于类型规则。已解绑账户可保留配置，但不参与结算。</div><div class="form-grid">
      <div class="form-field"><label>媒体 <span style="color:var(--admin-danger)">*</span></label><select name="media" data-rebate-media${isEdit ? ' disabled' : ''}>${mediaOptionsHtml(media)}</select></div>
      <div class="form-field full"><label>广告账户 <span style="color:var(--admin-danger)">*</span></label><select name="accountId"${isEdit ? ' disabled' : ''}>${overrideAccountOptionsHtml(merchantId, media, row)}</select></div>
      <div class="form-field"><label>返点比例(%) <span style="color:var(--admin-danger)">*</span></label><input name="rate" inputmode="decimal" placeholder="例如 3.00" value="${esc(value.rate || '')}"></div>
      <div class="form-field"><label>生效开始日期 <span style="color:var(--admin-danger)">*</span></label><input name="startDate" type="date" value="${esc(value.startDate || '')}"></div>
      <div class="form-field"><label>生效结束日期</label><input name="endDate" type="date" value="${esc(value.endDate || '')}"></div>
      <div class="form-field"><label>状态 <span style="color:var(--admin-danger)">*</span></label><select name="status"><option value="启用"${value.status === '启用' ? ' selected' : ''}>启用</option><option value="停用"${value.status === '停用' ? ' selected' : ''}>停用</option></select></div>
    </div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>保存</button></div></section></div>`;
  }

  function triggerModalHtml() {
    const merchantOptions = enrollments.filter(item => item.status === '已开通').map(item => {
      const customer = customerOf(item.merchantId);
      const hint = hasUsableRule(item.merchantId) ? '' : '（未配置规则，发起时不出单）';
      return `<label class="multi-select-option"><input type="checkbox" data-multiselect-option value="${esc(item.merchantId)}"><span>${esc(item.merchantId)} / ${esc(customer.customerName)}${hint}</span></label>`;
    }).join('');
    const batchOptions = batches.map(item => `<option value="${esc(item)}">${esc(item)}</option>`).join('');
    return `<div class="modal-backdrop" data-rebate-trigger-modal><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">手动发起结算</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">次月 15 日自动出待业务草案。仅已开通且已配置可用规则的客户出单。手动发起用于补跑或驳回后重跑。已存在待业务、待财务、入账失败或已完结的「商户 × 月份」不可再发；已作废可重跑。草案按生成时的消耗和规则快照冻结。</div><div class="form-grid">
      <div class="form-field full"><label>商户 <span style="color:var(--admin-danger)">*</span></label><div class="form-multiselect" data-multiselect data-placeholder="请选择商户"><input type="hidden" name="merchantIds" value=""><button type="button" class="multi-select-trigger" data-multiselect-toggle><span data-multiselect-label>请选择商户</span>${icon('chevron-down')}</button><div class="multi-select-menu" data-multiselect-menu>${merchantOptions}</div></div></div>
      <div class="form-field"><label>结算月份 <span style="color:var(--admin-danger)">*</span></label><select name="period"><option value="">请选择</option>${batchOptions}</select></div>
    </div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>发起结算</button></div></section></div>`;
  }

  function auditModalHtml(row, kind) {
    const title = kind === 'biz' ? '业务审核' : '财务审核';
    const walletCurrency = row.walletCurrency || walletOf(row.merchantId);
    const previewRate = walletCurrency === 'USD' ? '1.000000' : fxRateOf(walletCurrency).toFixed(6);
    const previewWallet = convertWallet(row.postAmount || row.calcAmount, walletCurrency);
    const financeFields = kind === 'finance' ? `
      <div class="form-field"><label>计算金额</label><input value="${esc(row.calcAmount)}" disabled></div>
      <div class="form-field"><label>计算币种</label><input value="USD" disabled></div>
      <div class="form-field"><label>入账金额 <span style="color:var(--admin-danger)">*</span></label><input name="postAmount" inputmode="decimal" value="${esc(row.postAmount || row.calcAmount)}" data-fx-rate="${esc(previewRate)}" oninput="(function(el){var rate=Number(el.dataset.fxRate||1);var amount=Number(String(el.value||'').replace(/,/g,''));var preview=el.closest('.modal').querySelector('[name=walletPreview]');if(!preview)return;preview.value=Number.isFinite(amount)?(amount*rate).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'-';})(this)"></div>
      <div class="form-field"><label>入账币种</label><input value="USD" disabled></div>
      <div class="form-field"><label>钱包币种</label><input value="${esc(walletCurrency)}" disabled></div>
      <div class="form-field"><label>预估汇率</label><input value="${esc(previewRate)}" disabled></div>
      <div class="form-field"><label>预估钱包入账金额</label><input name="walletPreview" value="${esc(previewWallet)}" disabled></div>
      <div class="form-field full"><div class="notice">财务可直接改入账金额，计算金额保持不变。通过后按入账时 Fund 汇率换到客户钱包币种；上方汇率和钱包金额为原型预估。改金额时备注必填。</div></div>` : '';
    const notice = kind === 'biz'
      ? `结算单 ${esc(row.orderId)}，计算金额 ${esc(row.calcAmount)} USD。业务审核不能改金额；驳回后须修正规则/绑定/消耗再重跑。`
      : `结算单 ${esc(row.orderId)}。财务审核通过后按入账金额入账。`;
    return `<div class="modal-backdrop" data-rebate-audit-modal data-rebate-audit="${esc(kind)}"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">${esc(title)}</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">${notice}</div><div class="form-grid">
      ${financeFields}
      <div class="form-field"><label>审核结果 <span style="color:var(--admin-danger)">*</span></label><select name="decision"><option value="通过">通过</option><option value="驳回">驳回</option></select></div>
      <div class="form-field full"><label>备注</label><textarea name="remark" placeholder="驳回时必填；财务改金额时必填"></textarea></div>
    </div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>提交</button></div></section></div>`;
  }

  function settlementDetailHtml(row) {
    const details = settlementDetails[row.orderId] || [];
    const body = details.length ? details.map(item => `<tr>
      <td class="left">${esc(item.accountId)}</td>
      <td class="left">${esc(item.accountName)}</td>
      <td>${esc(item.media)}</td>
      <td class="left">${esc(item.accountType)}</td>
      <td>${status(item.source)}</td>
      <td class="num">${esc(item.rate)}</td>
      <td>${esc(item.startDate)} ~ ${esc(item.endDate)}</td>
      <td class="num">${money(item.spend)}</td>
      <td class="num">${money(item.rebate)}</td>
    </tr>`).join('') : `<tr><td class="empty-state" colspan="9">暂无分段明细</td></tr>`;
    return `<div class="modal-backdrop"><section class="modal modal-lg" style="width:min(1180px,94vw)"><div class="modal__header"><h2 class="modal__title">结算单详情</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body">
      <dl class="detail-grid">
        <div><dt>结算单号</dt><dd>${esc(row.orderId)}</dd></div>
        <div><dt>商户ID</dt><dd>${esc(row.merchantId)}</dd></div>
        <div><dt>客户名称</dt><dd>${esc(row.customerName)}</dd></div>
        <div><dt>结算月份</dt><dd>${esc(row.period)}</dd></div>
        <div><dt>消耗总额</dt><dd>${esc(row.spendTotal)} USD</dd></div>
        <div><dt>计算币种</dt><dd>${esc(row.calcCurrency || 'USD')}</dd></div>
        <div><dt>计算金额</dt><dd>${esc(row.calcAmount)}</dd></div>
        <div><dt>入账金额</dt><dd>${esc(row.postAmount)}</dd></div>
        <div><dt>差额</dt><dd>${esc(row.diffAmount)}</dd></div>
        <div><dt>钱包币种</dt><dd>${esc(row.walletCurrency || '-')}</dd></div>
        <div><dt>汇率</dt><dd>${esc(row.fxRate || '-')}</dd></div>
        <div><dt>钱包入账金额</dt><dd>${esc(row.walletAmount || '-')}</dd></div>
        <div><dt>状态</dt><dd>${status(row.status)}</dd></div>
        <div><dt>触发方式</dt><dd>${esc(row.trigger)}</dd></div>
        <div><dt>业务审核人</dt><dd>${esc(row.bizApprover || '-')}</dd></div>
        <div><dt>业务审核时间</dt><dd>${esc(row.bizApprovedAt || '-')}</dd></div>
        <div><dt>财务审核人</dt><dd>${esc(row.financeApprover || '-')}</dd></div>
        <div><dt>财务审核时间</dt><dd>${esc(row.financeApprovedAt || '-')}</dd></div>
        <div><dt>备注</dt><dd>${esc(row.remark || '-')}</dd></div>
      </dl>
      <div class="table-scroll" style="margin-top:12px"><table class="admin-table admin-table--fixed"><thead><tr><th class="left">广告账户ID</th><th class="left">广告账户名称</th><th>媒体</th><th class="left">账户类型</th><th>比例来源</th><th class="num">命中比例(%)</th><th>时间段</th><th class="num">消耗小计</th><th class="num">返点小计</th></tr></thead><tbody>${body}</tbody></table></div>
    </div><div class="modal__footer"><button type="button" class="btn btn-default" data-rebate-download-csv data-rebate-order="${esc(row.orderId)}">下载明细 CSV</button><button type="button" class="btn btn-primary" data-modal-close>关闭</button></div></section></div>`;
  }

  function validRate(value) {
    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0 && amount <= 100;
  }

  function formatRate(value) {
    return Number(value).toFixed(2);
  }

  function saveTypeRule(merchantId, payload) {
    if (!payload.media || !payload.accountType || !payload.startDate) return { ok: false, message: '请完整填写媒体、账户类型和开始日期' };
    if (!accountTypesOf(payload.media).includes(payload.accountType)) return { ok: false, message: '账户类型与所选媒体不匹配' };
    if (!validRate(payload.rate)) return { ok: false, message: '返点比例须为 0 到 100 的数字，最多 2 位小数' };
    if (payload.endDate && payload.endDate < payload.startDate) return { ok: false, message: '结束日期不能早于开始日期' };
    const conflict = typeRules.some(item => item.merchantId === merchantId
      && item.media === payload.media
      && item.accountType === payload.accountType
      && item.status === '启用'
      && payload.status === '启用'
      && item.id !== payload.id
      && overlap(item.startDate, item.endDate, payload.startDate, payload.endDate));
    if (conflict) return { ok: false, message: '同商户同媒体同账户类型的启用段不可重叠' };
    const stamp = nowStamp();
    if (payload.id) {
      const target = typeRules.find(item => item.id === payload.id);
      if (!target) return { ok: false, message: '未找到类型规则' };
      Object.assign(target, payload, { rate: formatRate(payload.rate), updatedBy: currentUser, updatedAt: stamp });
    } else {
      typeRules.push({
        id: `TR-${merchantId}-${Date.now()}`,
        merchantId,
        media: payload.media,
        accountType: payload.accountType,
        rate: formatRate(payload.rate),
        startDate: payload.startDate,
        endDate: payload.endDate || '',
        status: payload.status,
        updatedBy: currentUser,
        updatedAt: stamp
      });
    }
    rebuildMerchantRows();
    return { ok: true };
  }

  function saveOverride(merchantId, payload) {
    if (!payload.accountId || !payload.startDate) return { ok: false, message: '请选择广告账户并填写开始日期' };
    if (!validRate(payload.rate)) return { ok: false, message: '返点比例须为 0 到 100 的数字，最多 2 位小数' };
    if (payload.endDate && payload.endDate < payload.startDate) return { ok: false, message: '结束日期不能早于开始日期' };
    if (!payload.media) return { ok: false, message: '请选择媒体' };
    const account = (bindableAccounts[merchantId] || []).find(item => item.accountId === payload.accountId);
    if (!account) return { ok: false, message: '未找到广告账户' };
    if (account.media !== payload.media) return { ok: false, message: '广告账户与所选媒体不匹配' };
    const conflict = accountOverrides.some(item => item.merchantId === merchantId
      && item.accountId === payload.accountId
      && item.status === '启用'
      && payload.status === '启用'
      && item.id !== payload.id
      && overlap(item.startDate, item.endDate, payload.startDate, payload.endDate));
    if (conflict) return { ok: false, message: '同一广告账户的启用覆盖段不可重叠' };
    const stamp = nowStamp();
    const calcStatus = account.bindStatus === '历史绑定' ? '休眠中' : (payload.status === '启用' ? '生效中' : '休眠中');
    if (payload.id) {
      const target = accountOverrides.find(item => item.id === payload.id);
      if (!target) return { ok: false, message: '未找到账户覆盖' };
      Object.assign(target, {
        rate: formatRate(payload.rate),
        startDate: payload.startDate,
        endDate: payload.endDate || '',
        status: payload.status,
        calcStatus,
        updatedBy: currentUser,
        updatedAt: stamp
      });
    } else {
      accountOverrides.push({
        id: `AO-${merchantId}-${Date.now()}`,
        merchantId,
        accountId: account.accountId,
        accountName: account.accountName,
        media: account.media,
        accountType: account.accountType,
        bindStatus: account.bindStatus,
        rate: formatRate(payload.rate),
        startDate: payload.startDate,
        endDate: payload.endDate || '',
        status: payload.status,
        calcStatus,
        updatedBy: currentUser,
        updatedAt: stamp
      });
    }
    rebuildMerchantRows();
    return { ok: true };
  }

  function toggleRule(kind, id, nextStatus) {
    const list = kind === 'type' ? typeRules : accountOverrides;
    const target = list.find(item => item.id === id);
    if (!target) return { ok: false, message: '未找到规则' };
    if (nextStatus === '启用' && kind === 'type') {
      const conflict = typeRules.some(item => item !== target && item.merchantId === target.merchantId && item.media === target.media && item.accountType === target.accountType && item.status === '启用' && overlap(item.startDate, item.endDate, target.startDate, target.endDate));
      if (conflict) return { ok: false, message: '同商户同媒体同账户类型的启用段不可重叠' };
    }
    if (nextStatus === '启用' && kind === 'override') {
      const conflict = accountOverrides.some(item => item !== target && item.merchantId === target.merchantId && item.accountId === target.accountId && item.status === '启用' && overlap(item.startDate, item.endDate, target.startDate, target.endDate));
      if (conflict) return { ok: false, message: '同一广告账户的启用覆盖段不可重叠' };
    }
    target.status = nextStatus;
    if (kind === 'override') target.calcStatus = target.bindStatus === '历史绑定' || nextStatus === '停用' ? '休眠中' : '生效中';
    target.updatedBy = currentUser;
    target.updatedAt = nowStamp();
    rebuildMerchantRows();
    return { ok: true };
  }

  function enableMerchant(merchantId) {
    if (!merchantId) return { ok: false, message: '请选择客户' };
    const customer = customers.find(item => item.merchantId === merchantId);
    if (!customer) return { ok: false, message: '未找到客户' };
    const existing = enrollmentOf(merchantId);
    if (existing?.status === '已开通') return { ok: false, message: '该客户已开通客户返点' };
    const stamp = nowStamp();
    if (existing) {
      existing.status = '已开通';
      existing.openedAt = stamp;
      existing.openedBy = currentUser;
      existing.closedAt = '-';
      existing.closedBy = '-';
    } else {
      enrollments.unshift({ merchantId, status: '已开通', openedAt: stamp, openedBy: currentUser, closedAt: '-', closedBy: '-' });
    }
    rebuildMerchantRows();
    return { ok: true, message: `已开通 ${customer.customerName} 的客户返点，请继续配置规则` };
  }

  function closeMerchant(merchantId) {
    const enrollment = enrollmentOf(merchantId);
    if (!enrollment || enrollment.status !== '已开通') return { ok: false, message: '仅已开通的客户可关闭客户返点' };
    enrollment.status = '已关闭';
    enrollment.closedAt = nowStamp();
    enrollment.closedBy = currentUser;
    rebuildMerchantRows();
    return { ok: true, message: '已关闭客户返点。后续不再出新的月结草案，已完结月份不回算' };
  }

  function enableModalHtml() {
    const options = unopenedCustomers();
    const optionHtml = options.length
      ? options.map(item => `<option value="${esc(item.merchantId)}">${esc(item.merchantId)} / ${esc(item.customerName)}</option>`).join('')
      : '<option value="">当前没有可新增开通的客户</option>';
    return `<div class="modal-backdrop" data-rebate-enable-modal><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">新增客户返点</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">只有开通后的客户会出现在返点规则列表。开通后请再配置类型规则或账户覆盖；未配置可用规则时，次月 15 日不出结算单。</div><div class="form-grid"><div class="form-field full"><label>客户 <span style="color:var(--admin-danger)">*</span></label><select name="merchantId">${optionHtml}</select></div></div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit${options.length ? '' : ' disabled'}>开通</button></div></section></div>`;
  }

  function blockedTrigger(merchantId, period) {
    return settlements.some(item => item.merchantId === merchantId && item.period === period && /待业务|待财务|入账失败|已完结/.test(item.status));
  }

  function triggerBlockReason(merchantId, period) {
    if (!isOpened(merchantId)) return '未开通或已关闭客户返点';
    if (!hasUsableRule(merchantId)) return '未配置可用返点规则';
    if (blockedTrigger(merchantId, period)) return '该月已有结算单';
    return '';
  }

  function triggerSettlement(merchantIds, period) {
    if (!merchantIds.length) return { ok: false, message: '请至少选择 1 个商户' };
    if (!period) return { ok: false, message: '请选择结算月份' };
    const blocked = merchantIds.map(id => ({ id, reason: triggerBlockReason(id, period) })).filter(item => item.reason);
    const allowed = merchantIds.filter(id => !triggerBlockReason(id, period));
    if (!allowed.length) return { ok: false, message: `以下商户不可发起：${blocked.map(item => `${item.id}（${item.reason}）`).join('、')}` };
    allowed.forEach(merchantId => {
      const customer = customerOf(merchantId);
      const existingCancelled = settlements.find(item => item.merchantId === merchantId && item.period === period && item.status === '已作废');
      const orderId = existingCancelled ? `${existingCancelled.orderId.replace(/\d{3}$/, '')}${String(Date.now()).slice(-3)}` : `CR${period.replace('-', '')}${merchantId}001`;
      const spend = merchantId === '12351' ? '6,000.00' : '9,800.00';
      const rebate = merchantId === '12351' ? '120.00' : '196.00';
      const row = {
        orderId,
        merchantId,
        customerName: customer.customerName,
        period,
        accountCount: String((bindableAccounts[merchantId] || []).filter(item => item.bindStatus === '当前绑定').length || 1),
        spendTotal: spend,
        calcAmount: rebate,
        postAmount: rebate,
        status: '待业务',
        trigger: '人工手动',
        remark: '-',
        bizApprover: '-',
        bizApprovedAt: '-',
        financeApprover: '-',
        financeApprovedAt: '-',
        createdAt: nowStamp(),
        ops: ['详情', '业务审核']
      };
      fillSettlementMoney(row);
      settlements.unshift(row);
      settlementDetails[orderId] = (bindableAccounts[merchantId] || []).filter(item => item.bindStatus === '当前绑定').slice(0, 2).map(item => ({
        accountId: item.accountId,
        accountName: item.accountName,
        media: item.media,
        accountType: item.accountType,
        source: '类型规则',
        rate: '2.00',
        startDate: `${period}-01`,
        endDate: period === '2026-11' ? '2026-11-30' : '2026-10-31',
        spend: '4,900.00',
        rebate: '98.00'
      }));
    });
    const message = blocked.length
      ? `已发起 ${allowed.length} 张草案；以下商户不可发起：${blocked.map(item => `${item.id}（${item.reason}）`).join('、')}`
      : `已发起 ${allowed.length} 张结算草案`;
    return { ok: true, message };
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
      if (kind === 'biz') {
        row.bizApprover = currentUser;
        row.bizApprovedAt = nowStamp();
      } else {
        row.financeApprover = currentUser;
        row.financeApprovedAt = nowStamp();
      }
      row.ops = settlementOps(row);
      fillSettlementMoney(row);
      return { ok: true, message: '已驳回并作废，修正源数据后可重跑' };
    }
    if (kind === 'biz') {
      row.status = '待财务';
      row.bizApprover = currentUser;
      row.bizApprovedAt = nowStamp();
      row.remark = remark || '业务已通过';
      row.ops = settlementOps(row);
      fillSettlementMoney(row);
      return { ok: true, message: '业务审核已通过，进入待财务' };
    }
    const nextPost = formatMoney(postAmount);
    if (!Number.isFinite(moneyNumber(postAmount)) || moneyNumber(postAmount) < 0) return { ok: false, message: '入账金额须为大于等于 0 的数字' };
    if (moneyNumber(nextPost) !== moneyNumber(row.calcAmount) && !String(remark || '').trim()) return { ok: false, message: '财务改入账金额时备注必填' };
    row.postAmount = nextPost;
    row.status = '已完结';
    row.financeApprover = currentUser;
    row.financeApprovedAt = nowStamp();
    row.remark = remark || '财务已通过，已按入账金额入账客户钱包';
    row.ops = settlementOps(row);
    fillSettlementMoney(row);
    return { ok: true, message: `财务审核已通过，已按 ${row.postAmount} USD 入账，钱包入账 ${row.walletAmount} ${row.walletCurrency}` };
  }

  function retryPosting(row) {
    if (!row || row.status !== '入账失败') return { ok: false, message: '仅入账失败的结算单可重试' };
    row.status = '已完结';
    row.remark = '重试入账成功';
    row.ops = settlementOps(row);
    fillSettlementMoney(row);
    return { ok: true, message: '已按结算单幂等重试入账成功' };
  }

  function batchBizApprove(rows) {
    const targets = rows.filter(item => item.status === '待业务');
    if (!targets.length) return { ok: false, message: '请勾选待业务的结算单' };
    targets.forEach(row => {
      row.status = '待财务';
      row.bizApprover = currentUser;
      row.bizApprovedAt = nowStamp();
      row.remark = '批量业务通过';
      row.ops = settlementOps(row);
    });
    return { ok: true, message: `已批量业务通过 ${targets.length} 张结算单` };
  }

  function downloadCsv(orderId) {
    const details = settlementDetails[orderId] || [];
    const header = ['广告账户ID', '广告账户名称', '媒体', '账户类型', '比例来源', '命中比例(%)', '开始日期', '结束日期', '消耗小计', '返点小计'];
    const lines = details.map(item => [item.accountId, item.accountName, item.media, item.accountType, item.source, item.rate, item.startDate, item.endDate, item.spend, item.rebate].join(','));
    const csv = `\ufeff${header.join(',')}\n${lines.join('\n')}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${orderId}-details.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.BESTADS_CUSTOMER_REBATE = {
    currentUser,
    merchantRows,
    settlements,
    typeRules,
    accountOverrides,
    customerOf,
    merchantDetailHtml,
    typeRuleModalHtml,
    overrideModalHtml,
    syncTypeRuleAccountTypes,
    syncOverrideAccounts,
    enableModalHtml,
    triggerModalHtml,
    auditModalHtml,
    settlementDetailHtml,
    saveTypeRule,
    saveOverride,
    toggleRule,
    enableMerchant,
    closeMerchant,
    triggerSettlement,
    applyAudit,
    retryPosting,
    batchBizApprove,
    downloadCsv,
    findType: id => typeRules.find(item => item.id === id),
    findOverride: id => accountOverrides.find(item => item.id === id)
  };

  window.BESTADS_ADMIN_MODULE_CONFIGS = Object.assign({}, window.BESTADS_ADMIN_MODULE_CONFIGS || {}, {
    'customer-rebate': {
      title: '客户返点',
      subtitle: '先开通客户返点，再按商户维护规则。次月 15 日自动出月结草案，财务审核后入账客户钱包。',
      customerRebate: true,
      tabs: [
        {
          id: 'rules',
          label: '返点规则',
          filters: [
            { key: 'merchantId', label: '商户ID', placeholder: '请输入商户ID' },
            { key: 'customerName', label: '客户名称', placeholder: '请输入客户名称' },
            { key: 'status', label: '状态', type: 'select', options: ['已开通', '已关闭'] }
          ],
          defaultFilters: { status: '已开通' },
          actions: [{ id: 'enable-customer-rebate', label: '新增', icon: 'plus', primary: true }],
          filterClass: 'filter-grid--four',
          tableClass: 'admin-table--fixed',
          tableMinWidth: 1480,
          opsWidth: 180,
          footerNote: '列表只展示已开通或已关闭客户返点的客户。点「新增」开通后，再点「规则配置」维护类型规则和账户覆盖。未配置可用规则时不出结算单。关闭后不再出新的月结草案。代理给我们的返点请到「代理返点」。',
          columns: [
            { key: 'merchantId', label: '商户ID', format: merchant, width: 120 },
            { key: 'customerName', label: '客户名称', align: 'left', width: 220 },
            { key: 'status', label: '状态', format: status, width: 100 },
            { key: 'typeRuleCount', label: '启用中的类型规则', num: true, width: 160 },
            { key: 'overrideCount', label: '账户覆盖数', num: true, width: 140 },
            { key: 'updatedAt', label: '最近更新时间', width: 180 },
            { key: 'operator', label: '操作人', align: 'left', width: 140 }
          ],
          rows: merchantRows
        },
        {
          id: 'settlement',
          label: '返点结算',
          selectable: true,
          filters: [
            { key: 'orderId', label: '结算单号', placeholder: '请输入结算单号' },
            { key: 'merchantId', label: '商户ID', placeholder: '请输入商户ID' },
            { key: 'customerName', label: '客户名称', placeholder: '请输入客户名称' },
            { key: 'period', label: '结算月份', type: 'select', options: batches },
            { key: 'status', label: '状态', type: 'select', options: ['待业务', '待财务', '入账失败', '已完结', '已作废'] }
          ],
          actions: [
            { id: 'trigger-settlement', label: '手动发起结算', icon: 'play', primary: true },
            { id: 'batch-biz-approve', label: '批量业务通过', icon: 'check', requiresSelection: true }
          ],
          filterClass: 'cols-5',
          tableClass: 'admin-table--fixed',
          tableMinWidth: 2860,
          opsWidth: 180,
          footerNote: '次月 15 日自动出数。仅已开通且已配置可用规则的客户出草案。财务可改入账金额，计算金额保留。通过后按入账时汇率换到客户钱包，交易类型为「客户返点」。已完结不回算。同一结算单禁止自审自批。',
          columns: [
            { key: 'orderId', label: '结算单号', width: 170 },
            { key: 'merchantId', label: '商户ID', format: merchant, width: 100 },
            { key: 'customerName', label: '客户名称', align: 'left', width: 150 },
            { key: 'period', label: '结算月份', width: 100 },
            { key: 'status', label: '状态', format: status, width: 100 },
            { key: 'calcCurrency', label: '计算币种', width: 90 },
            { key: 'calcAmount', label: '计算金额', num: true, format: money, width: 110 },
            { key: 'postAmount', label: '入账金额', num: true, format: money, width: 110 },
            { key: 'diffAmount', label: '差额', num: true, format: money, width: 90 },
            { key: 'walletCurrency', label: '钱包币种', width: 90 },
            { key: 'walletAmount', label: '钱包入账金额', num: true, width: 120 },
            { key: 'spendTotal', label: '消耗总额', num: true, format: money, width: 120 },
            { key: 'accountCount', label: '涉及账户数', num: true, width: 100 },
            { key: 'trigger', label: '触发方式', width: 110 },
            { key: 'bizApprover', label: '业务审核人', align: 'left', width: 110 },
            { key: 'bizApprovedAt', label: '业务审核时间', width: 180 },
            { key: 'financeApprover', label: '财务审核人', align: 'left', width: 110 },
            { key: 'financeApprovedAt', label: '财务审核时间', width: 180 },
            { key: 'remark', label: '备注', align: 'left', width: 220 }
          ],
          rows: settlements
        }
      ]
    }
  });
})();
