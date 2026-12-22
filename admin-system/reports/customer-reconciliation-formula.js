/*
 * 客户对账日报 · 指标归类原型。
 * 挂在现有日报页上，不替换日报和期初数据设定。
 * 公式、发布、按起止日期重跑、进度都只在浏览器里演示。
 */
(function () {
  'use strict';

  const root = document.getElementById('page-root');
  if (!root || document.body.dataset.adminPage !== 'customer-reconciliation-daily-report') return;

  const LAST_STAT = '2026-12-20';
  const OPERATOR = '当前用户';

  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const SOURCES = {
    txn: {
      label: '交易类型',
      items: [
        ['online', '在线充值'],
        ['offline', '线下转账'],
        ['offline-return', '转账审核退回'],
        ['transfer-in', '调拨转入'],
        ['transfer-hold', '调拨占用'],
        ['transfer-release', '调拨释放'],
        ['ad-recharge', '广告账户充值成功'],
        ['ad-reduce', '广告账户减款'],
        ['ad-clear', '广告账户清零'],
        ['our-fee', '充值单我司服务费'],
        ['agency-fee', '充值单代理服务费'],
        ['pool-in', '账户充值入池'],
        ['pool-manual', '人工补入'],
        ['pool-release', '释放到钱包'],
        ['tax-offset', '税费冲抵'],
        ['customer-rebate', '客户返点入账']
      ]
    },
    fee: {
      label: '扣费类型',
      items: [
        ['refund', '退款'],
        ['repay', '客户还款'],
        ['first-recharge', '代理首次充值'],
        ['opening', '开户费'],
        ['bm', 'BM费用'],
        ['page', 'Meta Page费用'],
        ['unban', '解封费用'],
        ['material', '素材费用'],
        ['rent', '月租'],
        ['other', '其他'],
        ['prepay', '预收补入']
      ]
    },
    reason: {
      label: '变动原因',
      items: [
        ['ad-transfer-out', 'ad-调拨转出'],
        ['ad-transfer-in', 'ad-调拨转入'],
        ['ad-quarter', 'ad-季度返点'],
        ['ad-repay', 'ad-客户还款'],
        ['ad-manual-refund', 'ad-手动退费'],
        ['ad-refund', 'ad-退款'],
        ['ad-refund-fee', 'ad-退款手续费'],
        ['ad-opening-balance', 'ad-余额初始化调整'],
        ['ad-precharge', 'ad-预充'],
        ['ad-tax-release', 'ad-预收税费释放'],
        ['fund-transfer-out', 'fund-调拨转出'],
        ['fund-transfer-in', 'fund-调拨转入'],
        ['ad-supplement', 'ad-补账户充值'],
        ['ad-recharge-refund', 'ad-充值失败手动退款'],
        ['ad-first', 'ad-代理首次充值'],
        ['ad-bm', 'ad-BM费用'],
        ['ad-page', 'ad-Meta Page费用'],
        ['ad-test', 'ad-测试'],
        ['ad-unban', 'ad-解封费用'],
        ['ad-opening', 'ad-开户费'],
        ['ad-other', 'ad-其他'],
        ['ad-material', 'ad-素材费用'],
        ['ad-rent', 'ad-月租'],
        ['ad-service', 'ad-服务费'],
        ['ad-fx', 'ad-汇率差'],
        ['ad-topup', 'ad-补充值']
      ]
    }
  };

  // 名称取广告交易明细「变动原因」；变动类型 / 变动原因 / 钱包增减取 Fund 交易详情广告流水。
  const ADS_NAMES = [
    '佣金', '线下转账回退', '解封费用', '调拨转出', '调拨转入', '测试', 'T2581复测交易类型', '服务费', '客户还款', '退款手续费', '退款', '充值失败手动退款', '季度返点', '其他', '补账户充值', 'BM费用', '开户费', '代理首次充值', '余额初始化调整', '月租', '地区税费预收补入', '预收税费释放', '手动退费', '素材费用', 'Meta Page费用', '预充回收', '预充', '在线充值', '系统调整-增加', '系统调整-减少', '广告账户减款', '广告账户充值失败', '广告账户充值', '广告账户清零', '线下转账'
  ];
  const FUND_VIEW = {
    '佣金': { types: '佣金发放', reasons: 'ad-佣金、ad-CommissionGrant', wallet: '增加' },
    '线下转账回退': { types: '转账审核退回、直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-线下转账回退', wallet: '增加和减少' },
    '解封费用': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-解封费用', wallet: '增加和减少' },
    '调拨转出': { types: '调拨转出、直接扣款', reasons: '—、ad-调拨转出', wallet: '减少' },
    '调拨转入': { types: '调拨转入、直接扣款、手动调整-增加', reasons: '—、ad-调拨转入', wallet: '增加和减少' },
    '测试': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-测试', wallet: '增加和减少' },
    'T2581复测交易类型': { types: '—', reasons: '—', wallet: '—' },
    '服务费': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-服务费', wallet: '增加和减少' },
    '客户还款': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-客户还款', wallet: '增加和减少' },
    '退款手续费': { types: '恢复充值、直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-退款手续费', wallet: '增加和减少' },
    '退款': { types: '退款、恢复充值、直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-退款', wallet: '增加和减少' },
    '充值失败手动退款': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-充值失败手动退款', wallet: '增加和减少' },
    '季度返点': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-季度返点', wallet: '增加和减少' },
    '其他': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-其他', wallet: '增加和减少' },
    '补账户充值': { types: '—', reasons: '—', wallet: '—' },
    'BM费用': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-BM费用', wallet: '增加和减少' },
    '开户费': { types: '恢复充值、直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-开户费', wallet: '增加和减少' },
    '代理首次充值': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-代理首次充值', wallet: '增加和减少' },
    '余额初始化调整': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-余额初始化调整', wallet: '增加和减少' },
    '月租': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-月租', wallet: '增加和减少' },
    '地区税费预收补入': { types: '直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-地区税费预收补入', wallet: '增加和减少' },
    '预收税费释放': { types: '预收回退钱包、直接扣款、手动调整-增加、手动调整-减少', reasons: 'ad-预收税费释放、ad-LocFeePrepaidRel', wallet: '增加和减少' },
    '手动退费': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-手动退费', wallet: '增加和减少' },
    '素材费用': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-素材费用', wallet: '增加和减少' },
    'Meta Page费用': { types: '手动调整-增加、手动调整-减少', reasons: 'ad-Meta Page费用', wallet: '增加和减少' },
    '预充回收': { types: '预充回收', reasons: 'ad-预充、—', wallet: '增加和减少' },
    '预充': { types: '预充、预充回收、手动调整-增加、手动调整-减少', reasons: 'ad-预充、—', wallet: '增加和减少' },
    '在线充值': { types: '在线充值、手动调整-增加', reasons: 'ad-在线充值', wallet: '增加' },
    '系统调整-增加': { types: '手动调整-增加', reasons: 'ad-系统调整-增加', wallet: '增加' },
    '系统调整-减少': { types: '手动调整-减少', reasons: 'ad-系统调整-减少、—', wallet: '减少' },
    '广告账户减款': { types: '恢复充值、手动调整-减少', reasons: 'ad-广告账户减款', wallet: '增加和减少' },
    '广告账户充值失败': { types: '恢复充值、手动调整-增加、手动调整-减少', reasons: 'ad-广告账户充值失败', wallet: '增加和减少' },
    '广告账户充值': { types: '直接扣款、手动调整-增加', reasons: 'ad-广告账户充值', wallet: '增加和减少' },
    '广告账户清零': { types: '恢复充值、直接扣款', reasons: 'ad-广告账户清零', wallet: '增加和减少' },
    '线下转账': { types: '线下充值、手动调整-增加、手动调整-减少', reasons: 'ad-线下转账', wallet: '增加、减少和不变' }
  };
  const OLD_TO_ADS = {
    'txn:online': '在线充值',
    'txn:offline': '线下转账',
    'txn:offline-return': '线下转账回退',
    'txn:transfer-in': '调拨转入',
    'txn:ad-recharge': '广告账户充值',
    'txn:ad-reduce': '广告账户减款',
    'txn:ad-clear': '广告账户清零',
    'fee:refund': '退款',
    'fee:repay': '客户还款',
    'fee:first-recharge': '代理首次充值',
    'fee:opening': '开户费',
    'fee:bm': 'BM费用',
    'fee:page': 'Meta Page费用',
    'fee:unban': '解封费用',
    'fee:material': '素材费用',
    'fee:rent': '月租',
    'fee:other': '其他',
    'reason:ad-transfer-out': '调拨转出',
    'reason:ad-transfer-in': '调拨转入',
    'reason:ad-quarter': '季度返点',
    'reason:ad-repay': '客户还款',
    'reason:ad-manual-refund': '手动退费',
    'reason:ad-refund': '退款',
    'reason:ad-refund-fee': '退款手续费',
    'reason:ad-opening-balance': '余额初始化调整',
    'reason:ad-precharge': '预充',
    'reason:ad-tax-release': '预收税费释放',
    'reason:ad-supplement': '补账户充值',
    'reason:ad-recharge-refund': '充值失败手动退款',
    'reason:ad-first': '代理首次充值',
    'reason:ad-bm': 'BM费用',
    'reason:ad-page': 'Meta Page费用',
    'reason:ad-test': '测试',
    'reason:ad-unban': '解封费用',
    'reason:ad-opening': '开户费',
    'reason:ad-other': '其他',
    'reason:ad-material': '素材费用',
    'reason:ad-rent': '月租',
    'reason:ad-service': '服务费'
  };
  const FUND_ONLY = {
    'txn:transfer-hold': { name: '—', types: '调拨占用', reasons: '—', wallet: '减少' },
    'txn:transfer-release': { name: '—', types: '调拨释放', reasons: '—', wallet: '增加' },
    'reason:fund-transfer-in': { name: '—', types: '手动调整-增加', reasons: 'fund-调拨转入', wallet: '增加' }
  };
  const UNMATCHED_SOURCES = [
    ['txn', 'transfer-hold', '调拨占用'],
    ['txn', 'transfer-release', '调拨释放'],
    ['txn', 'our-fee', '充值单我司服务费'],
    ['txn', 'agency-fee', '充值单代理服务费'],
    ['txn', 'pool-in', '账户充值入池'],
    ['txn', 'pool-manual', '人工补入'],
    ['txn', 'pool-release', '释放到钱包'],
    ['txn', 'tax-offset', '税费冲抵'],
    ['txn', 'customer-rebate', '客户返点入账'],
    ['fee', 'prepay', '预收补入'],
    ['reason', 'fund-transfer-out', 'fund-调拨转出'],
    ['reason', 'fund-transfer-in', 'fund-调拨转入'],
    ['reason', 'ad-fx', 'ad-汇率差'],
    ['reason', 'ad-topup', 'ad-补充值']
  ];

  const INDICATORS = [
    { id: 'receipt', name: '收款总额', monthly: '本月收款', mode: 'flow', initial: '期初收款' },
    { id: 'recharge', name: '充值总额', monthly: '本月充值', mode: 'flow', initial: '期初充值' },
    { id: 'other', name: '其他费用总额', monthly: '本月其他费用', mode: 'flow', initial: '期初其他费用' },
    { id: 'our-fee', name: '我司总服务费', monthly: '我司本月服务费', mode: 'flow' },
    { id: 'agency-fee', name: '代理总服务费', monthly: '代理本月服务费', mode: 'flow' },
    { id: 'pool', name: '预收池入账', monthly: '本月预收池入账', daily: '预收池总入账', mode: 'flow' },
    { id: 'tax', name: '已扣税费', monthly: '本月已扣税费', daily: '已扣税费总额', mode: 'flow' },
    { id: 'spend', name: '消耗总额', monthly: '本月消耗', mode: 'locked', initial: '期初消耗' },
    { id: 'unrecharge', name: '累计未充值余额', mode: 'balance' },
    { id: 'unspend', name: '累计消耗余额', mode: 'balance' }
  ];

  function flow(list) {
    return list.map(([kind, id, sign, abs]) => ({ kind, id, sign, abs: Boolean(abs), locked: false }));
  }

  function withInitial(indicatorId, list) {
    const indicator = INDICATORS.find(item => item.id === indicatorId);
    const terms = flow(list);
    if (indicator?.initial) terms.unshift({ kind: 'initial', id: indicator.id, sign: 1, abs: false, locked: true });
    return terms;
  }

  function publishedFormulas() {
    return {
      receipt: withInitial('receipt', [
        ['txn', 'online', 1],
        ['txn', 'offline', 1],
        ['txn', 'offline-return', -1],
        ['fee', 'refund', -1],
        ['fee', 'repay', -1],
        ['txn', 'transfer-in', 1],
        ['txn', 'transfer-hold', -1],
        ['txn', 'transfer-release', 1],
        ['reason', 'ad-transfer-out', 1],
        ['reason', 'ad-transfer-in', 1],
        ['reason', 'ad-quarter', 1],
        ['reason', 'ad-repay', 1],
        ['reason', 'ad-manual-refund', 1],
        ['reason', 'ad-refund', 1],
        ['reason', 'ad-refund-fee', 1],
        ['reason', 'ad-opening-balance', 1],
        ['reason', 'ad-precharge', 1],
        ['reason', 'ad-tax-release', 1],
        ['reason', 'fund-transfer-out', 1],
        ['reason', 'fund-transfer-in', 1]
      ]),
      recharge: withInitial('recharge', [
        ['txn', 'ad-recharge', 1],
        ['txn', 'ad-reduce', -1],
        ['txn', 'ad-clear', -1],
        ['fee', 'first-recharge', 1, true],
        ['reason', 'ad-supplement', -1],
        ['reason', 'ad-recharge-refund', -1],
        ['reason', 'ad-first', -1]
      ]),
      other: withInitial('other', [
        ['fee', 'opening', 1],
        ['fee', 'bm', 1],
        ['fee', 'page', 1],
        ['fee', 'unban', 1],
        ['fee', 'material', 1],
        ['fee', 'rent', 1],
        ['fee', 'other', 1],
        ['reason', 'ad-bm', -1],
        ['reason', 'ad-page', -1],
        ['reason', 'ad-test', -1],
        ['reason', 'ad-unban', -1],
        ['reason', 'ad-opening', -1],
        ['reason', 'ad-other', -1],
        ['reason', 'ad-material', -1],
        ['reason', 'ad-rent', -1]
      ]),
      'our-fee': flow([['txn', 'our-fee', 1], ['reason', 'ad-service', -1]]),
      'agency-fee': flow([['txn', 'agency-fee', 1]]),
      pool: flow([['txn', 'pool-in', 1], ['txn', 'pool-manual', 1], ['txn', 'pool-release', -1]]),
      tax: flow([['txn', 'tax-offset', 1]]),
      spend: [
        { kind: 'initial', id: 'spend', sign: 1, abs: false, locked: true },
        { kind: 'system', id: 'spend-daily', sign: 1, abs: false, locked: true }
      ],
      unrecharge: [
        { kind: 'indicator', id: 'receipt', sign: 1, abs: false, locked: false },
        { kind: 'indicator', id: 'recharge', sign: -1, abs: false, locked: false },
        { kind: 'indicator', id: 'other', sign: -1, abs: false, locked: false }
      ],
      unspend: [
        { kind: 'indicator', id: 'receipt', sign: 1, abs: false, locked: false },
        { kind: 'indicator', id: 'spend', sign: -1, abs: false, locked: false },
        { kind: 'indicator', id: 'other', sign: -1, abs: false, locked: false }
      ]
    };
  }

  const state = {
    formulaMode: location.hash === '#formula',
    selected: 'receipt',
    publishedVersion: 3,
    versions: [{ id: 3, at: '2026-12-15 18:40:22', by: OPERATOR, note: '现行口径' }],
    published: publishedFormulas(),
    draft: publishedFormulas(),
    coverage: [{ start: '2026-04-01', end: LAST_STAT, version: 3 }],
    jobs: [
      { id: 'R20261215001', status: '已完成', version: 3, start: '2026-04-01', end: LAST_STAT, merchant: '', done: 264, total: 264, cursor: LAST_STAT, operator: OPERATOR, startedAt: '2026-12-15 18:42:01', updatedAt: '2026-12-15 19:06:18', finishedAt: '2026-12-15 19:06:18', failReason: '' },
      { id: 'R20261208014', status: '失败', version: 2, start: '2026-11-01', end: '2026-11-30', merchant: '', done: 7, total: 30, cursor: '2026-11-08', operator: OPERATOR, startedAt: '2026-12-08 11:20:00', updatedAt: '2026-12-08 11:26:41', finishedAt: '2026-12-08 11:26:41', failReason: '2026-11-08 汇率快照缺失，已停住。此前日期已写入。' },
      { id: 'R20261120009', status: '已取消', version: 2, start: '2026-06-01', end: '2026-06-30', merchant: '13312', done: 10, total: 30, cursor: '2026-06-10', operator: OPERATOR, startedAt: '2026-11-20 16:02:11', updatedAt: '2026-11-20 16:08:03', finishedAt: '2026-11-20 16:08:03', failReason: '' },
      { id: 'R20261112008', status: '已完成', version: 2, start: '2026-10-01', end: '2026-10-31', merchant: '', done: 31, total: 31, cursor: '2026-10-31', operator: OPERATOR, startedAt: '2026-11-12 10:11:20', updatedAt: '2026-11-12 10:28:44', finishedAt: '2026-11-12 10:28:44', failReason: '' },
      { id: 'R20261105007', status: '已完成', version: 2, start: '2026-09-01', end: '2026-09-30', merchant: '', done: 30, total: 30, cursor: '2026-09-30', operator: OPERATOR, startedAt: '2026-11-05 09:40:12', updatedAt: '2026-11-05 09:58:06', finishedAt: '2026-11-05 09:58:06', failReason: '' },
      { id: 'R20261028006', status: '已完成', version: 2, start: '2026-08-01', end: '2026-08-31', merchant: '13312', done: 31, total: 31, cursor: '2026-08-31', operator: OPERATOR, startedAt: '2026-10-28 14:02:33', updatedAt: '2026-10-28 14:19:51', finishedAt: '2026-10-28 14:19:51', failReason: '' },
      { id: 'R20261018005', status: '已完成', version: 2, start: '2026-07-01', end: '2026-07-31', merchant: '', done: 31, total: 31, cursor: '2026-07-31', operator: OPERATOR, startedAt: '2026-10-18 11:16:08', updatedAt: '2026-10-18 11:34:22', finishedAt: '2026-10-18 11:34:22', failReason: '' },
      { id: 'R20261009004', status: '已完成', version: 2, start: '2026-05-01', end: '2026-05-31', merchant: '', done: 31, total: 31, cursor: '2026-05-31', operator: OPERATOR, startedAt: '2026-10-09 15:21:40', updatedAt: '2026-10-09 15:39:17', finishedAt: '2026-10-09 15:39:17', failReason: '' },
      { id: 'R20260930003', status: '已完成', version: 2, start: '2026-04-01', end: '2026-04-30', merchant: '', done: 30, total: 30, cursor: '2026-04-30', operator: OPERATOR, startedAt: '2026-09-30 18:05:09', updatedAt: '2026-09-30 18:22:41', finishedAt: '2026-09-30 18:22:41', failReason: '' },
      { id: 'R20260918002', status: '已完成', version: 1, start: '2026-03-01', end: '2026-03-31', merchant: '', done: 31, total: 31, cursor: '2026-03-31', operator: OPERATOR, startedAt: '2026-09-18 13:44:27', updatedAt: '2026-09-18 14:01:55', finishedAt: '2026-09-18 14:01:55', failReason: '' },
      { id: 'R20260908001', status: '已完成', version: 1, start: '2026-02-01', end: '2026-02-28', merchant: '', done: 28, total: 28, cursor: '2026-02-28', operator: OPERATOR, startedAt: '2026-09-08 10:08:16', updatedAt: '2026-09-08 10:24:03', finishedAt: '2026-09-08 10:24:03', failReason: '' },
      { id: 'R20260826012', status: '已完成', version: 1, start: '2026-01-01', end: '2026-01-31', merchant: '', done: 31, total: 31, cursor: '2026-01-31', operator: OPERATOR, startedAt: '2026-08-26 16:30:02', updatedAt: '2026-08-26 16:47:19', finishedAt: '2026-08-26 16:47:19', failReason: '' }
    ],
    activeJobId: '',
    sourceQuery: '',
    viewRev: 1
  };
  let timer = 0;
  let toastTimer = 0;
  let observer = null;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function indicator(id) { return INDICATORS.find(item => item.id === id); }
  function sourceLabel(kind, id) {
    const view = termView({ kind, id });
    if (view.name && view.name !== '—') return view.name;
    if (kind === 'initial') return indicator(id)?.initial || '期初';
    if (kind === 'system') return '广告账户消耗';
    if (kind === 'indicator') return indicator(id)?.name || id;
    if (kind === 'ads') return id;
    const group = SOURCES[kind];
    return group?.items.find(item => item[0] === id)?.[1] || id;
  }
  function termView(term) {
    if (term.kind === 'initial') return { name: indicator(term.id)?.initial || '期初', types: '—', reasons: '—', wallet: '—' };
    if (term.kind === 'system') return { name: '广告账户消耗', types: '—', reasons: '—', wallet: '—' };
    if (term.kind === 'indicator') return { name: indicator(term.id)?.name || term.id, types: '—', reasons: '—', wallet: '—' };
    const key = `${term.kind}:${term.id}`;
    if (FUND_ONLY[key]) return FUND_ONLY[key];
    const adsName = term.kind === 'ads' ? term.id : OLD_TO_ADS[key];
    if (adsName) {
      const fund = FUND_VIEW[adsName] || { types: '—', reasons: '—', wallet: '—' };
      return { name: adsName, types: fund.types, reasons: fund.reasons, wallet: fund.wallet };
    }
    return { name: '—', types: '—', reasons: '—', wallet: '—' };
  }
  function termKey(term) {
    if (term.kind === 'initial' || term.kind === 'indicator' || term.kind === 'system') return `${term.kind}:${term.id}`;
    const view = termView(term);
    if (view.name && view.name !== '—') return `name:${view.name}`;
    return `${term.kind}:${term.id}`;
  }
  function formulasEqual(left, right) { return JSON.stringify(left) === JSON.stringify(right); }
  function dirty() { return !formulasEqual(state.draft, state.published); }
  function activeJob() { return state.jobs.find(job => job.id === state.activeJobId && (job.status === '排队中' || job.status === '重跑中')); }
  function parseDate(value) {
    const [year, month, day] = String(value || '').split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  function formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
  function addDays(value, days) {
    const date = parseDate(value);
    date.setDate(date.getDate() + days);
    return formatDate(date);
  }
  function inclusiveDays(start, end) {
    return Math.round((parseDate(end) - parseDate(start)) / 86400000) + 1;
  }
  function nowText() {
    const date = new Date();
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
  function versionName(id) { return `V${id}`; }
  function usedKeys(exceptIndicator) {
    const used = new Map();
    INDICATORS.filter(item => item.mode === 'flow').forEach(item => {
      if (item.id === exceptIndicator) return;
      (state.draft[item.id] || []).forEach(term => {
        if (term.kind === 'initial' || term.kind === 'indicator') return;
        used.set(termKey(term), item.name);
      });
    });
    return used;
  }
  function mergeCoverage(segments, start, end, version) {
    const map = new Map();
    segments.forEach(segment => {
      for (let day = segment.start; day <= segment.end; day = addDays(day, 1)) map.set(day, segment.version);
    });
    for (let day = start; day <= end; day = addDays(day, 1)) map.set(day, version);
    const days = Array.from(map.keys()).sort();
    const next = [];
    days.forEach(day => {
      const versionId = map.get(day);
      const prev = next[next.length - 1];
      if (prev && prev.version === versionId && addDays(prev.end, 1) === day) prev.end = day;
      else next.push({ start: day, end: day, version: versionId });
    });
    return next;
  }
  function signText(sign) { return sign < 0 ? '−' : '+'; }
  function walletHtml(wallet) {
    if (!wallet || wallet === '—') return '<span class="recon-wallet recon-wallet--empty">—</span>';
    const tags = [];
    if (wallet.includes('增加')) tags.push('<span class="recon-wallet recon-wallet--up">增加</span>');
    if (wallet.includes('减少')) tags.push('<span class="recon-wallet recon-wallet--down">减少</span>');
    if (wallet.includes('不变')) tags.push('<span class="recon-wallet recon-wallet--flat">不变</span>');
    return tags.length ? `<span class="recon-wallet-group">${tags.join('')}</span>` : `<span class="recon-wallet recon-wallet--empty">${esc(wallet)}</span>`;
  }
  function formulaBody(terms) {
    if (!terms.length) return '0';
    return terms.map((term, index) => {
      const label = term.abs ? `|${sourceLabel(term.kind, term.id)}|` : sourceLabel(term.kind, term.id);
      if (index === 0 && term.sign > 0) return label;
      return `${signText(term.sign)} ${label}`;
    }).join(' ');
  }
  function preview(indicatorId) {
    const current = indicator(indicatorId);
    return `${current.name} = ${formulaBody(state.draft[indicatorId] || [])}`;
  }
  function viewedStatDate() {
    return root.querySelector('[data-filter="statDate"]')?.value || '2026-08-08';
  }
  function versionForDate(date) {
    const hit = state.coverage.find(segment => date >= segment.start && date <= segment.end);
    return hit ? hit.version : 0;
  }
  function staleDateNote() {
    const date = viewedStatDate();
    const version = versionForDate(date);
    if (!version || version === state.publishedVersion) return '';
    return `当前统计日期 ${date} 仍按 ${versionName(version)} 出数，重跑后数字才会按 ${versionName(state.publishedVersion)} 更新。`;
  }
  function withStaleNote(text) {
    const note = staleDateNote();
    if (!note) return text;
    const body = /[。．.]$/.test(text) ? text : `${text}。`;
    return `${body}${note}`;
  }
  function dailyHintMap() {
    const hints = {
      '期初收款': '有期初: 直接展示；无期初: 0',
      '期初充值': '有期初: 直接展示；无期初: 0',
      '期初消耗': '有期初: 直接展示；无期初: 0',
      '期初其他费用': '有期初: 直接展示；无期初: 0'
    };
    INDICATORS.forEach(item => {
      const terms = state.published[item.id] || [];
      const rest = terms.filter(term => term.kind !== 'initial');
      const restBody = formulaBody(rest);
      const fullBody = formulaBody(terms);
      if (item.mode === 'balance') {
        hints[item.name] = withStaleNote(`计算公式：${fullBody}`);
        return;
      }
      if (item.initial) {
        hints[item.name] = withStaleNote(`有期初：${fullBody}。无期初：截止到统计日期的 ${restBody}`);
        if (item.monthly) hints[item.monthly] = withStaleNote(`本月1号开始，截止到统计日期的 ${restBody}`);
        return;
      }
      const startNote = item.id === 'our-fee' || item.id === 'agency-fee' ? '数据从2026年4月1日开始统计。' : item.id === 'pool' || item.id === 'tax' ? '数据从2026年7月1日开始统计。' : '';
      const totalHint = withStaleNote(`${startNote}截止到统计日期的 ${fullBody}`);
      hints[item.name] = totalHint;
      if (item.daily) hints[item.daily] = totalHint;
      if (item.monthly) hints[item.monthly] = withStaleNote(`${startNote}本月1号开始，截止到统计日期的 ${fullBody}`);
    });
    return hints;
  }
  function headerLabel(th) {
    const node = th.querySelector('.table-header-label, .sort-trigger');
    const raw = node?.childNodes[0]?.textContent || node?.textContent || th.textContent || '';
    return raw.replace(/\(USD\)/g, '').replace(/\s+/g, ' ').trim();
  }
  function hideDailyTip() {
    document.querySelector('[data-recon-daily-tip]')?.remove();
  }
  function showDailyTip(tip) {
    hideDailyTip();
    const text = tip.getAttribute('data-tooltip');
    if (!text) return;
    const node = document.createElement('div');
    node.dataset.reconDailyTip = 'true';
    node.className = 'recon-daily-tip';
    node.textContent = text;
    document.body.appendChild(node);
    const rect = tip.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - box.width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - box.width - 12));
    let top = rect.top - box.height - 8;
    if (top < 12) top = rect.bottom + 8;
    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
  }
  function applyDailyHints() {
    const dailyTab = root.querySelector('[data-tab="daily"]');
    if (!dailyTab?.classList.contains('is-active') || state.formulaMode) {
      hideDailyTip();
      return;
    }
    const hints = dailyHintMap();
    root.querySelectorAll('.admin-table thead th').forEach(th => {
      const hint = hints[headerLabel(th)];
      if (!hint) return;
      th.classList.add('has-help');
      const content = th.querySelector('.table-header-content') || th;
      let tip = th.querySelector('.admin-help-tip');
      if (!tip) {
        tip = document.createElement('span');
        tip.className = 'admin-help-tip';
        tip.tabIndex = 0;
        tip.setAttribute('role', 'img');
        tip.innerHTML = '<i class="fas fa-question-circle" aria-hidden="true"></i>';
        content.appendChild(tip);
      }
      if (!tip.dataset.reconBound) {
        tip.dataset.reconBound = 'true';
        tip.addEventListener('mouseenter', () => showDailyTip(tip));
        tip.addEventListener('focus', () => showDailyTip(tip));
        tip.addEventListener('mouseleave', hideDailyTip);
        tip.addEventListener('blur', hideDailyTip);
      }
      tip.setAttribute('aria-label', hint);
      tip.setAttribute('data-tooltip', hint);
    });
  }
  function modeNote(current) {
    if (current.mode === 'locked') return '消耗按广告账户日消耗汇总，不加入交易类型、扣费类型或变动原因。';
    if (current.mode === 'balance') return '余额公式只能引用其他指标。交易类型不能直接写进余额。';
    return '总额和本月共用这条公式。本月去掉期初项，统计区间为本月 1 日至统计日期。期初是否生效、日期无效、按入账日汇率折美元，仍由系统处理。';
  }
  function toast(message, type) {
    document.querySelector('.recon-toast')?.remove();
    const node = document.createElement('div');
    node.className = `recon-toast${type === 'error' ? ' recon-toast--error' : type === 'info' ? ' recon-toast--info' : ''}`;
    node.textContent = message;
    document.body.appendChild(node);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.remove(), 2800);
  }
  function closeModal() { document.querySelector('[data-recon-modal]')?.remove(); }
  function openModal(html) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.dataset.reconModal = 'true';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', event => {
      if (event.target === wrap || event.target.closest('[data-recon-close]')) closeModal();
    });
  }

  function renderFormula(panel) {
    const current = indicator(state.selected);
    const terms = state.draft[current.id] || [];
    const job = activeJob();
    const editable = current.mode !== 'locked' && !job;
    const coverageRows = state.coverage.map(segment => `<tr><td>${esc(segment.start)} 至 ${esc(segment.end)}</td><td>${esc(versionName(segment.version))}</td><td>${segment.version === state.publishedVersion ? '与当前已生效公式一致' : '仍是旧公式，需要重跑后才会改成当前版本'}</td></tr>`).join('');
    const progressText = !job ? '' : job.status === '排队中' ? '等待开始' : job.done > 0 ? `已写到 ${job.cursor}` : '即将开始';
    const jobCard = job ? `<section class="admin-card"><div class="admin-card__header"><h2 class="admin-card__title">当前重跑</h2><div class="command-group"><button class="btn btn-default" type="button" data-recon-action="fail-job">模拟这一天失败</button><button class="btn btn-danger" type="button" data-recon-action="cancel-job">取消</button></div></div><div class="admin-card__body"><div class="recon-kv"><span>状态 ${esc(job.status)}</span><span>公式 ${esc(versionName(job.version))}</span><span>区间 ${esc(job.start)} 至 ${esc(job.end)}</span><span>商户 ${esc(job.merchant || '全部客户')}</span><span>操作人 ${esc(job.operator)}</span></div><div class="recon-progress__track"><span class="recon-progress__fill" style="width:${job.total ? Math.round(job.done / job.total * 100) : 0}%"></span></div><div class="recon-kv"><span>已完成 ${job.done}/${job.total} 天</span><span>${esc(progressText)}</span><span>最后更新 ${esc(job.updatedAt)}</span></div></div></section>` : '';
    const termRows = terms.map((term, index) => {
      const locked = term.locked || !editable;
      const view = termView(term);
      return `<tr><td><button class="btn btn-default recon-sign" type="button" data-recon-action="sign" data-index="${index}"${locked ? ' disabled' : ''}>${signText(term.sign)}</button></td><td class="left">${esc(view.name)}</td><td class="left">${esc(view.types)}</td><td class="left">${esc(view.reasons)}</td><td>${walletHtml(view.wallet)}</td><td><label class="recon-abs"><input type="checkbox" data-recon-action="abs" data-index="${index}"${term.abs ? ' checked' : ''}${locked || current.mode === 'balance' ? ' disabled' : ''}> 绝对值</label></td><td>${term.locked ? '<span class="recon-chip">固定</span>' : `<button class="btn btn-link btn-link-danger" type="button" data-recon-action="remove" data-index="${index}"${editable ? '' : ' disabled'}>移除</button>`}</td></tr>`;
    }).join('');
    const termTable = termRows
      ? `<div class="table-scroll"><table class="admin-table recon-table recon-formula-table"><thead><tr><th>加减</th><th class="left">名称</th><th class="left">变动类型</th><th class="left">变动原因</th><th>钱包增减</th><th>绝对值</th><th>操作</th></tr></thead><tbody>${termRows}</tbody></table></div>`
      : '<div class="empty-state">这条公式还没有计算项。</div>';
    const historyRows = state.jobs.slice(0, 10).map(item => `<tr><td>${esc(item.id)}</td><td>${esc(item.status)}</td><td>${esc(versionName(item.version))}</td><td class="left">${esc(item.start)} 至 ${esc(item.end)}</td><td>${esc(item.merchant || '全部客户')}</td><td class="num">${item.done}/${item.total}</td><td class="left">${esc(item.failReason || item.finishedAt || item.updatedAt)}</td><td>${esc(item.operator)}</td></tr>`).join('');
    const catalogHtml = sourceCatalog(current, editable);
    panel.dataset.rev = String(state.viewRev);
    panel.innerHTML = `<div class="recon-stack"><section class="admin-card"><div class="admin-card__body"><div class="recon-head"><div><h2>指标归类</h2><p>已生效 ${esc(versionName(state.publishedVersion))} · ${esc(state.versions[0].at)} · ${esc(state.versions[0].by)}。发布后只影响之后新算出的日期。</p></div><div class="recon-meta">${dirty() ? '<span class="recon-chip recon-chip--warn">有未发布修改</span>' : '<span class="recon-chip">公式已发布</span>'}${job ? `<span class="recon-chip recon-chip--warn">${esc(job.status)}</span>` : ''}</div></div><div class="table-scroll" style="margin-top:12px"><table class="admin-table recon-table"><thead><tr><th class="left">已重跑区间</th><th>公式版本</th><th class="left">和当前公式的关系</th></tr></thead><tbody>${coverageRows}</tbody></table></div></div></section>${jobCard}<div class="recon-layout"><section class="admin-card"><div class="admin-card__header"><h2 class="admin-card__title">指标</h2></div><div class="admin-card__body"><div class="recon-indicators">${INDICATORS.map(item => `<button class="recon-indicator${item.id === current.id ? ' is-active' : ''}" type="button" data-recon-action="select" data-id="${esc(item.id)}">${esc(item.name)}<small>${esc(item.aside || (item.mode === 'balance' ? '引用其他指标' : item.mode === 'locked' ? '不可调整' : `本月共用：${item.monthly}`))}</small></button>`).join('')}</div></div></section><section class="admin-card"><div class="admin-card__header"><h2 class="admin-card__title">${esc(current.name)}</h2><div class="command-group"><button class="btn btn-default" type="button" data-recon-action="reset"${dirty() && !job ? '' : ' disabled'}>放弃修改</button><button class="btn btn-primary" type="button" data-recon-action="publish"${dirty() && !job ? '' : ' disabled'}>发布公式</button><button class="btn btn-primary" type="button" data-recon-action="rerun-open"${job ? ' disabled' : ''}>重跑数据</button></div></div><div class="admin-card__body"><div class="notice${job ? ' notice--warning' : ''}">${job ? `重跑进行中，公式锁定为 ${esc(versionName(job.version))}。完成、取消或失败后才能再改。` : esc(modeNote(current))}</div><p class="recon-preview">${esc(preview(current.id))}</p>${termTable}${catalogHtml}</div></section></div><section class="admin-card"><div class="admin-card__header"><h2 class="admin-card__title">重跑记录</h2></div><div class="table-scroll"><table class="admin-table recon-table"><thead><tr><th>任务</th><th>状态</th><th>公式</th><th class="left">起止日期</th><th>商户</th><th class="num">进度</th><th class="left">结果</th><th>操作人</th></tr></thead><tbody>${historyRows}</tbody></table></div></section></div>`;
  }

  function refresh() {
    state.viewRev += 1;
    const panel = root.querySelector('[data-recon-panel]');
    if (panel && state.formulaMode) renderFormula(panel);
  }

  function placeTerm(indicatorId, term) {
    const current = indicator(indicatorId);
    if (!current || current.mode === 'locked') {
      toast('这条指标不能调整计算公式', 'error');
      return false;
    }
    if (current.mode === 'balance' && term.kind !== 'indicator') {
      toast('余额公式只能引用其他指标', 'error');
      return false;
    }
    if (current.mode === 'flow' && term.kind === 'indicator') {
      toast('汇总指标不能直接引用另一个指标', 'error');
      return false;
    }
    if (term.kind === 'indicator' && term.id === indicatorId) {
      toast('不能把指标自己写进公式', 'error');
      return false;
    }
    const owner = usedKeys(current.mode === 'flow' ? indicatorId : '').get(termKey(term));
    const selfUsed = (state.draft[indicatorId] || []).some(item => termKey(item) === termKey(term));
    if (current.mode === 'flow' && (owner || selfUsed)) {
      toast(`${sourceLabel(term.kind, term.id)}已在「${owner || current.name}」中，不能重复加入。`, 'error');
      return false;
    }
    if (current.mode === 'balance' && selfUsed) {
      toast(`${sourceLabel(term.kind, term.id)}已在当前公式中`, 'error');
      return false;
    }
    state.draft[indicatorId].push({ kind: term.kind, id: term.id, sign: term.sign || 1, abs: Boolean(term.abs), locked: false });
    return true;
  }

  function sourceCatalog(current, editable) {
    if (current.mode === 'locked') return '';
    const groups = current.mode === 'balance'
      ? [{ label: '指标', items: INDICATORS.filter(item => item.id !== current.id && item.mode !== 'balance').map(item => ({ kind: 'indicator', id: item.id, label: item.name })) }]
      : [
          { label: '广告交易明细变动原因', items: ADS_NAMES.map(name => ({ kind: 'ads', id: name, label: name })) },
          { label: '当前公式仍在用、广告交易明细未列出', items: UNMATCHED_SOURCES.map(item => ({ kind: item[0], id: item[1], label: item[2] })) }
        ];
    const used = usedKeys();
    const keyword = state.sourceQuery.trim().toLowerCase();
    const body = groups.map(group => `<div class="recon-group"><h3>${esc(group.label)}</h3>${group.items.map(item => {
      const term = { kind: item.kind, id: item.id };
      const key = `${item.kind}:${item.id}`;
      const owner = current.mode === 'flow' ? used.get(termKey(term)) : '';
      const selfUsed = (state.draft[current.id] || []).some(row => termKey(row) === termKey(term));
      const blocked = Boolean(owner || selfUsed || !editable);
      const status = selfUsed || owner === current.name ? '已在当前公式' : owner ? `已在${owner}` : '';
      const view = termView(term);
      const haystack = `${item.label} ${view.name} ${view.types} ${view.reasons} ${view.wallet}`.toLowerCase();
      const hidden = keyword && !haystack.includes(keyword) ? ' hidden' : '';
      return `<button class="recon-source" type="button" data-recon-source="${esc(key)}" data-label="${esc(haystack)}"${blocked ? ' disabled' : ''}${hidden}><span>${esc(item.label)}</span>${status ? `<span class="recon-term__kind">${esc(status)}</span>` : ''}</button>`;
    }).join('')}</div>`).join('');
    const title = current.mode === 'balance' ? '可引用的指标' : '全部类型';
    const placeholder = current.mode === 'balance' ? '搜索指标' : '搜索名称、变动类型或变动原因';
    return `<div class="recon-catalog"><div class="recon-catalog__head"><h3>${title}</h3><input data-recon-search value="${esc(state.sourceQuery)}" placeholder="${placeholder}"${editable ? '' : ' disabled'}></div><div class="recon-catalog__groups" data-recon-source-list>${body}</div></div>`;
  }

  function openPublish() {
    if (!dirty() || activeJob()) return;
    openModal(`<div class="modal modal-sm" role="dialog" aria-modal="true"><div class="modal__header"><h2 class="modal__title">发布公式</h2><button class="modal__close" type="button" data-recon-close aria-label="关闭">×</button></div><div class="modal__body"><p>发布为 ${esc(versionName(state.publishedVersion + 1))}。之后新算出的日期使用新公式。${esc(LAST_STAT)} 及以前已经生成的日报保持 ${esc(versionName(state.publishedVersion))}，直到按区间重跑。</p></div><div class="modal__footer"><button class="btn btn-default" type="button" data-recon-close>取消</button><button class="btn btn-primary" type="button" data-recon-action="publish-confirm">发布</button></div></div>`);
  }

  function openRerun() {
    if (activeJob()) {
      toast('已有重跑任务在进行', 'error');
      return;
    }
    if (dirty()) {
      toast('请先发布公式，再按新公式重跑', 'error');
      return;
    }
    openModal(`<div class="modal modal-md" role="dialog" aria-modal="true"><div class="modal__header"><h2 class="modal__title">重跑数据</h2><button class="modal__close" type="button" data-recon-close aria-label="关闭">×</button></div><div class="modal__body"><div class="notice">按已生效 ${esc(versionName(state.publishedVersion))} 重跑。任务开始后公式版本固定，完成前不能再发布。结束日期不能晚于最近一个已生成的统计日期 ${esc(LAST_STAT)}。</div><div class="form-grid" style="margin-top:16px"><div class="form-field"><label>开始日期</label><input data-recon-start type="date" max="${LAST_STAT}" value="2026-12-01"></div><div class="form-field"><label>结束日期</label><input data-recon-end type="date" max="${LAST_STAT}" value="${LAST_STAT}"></div><div class="form-field full"><label>商户ID</label><input data-recon-merchant placeholder="不填则重跑该区间全部客户"></div></div><p class="recon-kv" data-recon-rerun-hint style="margin-top:12px"></p></div><div class="modal__footer"><button class="btn btn-default" type="button" data-recon-close>取消</button><button class="btn btn-primary" type="button" data-recon-action="rerun-confirm">开始重跑</button></div></div>`);
    updateRerunHint();
  }

  function updateRerunHint() {
    const modal = document.querySelector('[data-recon-modal]');
    if (!modal) return;
    const start = modal.querySelector('[data-recon-start]')?.value;
    const end = modal.querySelector('[data-recon-end]')?.value;
    const hint = modal.querySelector('[data-recon-rerun-hint]');
    if (!hint) return;
    if (!start || !end) {
      hint.textContent = '请选择起止日期。';
      return;
    }
    if (start > end) {
      hint.textContent = '开始日期不能晚于结束日期。';
      return;
    }
    if (end > LAST_STAT) {
      hint.textContent = `结束日期不能晚于 ${LAST_STAT}。`;
      return;
    }
    const merchant = modal.querySelector('[data-recon-merchant]')?.value.trim();
    hint.textContent = `将重跑 ${inclusiveDays(start, end)} 天，公式 ${versionName(state.publishedVersion)}，商户 ${merchant || '全部客户'}。`;
  }

  function publish() {
    state.publishedVersion += 1;
    state.published = clone(state.draft);
    state.versions.unshift({ id: state.publishedVersion, at: nowText(), by: OPERATOR, note: '页面发布' });
    closeModal();
    refresh();
    toast(`已发布 ${versionName(state.publishedVersion)}。历史日期仍是上一版，需要重跑后更新`);
  }

  function startRerun() {
    const modal = document.querySelector('[data-recon-modal]');
    const start = modal?.querySelector('[data-recon-start]')?.value;
    const end = modal?.querySelector('[data-recon-end]')?.value;
    const merchant = modal?.querySelector('[data-recon-merchant]')?.value.trim() || '';
    if (!start || !end || start > end || end > LAST_STAT) {
      updateRerunHint();
      toast('请先修正起止日期', 'error');
      return;
    }
    const total = inclusiveDays(start, end);
    const job = {
      id: `R${Date.now()}`,
      status: '排队中',
      version: state.publishedVersion,
      start,
      end,
      merchant,
      done: 0,
      total,
      cursor: start,
      operator: OPERATOR,
      startedAt: nowText(),
      updatedAt: nowText(),
      finishedAt: '',
      failReason: ''
    };
    state.jobs.unshift(job);
    state.activeJobId = job.id;
    closeModal();
    refresh();
    clearInterval(timer);
    timer = setTimeout(() => {
      job.status = '重跑中';
      job.updatedAt = nowText();
      refresh();
      const step = Math.max(1, Math.ceil(total / 20));
      timer = setInterval(() => {
        if (job.status !== '重跑中') {
          clearInterval(timer);
          return;
        }
        job.done = Math.min(total, job.done + step);
        job.cursor = addDays(job.start, job.done - 1);
        job.updatedAt = nowText();
        state.coverage = mergeCoverage(state.coverage, job.start, job.cursor, job.version);
        if (job.done >= total) {
          job.status = '已完成';
          job.finishedAt = nowText();
          job.cursor = job.end;
          state.activeJobId = '';
          clearInterval(timer);
          toast(`${job.id} 已完成，${job.start} 至 ${job.end} 已按 ${versionName(job.version)} 写入`);
        }
        refresh();
      }, 320);
    }, 500);
  }

  function stopJob(status, reason) {
    const job = activeJob();
    if (!job) return null;
    clearInterval(timer);
    clearTimeout(timer);
    job.status = status;
    job.finishedAt = nowText();
    job.updatedAt = job.finishedAt;
    job.failReason = reason || '';
    if (job.done > 0) {
      job.cursor = addDays(job.start, job.done - 1);
      state.coverage = mergeCoverage(state.coverage, job.start, job.cursor, job.version);
    }
    state.activeJobId = '';
    return job;
  }

  function cancelJob() {
    const job = stopJob('已取消', '');
    if (!job) return;
    refresh();
    toast(job.done > 0 ? `已取消。${job.start} 至 ${job.cursor} 保留新结果` : '已取消。还没有日期被写入', 'info');
  }

  function failJob() {
    const job = activeJob();
    if (!job) return;
    const failedDate = job.done > 0 ? addDays(job.start, Math.min(job.done, job.total - 1)) : job.start;
    const capped = failedDate > job.end ? job.end : failedDate;
    const reason = job.done > 0
      ? `${capped} 汇率快照缺失，已停住。此前日期已写入。`
      : `${capped} 汇率快照缺失，已停住。还没有日期被写入。`;
    const stopped = stopJob('失败', reason);
    if (!stopped) return;
    refresh();
    toast(`${stopped.id} 已失败，已完成的日期保留`, 'error');
  }

  function onPanelClick(event) {
    event.stopPropagation();
    const source = event.target.closest('[data-recon-source]');
    if (source && !source.disabled) {
      const raw = source.dataset.reconSource;
      const sep = raw.indexOf(':');
      const kind = raw.slice(0, sep);
      const id = raw.slice(sep + 1);
      if (placeTerm(state.selected, { kind, id, sign: 1 })) refresh();
      return;
    }
    const actionNode = event.target.closest('[data-recon-action]');
    if (!actionNode) return;
    const action = actionNode.dataset.reconAction;
    const current = indicator(state.selected);
    if (action === 'select') {
      state.selected = actionNode.dataset.id;
      state.sourceQuery = '';
      refresh();
      return;
    }
    if (action === 'sign') {
      const term = state.draft[current.id][Number(actionNode.dataset.index)];
      if (!term || term.locked || activeJob()) return;
      term.sign = term.sign > 0 ? -1 : 1;
      refresh();
      return;
    }
    if (action === 'remove') {
      if (activeJob() || current.mode === 'locked') return;
      state.draft[current.id].splice(Number(actionNode.dataset.index), 1);
      refresh();
      return;
    }
    if (action === 'reset') {
      state.draft = clone(state.published);
      refresh();
      toast('已放弃未发布的修改', 'info');
    }
    if (action === 'publish') openPublish();
    if (action === 'publish-confirm') publish();
    if (action === 'rerun-open') openRerun();
    if (action === 'rerun-confirm') startRerun();
    if (action === 'cancel-job') cancelJob();
    if (action === 'fail-job') failJob();
  }

  function onPanelChange(event) {
    const input = event.target.closest('[data-recon-action="abs"]');
    if (!input) return;
    event.stopPropagation();
    const term = state.draft[state.selected][Number(input.dataset.index)];
    if (!term || term.locked || activeJob()) return;
    term.abs = input.checked;
    refresh();
  }

  document.body.addEventListener('click', event => {
    const source = event.target.closest('[data-recon-source]');
    if (source && !source.disabled) {
      const raw = source.dataset.reconSource;
      const sep = raw.indexOf(':');
      const kind = raw.slice(0, sep);
      const id = raw.slice(sep + 1);
      if (placeTerm(state.selected, { kind, id, sign: 1 })) {
        closeModal();
        refresh();
      }
      return;
    }
    if (event.target.closest('[data-recon-action="publish-confirm"]')) {
      publish();
      return;
    }
    if (event.target.closest('[data-recon-action="rerun-confirm"]')) {
      startRerun();
    }
  });
  document.body.addEventListener('input', event => {
    if (event.target.closest('[data-recon-search]')) {
      state.sourceQuery = event.target.value;
      const keyword = state.sourceQuery.trim().toLowerCase();
      document.querySelectorAll('[data-recon-source]').forEach(button => {
        const label = button.dataset.label.toLowerCase();
        button.hidden = Boolean(keyword) && !label.includes(keyword);
      });
    }
    if (event.target.closest('[data-recon-start], [data-recon-end], [data-recon-merchant]')) updateRerunHint();
  });

  function enhance() {
    const page = root.querySelector('.admin-page');
    const tabs = page?.querySelector('.business-tabs');
    if (!page || !tabs) return;
    if (!tabs.querySelector('[data-recon-tab]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'business-tab';
      button.dataset.reconTab = 'formula';
      button.textContent = '指标归类';
      tabs.appendChild(button);
    }
    tabs.querySelectorAll('.business-tab').forEach(button => {
      if (button.dataset.reconTab) button.classList.toggle('is-active', state.formulaMode);
      else if (state.formulaMode) button.classList.remove('is-active');
    });
    let panel = page.querySelector('[data-recon-panel]');
    if (!state.formulaMode) {
      panel?.remove();
      Array.from(page.children).forEach(child => { child.hidden = false; });
      applyDailyHints();
      return;
    }
    const stack = page.querySelector('.tab-nav-stack');
    Array.from(page.children).forEach(child => {
      if (child !== stack && child.dataset.reconPanel !== 'true') child.hidden = true;
    });
    if (!panel) {
      panel = document.createElement('div');
      panel.dataset.reconPanel = 'true';
      panel.addEventListener('click', onPanelClick);
      panel.addEventListener('change', onPanelChange);
      page.appendChild(panel);
    }
    panel.hidden = false;
    if (panel.dataset.rev !== String(state.viewRev)) renderFormula(panel);
  }

  function mutate(fn) {
    observer?.disconnect();
    try { fn(); } finally { observer?.observe(root, { childList: true, subtree: true }); }
  }

  root.addEventListener('click', event => {
    if (event.target.closest('[data-recon-tab]')) {
      event.stopPropagation();
      state.formulaMode = true;
      history.replaceState(null, '', '#formula');
      mutate(enhance);
      return;
    }
    if (event.target.closest('[data-tab]')) {
      state.formulaMode = false;
      if (location.hash === '#formula') history.replaceState(null, '', location.pathname + location.search);
    }
  }, true);

  observer = new MutationObserver(() => mutate(enhance));
  observer.observe(root, { childList: true, subtree: true });
  enhance();
})();
