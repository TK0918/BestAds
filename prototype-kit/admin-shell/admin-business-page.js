/*
 * BestAds 运营端业务管理模块配置。
 * 字段、按钮、样例数据按 2026-08-09 测试环境只读抽取：
 * FB: /account, /apply-account, /account-assign, /account-recharge, /account-subtraction, /account-clear, /service-fee-config
 * GG: /gg-account, /gg-account-assign, /gg-account-recharge, /gg-account-subtraction, /gg-account-clear, /gg-service-fee-config
 * TT: /tt-account, /tt-account-assign, /tt-account-recharge, /tt-account-subtraction, /tt-account-clear, /tt-service-fee-config
 * Other: /other-media-account, /other-media-account-assign, /other-media-account-recharge, /other-media-account-clear, /other-media-service-fee-config
 */
(function () {
  'use strict';

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const asText = value => value == null || value === '' ? '-' : String(value);
  const tag = value => {
    const text = asText(value);
    if (text === '可用') return `<span class="status-tag status-success">${esc(text)}</span>`;
    if (text === '已过期') return `<span class="status-tag status-warning">${esc(text)}</span>`;
    if (text === '无数据') return `<span class="status-tag status-info">${esc(text)}</span>`;
    const cls = /失败|取消|不通过|停用|已退款/.test(text) ? 'status-danger'
      : /异常|部分|待人工处理/.test(text) ? 'status-warning'
        : /成功|完成|启用|已扣款|正常/.test(text) ? 'status-success'
          : /待|处理中|未扣款/.test(text) ? 'status-warning'
            : 'status-info';
    return `<span class="status-tag ${cls}">${esc(text)}</span>`;
  };
  const openingClientStatus = status => {
    if (status === '待客户确认付款') return '待确认';
    if (status === '开户成功' || status === '部分成功') return '完成';
    if (status === '开户取消' || status === '审核不通过') return '失败';
    if (status === '扣款异常') return '处理中';
    return '处理中';
  };
  const clientStatusTag = (_value, row) => tag(openingClientStatus(row?.status));
  const amount = value => `<span class="amount-zero">${esc(value == null || value === '' ? '-' : value)}</span>`;
  const amountUsd = value => `<span class="amount-zero">${esc(value == null || value === '' ? '-' : value)} USD</span>`;
  const amountFollowAccount = value => `<span class="amount-zero">${esc(value == null || value === '' ? '-' : value)}</span><span class="muted"> 跟随账户币种</span>`;
  const person = value => `<span class="person-cell">${esc(value || '-')}</span>`;
  const orderSource = (value, row) => {
    if (value === '客户API' || row?.submitter === '客户API') return '客户API';
    if (value === '运营端' || /@bestfulfill\.com|管理员|李处理|充值组|王复审|（内部）/.test(String(row?.submitter || ''))) return '运营端';
    return value || '客户端';
  };
  const sourceTag = (value, row) => {
    const text = orderSource(value, row);
    const cls = text === '客户API' ? 'source-api' : text === '运营端' ? 'source-ops' : 'source-client';
    return `<span class="status-tag ${cls}">${esc(text)}</span>`;
  };
  const text = value => `<span class="wrap">${esc(value || '-')}</span>`;
  const splitMultiValues = value => String(value || '')
    .split(/\n|；/)
    .map(item => item.trim())
    .filter(item => item && item !== '-');
  const urlLink = value => {
    const parts = splitMultiValues(value);
    if (!parts.length) return text(value);
    const links = parts.map(href => (/^https?:\/\//i.test(href)
      ? `<a class="admin-inline-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(href)}</a>`
      : `<span>${esc(href)}</span>`));
    if (links.length === 1) return links[0];
    return `<span class="id-lines">${links.map(item => `<span>${item}</span>`).join('')}</span>`;
  };
  const openingTimezoneOffsets = {
    'America/Los_Angeles': 'GMT-08:00',
    'America/Denver': 'GMT-07:00',
    'America/Chicago': 'GMT-06:00',
    'America/New_York': 'GMT-05:00',
    'America/Toronto': 'GMT-05:00',
    'America/Sao_Paulo': 'GMT-03:00',
    'Europe/London': 'GMT+00:00',
    UTC: 'GMT+00:00',
    'Europe/Paris': 'GMT+01:00',
    'Europe/Amsterdam': 'GMT+01:00',
    'Europe/Berlin': 'GMT+01:00',
    'Asia/Dubai': 'GMT+04:00',
    'Asia/Bangkok': 'GMT+07:00',
    'Asia/Shanghai': 'GMT+08:00',
    'China/Shanghai': 'GMT+08:00',
    'China/Hong_Kong': 'GMT+08:00',
    Singapore: 'GMT+08:00',
    'Japan/Tokyo': 'GMT+09:00',
    'Korea/Seoul': 'GMT+09:00',
    'Australia/Sydney': 'GMT+10:00',
    'Pacific/Auckland': 'GMT+12:00'
  };
  const openingTimezoneLabel = value => {
    const textValue = String(value || '').trim();
    if (!textValue || textValue === '-') return textValue || '-';
    if (/GMT[+-]\d{2}:\d{2}/i.test(textValue)) return textValue;
    const offset = openingTimezoneOffsets[textValue];
    return offset ? `${textValue} ${offset}` : textValue;
  };
  const accountIdLines = value => {
    const raw = String(value || '').trim();
    if (!raw || raw === '-') return '-';
    const parts = raw.split(/\s*(?:\/|\n|；)\s*/).map(item => item.trim()).filter(item => item && item !== '-');
    if (!parts.length) return '-';
    if (parts.length === 1) return esc(parts[0]);
    return `<span class="id-lines">${parts.map(item => `<span>${esc(item)}</span>`).join('')}</span>`;
  };

  const dateRange = label => ({ key: 'date', label, type: 'date', placeholder: '开始时间' });
  const select = (key, label, options, placeholder = '请选择') => ({ key, label, type: 'select', options, placeholder });
  const multiselect = (key, label, options, placeholder = '请选择') => ({ key, label, type: 'multiselect', options, placeholder });
  const input = (key, label, placeholder) => ({ key, label, placeholder });

  const statusOptions = ['活跃', '停用', '已关闭'];
  const orderStatusOptions = kind => kind === '充值'
    ? ['待处理', '处理中', '完成', '失败', '人工取消']
    : kind === '清零'
      ? ['待处理', '处理中', '待人工处理', '待复审', '待终审', '审批驳回', '已审批待入账', '完成', '失败', '人工取消']
      : ['待处理', '处理中', '待复审', '待终审', '审批驳回', '已审批待入账', '完成', '失败', '人工取消'];
  const yesNo = ['是', '否'];
  const agents = ['Madhouse', 'Gimc', 'Rockads', 'Panda', 'Wezonet', 'MeetSocial', 'it-test'];
  const currencies = ['USD', 'EUR', 'GBP', 'HKD'];
  const mediaOptions = ['Taboola', 'Applovin', 'Snapchat', 'Outbrain', 'X'];
  const owners = {
    bdZhang: '张三(zhangsan@bestfulfill.com)',
    bdWang: '王五(wangwu@bestfulfill.com)',
    bdQian: '钱七(qianqi@bestfulfill.com)',
    amLi: '李四(lisi@bestfulfill.com)',
    amZhao: '赵六(zhaoliu@bestfulfill.com)',
    amSun: '孙八(sunba@bestfulfill.com)'
  };

  const openingCurrentOwners = {
    '102': { bd: '汤秀梅(001790)', am: '李志伟(001509)' },
    '3472': { bd: '谭英就(001367)', am: '李志伟(001509)' },
    '2688': { bd: '冯永俊(001967)', am: '李志伟(001509)' },
    '2658': { bd: '谭英就(001367)', am: '邓港(002235)' },
    '2853': { bd: '-', am: '李志伟(001509)' },
    '4901': { bd: '-', am: '-' },
    '4770': { bd: '-', am: '-' }
  };
  const openingBdOptions = ['汤秀梅(001790)', '谭英就(001367)', '冯永俊(001967)'];
  const openingAmOptions = ['李志伟(001509)', '邓港(002235)'];

  const accountFilters = extra => [
    input('accountId', '广告账户ID', extra?.accountIdPlaceholder || '输入账户ID'),
    input('accountName', '广告账户名称', extra?.accountNamePlaceholder || '输入账户名称'),
    ...(extra?.status === false ? [] : [select('status', '状态', statusOptions, '选择状态')]),
    ...(extra?.currency === false ? [] : [select('currency', '币种', currencies, '选择币种')]),
    select('agent', '开户代理', agents, '选择开户代理'),
    select('type', '账户类型', extra?.typeOptions || ['Facebook-企业户', 'Facebook-绿通户', 'Google-海外户', 'Tiktok-企业户', '广告账户类型123'], '选择账户类型'),
    ...(extra?.media ? [select('media', '媒体', mediaOptions, '选择媒体')] : [])
  ];

  const accountColumns = extra => [
    ...(extra?.media ? [{ key: 'media', label: '媒体', width: 110 }] : []),
    { key: 'accountId', label: '广告账户ID', width: 180, sort: true },
    { key: 'accountName', label: '广告账户名称', align: 'left', width: 260 },
    ...(extra?.status === false ? [] : [{ key: 'status', label: '状态', width: 100, format: tag }]),
    ...(extra?.timezone === false ? [] : [{ key: 'timezone', label: '时区', width: 170 }]),
    { key: 'currency', label: '币种', width: 90 },
    { key: 'balance', label: '余额', width: 130, num: true, sort: true, format: extra?.applovinBalance
      ? (value, row) => row?.balanceNote ? `<span title="${esc(row.balanceNote)}">${amount(value)}</span>` : amount(value)
      : amount },
    ...(extra?.applovinBalance ? [
      { key: 'balanceStatus', label: '余额状态', width: 110, format: tag },
      { key: 'balanceUpdatedAt', label: '余额更新时间', width: 180, sort: true }
    ] : []),
    ...(extra?.spend === false ? [] : [
      { key: 'spend', label: '总消耗', width: 110, num: true, sort: true, format: amount },
      { key: 'limit', label: '消耗上限', width: 110, num: true, sort: true, format: amount }
    ]),
    ...(extra?.age === false ? [] : [{ key: 'age', label: '创建天数', width: 110, num: true, sort: true }]),
    { key: 'createdAt', label: '创建时间', width: 170, sort: true },
    ...(extra?.bm ? [
      { key: 'bm', label: '所属BM', align: 'left', width: 160 },
      { key: 'mediaAgent', label: '媒体代理', width: 120 },
      { key: 'ownerId', label: '所有者ID', width: 130 },
      { key: 'blockedReason', label: '被封原因', align: 'left', width: 160 }
    ] : []),
    ...(extra?.mediaAgent ? [{ key: 'mediaAgent', label: '媒体代理', width: 120 }] : []),
    { key: 'agent', label: '开户代理', width: 130 },
    { key: 'type', label: '账户类型', width: 150 },
    { key: 'updatedAt', label: extra?.updatedLabel || '代理更新时间', width: 170, sort: true },
    { key: 'updatedBy', label: '修改人', align: 'left', width: 220, format: person }
  ];

  const accountPage = (media, rows, extra = {}) => ({
    title: '账户管理',
    filters: accountFilters(extra),
    actions: [
      { id: 'upload', label: '上传广告账号', icon: 'upload', primary: true },
      { id: 'modify-agent', label: '修改代理', icon: 'edit', requiresSelection: true },
      { id: 'modify-type', label: '修改账户类型', icon: 'exchange-alt', requiresSelection: true },
      { id: 'custom-fields', label: '自定义字段', icon: 'sliders-h', align: 'right' },
      { id: 'download-template', label: '下载导入模版', icon: 'download', align: 'right' },
      { id: 'export', label: '导出数据', icon: 'download', primary: true, align: 'right' }
    ],
    filterClass: extra.media ? 'cols-5' : 'cols-5',
    selectable: true,
    tableMinWidth: extra.tableMinWidth || 2100,
    opsWidth: 130,
    columns: accountColumns(extra),
    rows,
    modals: {
      '上传广告账号': { title: '上传广告账号', fields: [{ key: 'file', label: '导入文件', placeholder: '选择导入文件' }, { key: 'agent', label: '开户代理', control: 'select', options: agents, placeholder: '选择开户代理' }, { key: 'remark', label: '备注', control: 'textarea', full: true, required: false }] },
      '修改代理': { title: '修改开户代理', fields: [{ key: 'agent', label: '开户代理', control: 'select', options: agents, placeholder: '选择开户代理' }] },
      '修改账户类型': { title: '修改账户类型', fields: [{ key: 'type', label: '账户类型', control: 'select', options: ['Facebook-企业户', 'Facebook-绿通户', 'Google-海外户', 'Tiktok-企业户', '广告账户类型123'], placeholder: '选择账户类型' }] }
    }
  });

  const openingMediaChannels = ['Facebook', 'Google', 'TikTok', 'Snapchat', 'AppLovin', 'Taboola', 'Outbrain', 'X'];
  const openingAccountTypes = ['Facebook-绿通户', 'Facebook-企业户', 'Facebook-三不限', 'Google-海外户', 'TikTok-企业户', 'Snapchat-企业户', 'AppLovin-企业户', '其他媒体账户'];
  const openingCountries = ['全部', '美国', '加拿大', '英国', '法国', '荷兰', '德国', '澳大利亚', '日本', '新加坡', '意大利', '西班牙'];
  const openingCategoryValues = ['健身与运动', '母婴与亲子', '时尚与服装', '户外园艺与 DIY', '玩具与游戏', '宠物用品', '电子产品与智能设备', '美妆与个护', '汽配与工具', '珠宝腕表与配饰', '家居厨房与生活', '口服健康保健与营养', '非口服健康保健与营养', '其他'];
  const openingCategories = ['全部', ...openingCategoryValues];
  const openingCurrencies = ['不限', ...currencies];
  const openingRuleRows = [
    { ruleId: 'OR-FB-001', mediaChannel: 'Facebook', priority: '10', status: '启用', agent: 'Madhouse', accountType: 'Facebook-绿通户', countryMatch: '美国 / 加拿大 / 英国 / 法国 / 荷兰', categoryMatch: '时尚与服装 / 家居厨房与生活 / 美妆与个护', minDailyBudget: '0', maxDailyBudget: '500', dailyBudgetRange: '0 ~ 500 USD', prechargeBasePerAccount: '550.00', currency: 'USD', quoteVersion: 'RULE-20260813-A', updatedAt: '2026-08-13 11:20:18', updatedBy: owners.amLi, remark: '常规品类优先规则，审核时只锁定代理和账户类型。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-FB-002', mediaChannel: 'Facebook', priority: '20', status: '启用', agent: 'Gimc', accountType: 'Facebook-企业户', countryMatch: '美国 / 加拿大 / 英国 / 法国', categoryMatch: '宠物用品 / 家居厨房与生活 / 时尚与服装', minDailyBudget: '0', maxDailyBudget: '800', dailyBudgetRange: '0 ~ 800 USD', prechargeBasePerAccount: '650.00', currency: 'USD', quoteVersion: 'RULE-20260813-B', updatedAt: '2026-08-13 11:18:02', updatedBy: owners.amZhao, remark: '标准企业户规则，适合常规地区和标准品类。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-FB-003', mediaChannel: 'Facebook', priority: '30', status: '启用', agent: 'Rockads', accountType: 'Facebook-三不限', countryMatch: '美国 / 加拿大 / 英国 / 法国 / 德国', categoryMatch: '口服健康保健与营养 / 非口服健康保健与营养 / 其他', minDailyBudget: '', maxDailyBudget: '', dailyBudgetRange: '不限', prechargeBasePerAccount: '900.00', currency: 'USD', quoteVersion: 'RULE-20260813-C', updatedAt: '2026-08-13 11:08:43', updatedBy: owners.bdWang, remark: '高限制品类使用，不向客户端暴露规则明细。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-FB-004', mediaChannel: 'Facebook', priority: '40', status: '启用', agent: 'Panda', accountType: 'Facebook-企业户', countryMatch: '荷兰 / 英国 / 法国', categoryMatch: '美妆与个护 / 时尚与服装 / 家居厨房与生活', minDailyBudget: '0', maxDailyBudget: '300', dailyBudgetRange: '0 ~ 300 USD / EUR', prechargeBasePerAccount: '650.00', currency: 'USD / EUR', quoteVersion: 'RULE-20260813-D', updatedAt: '2026-08-13 10:52:34', updatedBy: owners.bdQian, remark: '低预算欧洲投放兜底规则。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-GG-001', mediaChannel: 'Google', priority: '50', status: '启用', agent: 'Gimc', accountType: 'Google-海外户', countryMatch: '美国 / 英国 / 加拿大', categoryMatch: '全部', minDailyBudget: '', maxDailyBudget: '', dailyBudgetRange: '不限', prechargeBasePerAccount: '500.00', currency: '不限', quoteVersion: 'RULE-20260813-GG', updatedAt: '2026-08-13 10:40:12', updatedBy: owners.amLi, remark: 'Google 开户预留规则，供跨媒体方案评审。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-TT-001', mediaChannel: 'TikTok', priority: '60', status: '启用', agent: 'Madhouse', accountType: 'TikTok-企业户', countryMatch: '美国 / 英国 / 法国', categoryMatch: '时尚与服装 / 美妆与个护', minDailyBudget: '400', maxDailyBudget: '', dailyBudgetRange: '400 以上 USD', prechargeBasePerAccount: '600.00', currency: 'USD', quoteVersion: 'RULE-20260813-TT', updatedAt: '2026-08-13 10:30:51', updatedBy: owners.amZhao, remark: 'TikTok 开户预留规则，供跨媒体方案评审。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-AL-001', mediaChannel: 'AppLovin', priority: '70', status: '启用', agent: 'it-test', accountType: 'AppLovin-企业户', countryMatch: '美国 / 加拿大', categoryMatch: '全部', minDailyBudget: '', maxDailyBudget: '', dailyBudgetRange: '不限', prechargeBasePerAccount: '500.00', currency: 'USD', quoteVersion: 'RULE-20260818-AL', updatedAt: '2026-08-18 10:12:08', updatedBy: owners.amLi, remark: 'AppLovin 开户规则。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-SC-001', mediaChannel: 'Snapchat', priority: '80', status: '启用', agent: 'it-test', accountType: 'Snapchat-企业户', countryMatch: '美国 / 英国', categoryMatch: '全部', minDailyBudget: '', maxDailyBudget: '', dailyBudgetRange: '不限', prechargeBasePerAccount: '400.00', currency: 'USD', quoteVersion: 'RULE-20260818-SC', updatedAt: '2026-08-18 10:08:41', updatedBy: owners.amZhao, remark: 'Snapchat 开户规则。', ops: ['编辑', '复制', '停用', '查看详情'] },
    { ruleId: 'OR-FB-005', mediaChannel: 'Facebook', priority: '90', status: '停用', agent: 'MeetSocial', accountType: 'Facebook-企业户', countryMatch: '全部', categoryMatch: '全部', minDailyBudget: '', maxDailyBudget: '', dailyBudgetRange: '不限', prechargeBasePerAccount: '700.00', currency: 'USD', quoteVersion: 'RULE-20260801-LEGACY', updatedAt: '2026-08-01 18:16:21', updatedBy: owners.amSun, remark: '旧代理规则，已停用，不参与自动报价。', ops: ['编辑', '复制', '启用', '查看详情'] }
  ];
  const openingRuleFields = [
    { key: 'mediaChannel', label: '媒体渠道', control: 'select', options: openingMediaChannels, placeholder: '选择媒体渠道' },
    { key: 'priority', label: '匹配优先级', placeholder: '1-999 的正整数，数值越小越优先', help: '仅用于多条启用规则同时命中时排序；取 1-999 的正整数，不支持小数；数值越小越优先匹配。建议按 10、20、30 间隔维护，便于后续插入新规则。' },
    { key: 'status', label: '状态', control: 'select', options: ['启用', '停用'], placeholder: '选择状态' },
    { key: 'agent', label: '开户代理', control: 'select', options: agents, placeholder: '选择开户代理' },
    { key: 'accountType', label: '账户类型', control: 'select', options: openingAccountTypes, placeholder: '选择账户类型' },
    { key: 'countryMatch', label: '投放国家匹配', control: 'multiselect', options: openingCountries, allOption: '全部', placeholder: '选择投放国家', help: '可多选。选择「全部」表示匹配所有国家，不能和国家选项同时勾选。' },
    { key: 'categoryMatch', label: '品类匹配', control: 'multiselect', options: openingCategories, allOption: '全部', placeholder: '选择品类', help: '可多选。选择「全部」表示匹配所有品类，不能和品类选项同时勾选。' },
    { key: 'dailyBudgetBound', label: '日预算范围', control: 'budget-range', full: true, help: '不限表示不限制日预算。指定金额以上只填下限。准确区间填写如 0 ~ 200。' },
    { key: 'prechargeBasePerAccount', label: '最低首充金额', placeholder: '可填写 0，表示无首充要求', help: '填写每个账户的最低首充金额，可填写 0。报价等于开户费加最低首充乘以账户数。日预算只用于匹配规则，不参与金额计算。开户费为全站一口价，不在规则上配置。同一媒体启用规则的匹配优先级不可重复。' },
    { key: 'currency', label: '币种', control: 'multiselect', options: openingCurrencies, allOption: '不限', placeholder: '选择币种', help: '可多选。选择「不限」表示匹配所有币种，不能和具体币种同时勾选。' },
    { key: 'remark', label: '备注', control: 'textarea', full: true, required: false, placeholder: '仅运营端可见' }
  ];

  const openingFeeConfigPage = {
    title: '开户费用配置',
    filters: [],
    actions: [],
    tableMinWidth: 980,
    opsWidth: 140,
    columns: [
      { key: 'openingFeePerAccount', label: '单账户开户费', width: 170, num: true, format: amountUsd, help: '固定 USD。与广告账户币种无关。允许 0。报价时乘以账户数。' },
      { key: 'prechargePerAccount', label: '单账户最低首充', width: 220, num: true, format: amountFollowAccount, help: '只设数值，币种跟随广告账户。设定 550 时，美元户首充 550 USD，欧元户首充 550 EUR。允许 0。0 表示不创建充值单。报价时乘以账户数。' },
      { key: 'updatedBy', label: '最后修改人', align: 'left', width: 240, format: person },
      { key: 'updatedAt', label: '最后修改时间', width: 170, sort: true },
      { key: 'remark', label: '备注', align: 'left', width: 280, format: text }
    ],
    rows: [
      { openingFeePerAccount: '30.00', prechargePerAccount: '550.00', currency: 'USD', updatedBy: owners.amLi, updatedAt: '2026-09-08 10:20:18', remark: '开户费固定 USD。最低首充数值统一，币种跟随广告账户。审核时仍可改本单金额。', ops: ['修改开户费用'] }
    ],
    footerNote: '开户费固定 USD，与广告账户币种无关。最低首充只设数值，币种跟随广告账户：设定 550 时，美元户首充 550 USD，欧元户首充 550 EUR。',
    modals: {
      '修改开户费用': { type: 'opening-fee-config', title: '修改开户费用' }
    }
  };

  const openingPage = {
    title: '开户管理',
    filters: [
      dateRange('申请时间'),
      input('applyId', '申请ID', '输入申请ID'),
      select('mediaChannel', '媒体渠道', openingMediaChannels, '选择媒体渠道'),
      input('customerId', '客户ID', '输入客户ID'),
      input('merchantId', '商户ID', '输入商户ID'),
      input('customerName', '客户名称', '输入客户名称'),
      multiselect('bd', '当前BD', openingBdOptions, '选择当前BD'),
      multiselect('am', '当前AM', openingAmOptions, '选择当前AM'),
      input('url', '投放URL', '输入投放URL，支持模糊搜索'),
      input('pageLink', 'Page', '输入 Page，支持模糊搜索'),
      input('assetIds', 'BM', '输入 BM名称或 ID，支持模糊搜索'),
      input('adAccountId', '开户结果账户', '输入广告账户ID，支持模糊搜索'),
      select('status', '开户状态', ['待确认账户类型和金额', '待选择代理', '审核不通过', '待客户确认付款', '扣款异常', '已付款待开户', '开户成功', '部分成功', '开户取消'], '选择开户状态'),
      select('paymentStatus', '付款状态', ['未扣款', '待客户确认', '已扣款', '部分扣款失败', '部分退款', '已退款'], '选择付款状态'),
      select('category', '投放品类', openingCategoryValues, '选择投放品类'),
      select('currency', '账户币种', currencies, '选择账户币种'),
      input('bizNote', '当前业务备注', '输入业务备注，支持模糊搜索')
    ],
    actions: [
      { id: 'create', label: '新建开户申请', icon: 'plus', primary: true },
      { id: 'email-preview', label: '邮件原型', icon: 'envelope' },
      { id: 'custom-fields', label: '自定义字段', icon: 'sliders-h', align: 'right' },
      { id: 'export', label: '导出数据', icon: 'download', primary: true, align: 'right' }
    ],
    filterClass: 'cols-5',
    tableMinWidth: 5090,
    opsWidth: 520,
    columns: [
      { key: 'applyId', label: '申请ID', width: 150, sort: true },
      { key: 'customerId', label: '客户ID', width: 100 },
      { key: 'customerName', label: '客户名称', align: 'left', width: 170 },
      { key: 'merchantId', label: '商户ID', width: 110 },
      { key: 'bd', label: '当前BD', align: 'left', width: 180, format: person },
      { key: 'am', label: '当前AM', align: 'left', width: 180, format: person },
      { key: 'mediaChannel', label: '媒体渠道', width: 120 },
      { key: 'applyAt', label: '申请时间', width: 170, sort: true },
      { key: 'status', label: '开户状态', width: 200, format: tag },
      { key: 'paymentStatus', label: '付款状态', width: 120, format: tag },
      { key: 'clientStatus', label: '客户端状态', width: 120, format: clientStatusTag, help: '客户在开户记录看到的状态：处理中、待确认、完成、失败。' },
      { key: 'url', label: 'URL', align: 'left', width: 260, format: urlLink },
      { key: 'pageLink', label: 'Page Link', align: 'left', width: 240, format: urlLink },
      { key: 'country', label: '投放国家', width: 140 },
      { key: 'timezone', label: '时区', width: 250 },
      { key: 'currency', label: '账户币种', width: 110 },
      { key: 'dailyBudget', label: '日预算', width: 110 },
      { key: 'accountCount', label: '账户数', width: 90, num: true },
      { key: 'category', label: '投放品类', width: 130 },
      { key: 'initialQuote', label: '初始报价', width: 120, num: true, format: amount, help: '客户提交时的报价快照。实际扣款小于等于该总额且已同意扣费则可自动扣；高于该总额需客户确认。客户端开户记录不展示。' },
      { key: 'finalQuote', label: '最终报价', width: 120, num: true, format: amount, help: '开户组发出的合计，币种为客户钱包默认币种。' },
      { key: 'quoteVersion', label: '报价版本', width: 130 },
      { key: 'agent', label: '开户代理', width: 120 },
      { key: 'accountType', label: '账户类型', width: 140 },
      { key: 'openingFee', label: '开户费', width: 110, num: true, format: amount, help: '本单开户费合计，等于单账户开户费乘以账户数。' },
      { key: 'precharge', label: '首充充值金额', width: 130, num: true, format: amount, help: '本单首充合计。确认扣款时每个有首充的账户各创建一笔占位充值单。' },
      { key: 'openingFeeRecord', label: '开户费扣费单', align: 'left', width: 260, format: text, help: '开户费按账户计笔，金额大于 0 时每个账户一笔。' },
      { key: 'prechargeRecord', label: '首充充值单', align: 'left', width: 260, format: text, help: '每个有首充的账户一笔。申请 2 个账户且开户费、首充均大于 0 时一共 4 笔。' },
      { key: 'adAccountId', label: '开户结果账户', width: 210, format: accountIdLines, help: '登记开户结果后写入的广告账户 ID。只记 ID，多个换行；未下户或全失败为 -。' },
      { key: 'issuedBy', label: '下户人', align: 'left', width: 220, format: person },
      { key: 'issuedAt', label: '下户时间', width: 170, sort: true },
      { key: 'bizNote', label: '业务备注', align: 'left', width: 240, format: text, help: '运营追加的跟进记录，例如是否收到 Page、OE ID。客户不可见。列表展示最新一条。' },
      { key: 'remark', label: '备注', align: 'left', width: 220, format: text }
    ],
    rows: [
      { applyId: 'AO20260813001', customerId: '102', customerName: 'adstest', merchantId: '1128', mediaChannel: 'Facebook', applyAt: '2026-08-13 10:26:18', status: '待确认账户类型和金额', paymentStatus: '未扣款', url: 'https://www.luminara-home.com\nhttps://www.luminara-home.com/sale', pageLink: '-', assetIds: 'Luminara Home BM / 121212345678901\nLuminara EU BM / 898989765432101', country: '美国', timezone: 'America/Los_Angeles', dailyBudget: '300', currency: 'USD', accountCount: '2', category: '家居厨房与生活', initialQuote: '1160.00', initialWalletTotal: '1160.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '-', quoteVersion: 'Q-20260813-001', agent: '-', accountType: '-', openingFee: '-', precharge: '-', openingFeeRecord: '-', prechargeRecord: '-', accountInfo: '-', adAccountId: '-', issuedBy: '-', issuedAt: '-', bizNote: '客户未提交 Page，已私下催要', bizNotes: [{ at: '2026-08-13 11:02:18', by: owners.amLi, text: '客户未提交 Page，已私下催要' }], serviceRate: '-', preTaxRate: '-', remark: '弹窗快照 1160.00 USD（30×2 + 550×2）；等待确认账户类型和金额', ops: ['确认账户类型', '查看详情'] },
      { applyId: 'AO20260822001', customerId: '4901', customerName: '新客首次开户', merchantId: '19901', mediaChannel: 'Facebook', applyAt: '2026-08-22 09:12:08', status: '待选择代理', paymentStatus: '未扣款', url: 'https://www.first-open-home.com', assetIds: 'First Open BM / 121212345678901', country: '美国', timezone: 'America/Los_Angeles', dailyBudget: '300', currency: 'USD', accountCount: '1', category: '家居厨房与生活', initialQuote: '580.00', initialWalletTotal: '580.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '-', quoteVersion: 'Q-20260822-001', agent: '-', accountType: 'Facebook-企业户', openingFee: '30.00', precharge: '550.00', openingFeeRecord: '-', prechargeRecord: '-', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: 'BD 已确认账户类型，金额未改；等待开户组选择代理', ops: ['选择代理', '查看详情'] },
      { applyId: 'AO20260814001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', mediaChannel: 'TikTok', applyAt: '2026-08-14 09:20:11', status: '待确认账户类型和金额', paymentStatus: '未扣款', url: 'https://www.furora-style.com', assetIds: '7012345678901234567', country: '美国', timezone: 'America/Los_Angeles', dailyBudget: '180', currency: 'USD', accountCount: '1', category: '时尚与服装', initialQuote: '580.00', initialWalletTotal: '580.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '-', quoteVersion: 'Q-20260814-001', agent: '-', accountType: '-', openingFee: '-', precharge: '-', openingFeeRecord: '-', prechargeRecord: '-', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: 'TikTok 开户申请，弹窗快照按全局价计算', ops: ['确认账户类型', '查看详情'] },
      { applyId: 'AO20260812008', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', mediaChannel: 'Facebook', applyAt: '2026-08-12 16:42:09', status: '待客户确认付款', paymentStatus: '待客户确认', url: 'https://www.breeze-pet.co', assetIds: 'Breeze Pet BM / 121212345678901', country: '美国', timezone: 'America/New_York', dailyBudget: '500', currency: 'USD', accountCount: '3', category: '宠物用品', initialQuote: '1740.00', initialWalletTotal: '1740.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '1800.00', quoteVersion: 'Q-20260812-008-v2', agent: 'Gimc', accountType: 'Facebook-企业户', openingFee: '150.00', precharge: '1650.00', openingFeeRecord: '客户付款后生成', prechargeRecord: '客户付款后生成占位充值单', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: 'BD 提高了单账户金额，实际扣款 1,800.00 高于报价 1,740.00，已邮件通知客户确认付款', ops: ['查看详情', '取消开户', '重开审核'] },
      { applyId: 'AO20260812002', customerId: '2688', customerName: '测试用户_1777106273', merchantId: '11894', mediaChannel: 'Facebook', applyAt: '2026-08-12 11:08:42', status: '已付款待开户', paymentStatus: '已扣款', url: 'https://www.furora-style.com', pageLink: 'https://www.facebook.com/furorastyle\nhttps://www.facebook.com/furorastyle.uk', assetIds: 'Furora Style BM / 121212345678901\nFurora UK BM / 898989765432101', country: '英国', timezone: 'Europe/London', dailyBudget: '200', currency: 'USD', accountCount: '2', category: '时尚与服装', initialQuote: '1160.00', initialWalletTotal: '1160.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '1160.00', quoteVersion: 'Q-20260812-002', agent: 'Madhouse', accountType: 'Facebook-绿通户', openingFee: '60.00', precharge: '1100.00', openingFeeRecord: 'FEE-AO20260812002-01 / FEE-AO20260812002-02', prechargeRecord: 'AD-OPEN-AO20260812002-01 待绑定账户 / AD-OPEN-AO20260812002-02 待绑定账户', accountInfo: '-', adAccountId: '-', issuedBy: '-', issuedAt: '-', bizNote: '已收到客户 Page，待提交 OE', bizNotes: [{ at: '2026-08-12 15:20:11', by: owners.amLi, text: '已收到客户 Page：https://www.facebook.com/furorastyle' }, { at: '2026-08-12 15:26:40', by: owners.amLi, text: '已收到客户 Page，待提交 OE' }], serviceRate: '-', preTaxRate: '-', remark: '申请 2 个账户，扣 4 笔：2 笔开户费加 2 笔首充均已成功', ops: ['登记开户结果', '查看详情', '取消开户'] },
      { applyId: 'AO20260811005', customerId: '2658', customerName: '测试何', merchantId: '13328', mediaChannel: 'Facebook', applyAt: '2026-08-11 09:33:21', status: '开户成功', paymentStatus: '已扣款', url: 'https://www.oliva-amsterdam.nl', pageLink: 'https://www.facebook.com/olivaamsterdam', assetIds: 'Oliva Amsterdam BM / 121212345678901', country: '荷兰', timezone: 'Europe/Amsterdam', dailyBudget: '150', currency: 'EUR', accountCount: '1', category: '美妆与个护', initialQuote: '627.83', initialWalletTotal: '627.83', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '627.83', quoteVersion: 'Q-20260811-005', agent: 'Panda', accountType: 'Facebook-企业户', openingFee: '30.00', precharge: '550.00', openingFeeRecord: 'FEE-AO20260811005-01', prechargeRecord: 'AD-OPEN-AO20260811005-01 已绑定并充值', accountInfo: '1002116215352952', adAccountId: '1002116215352952', issuedBy: owners.amLi, issuedAt: '2026-08-13 11:20:00', bizNote: 'OE 已提交，OE ID：184920331', bizNotes: [{ at: '2026-08-11 10:12:08', by: owners.amLi, text: '已收到客户 Page：https://www.facebook.com/olivaamsterdam' }, { at: '2026-08-11 10:40:22', by: owners.amLi, text: 'OE 已提交，OE ID：184920331' }], serviceRate: '3.00%', preTaxRate: '0.00%', remark: '已写入服务费率 3%、预收税费费率 0%，充值单已回填账户 ID 和费率，已发送下户通知邮件', ops: ['查看详情'] },
      { applyId: 'AO20260814002', customerId: '102', customerName: 'adstest', merchantId: '1128', mediaChannel: 'Google', applyAt: '2026-08-14 10:05:44', status: '已付款待开户', paymentStatus: '已扣款', url: 'https://www.luminara-home.com', assetIds: '123-456-7890\n987-654-3210', country: '英国', timezone: 'Europe/London', dailyBudget: '220', currency: 'USD', accountCount: '1', category: '家居厨房与生活', initialQuote: '580.00', initialWalletTotal: '580.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '580.00', quoteVersion: 'Q-20260814-002', agent: 'Gimc', accountType: 'Google-海外户', openingFee: '30.00', precharge: '550.00', openingFeeRecord: 'FEE-AO20260814002-01', prechargeRecord: 'AD-OPEN-AO20260814002-01 待绑定账户', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: '实际扣款未超过报价，已按同意扣费自动扣款，等待登记开户结果', ops: ['登记开户结果', '查看详情', '取消开户'] },
      { applyId: 'AO20260813020', customerId: '2853', customerName: '-', merchantId: '12059', mediaChannel: 'AppLovin', applyAt: '2026-08-13 15:18:02', status: '部分成功', paymentStatus: '部分退款', url: 'https://www.luminara-home.com', country: '美国', timezone: 'America/Los_Angeles', dailyBudget: '400', currency: 'USD', accountCount: '2', category: '家居厨房与生活', initialQuote: '1160.00', finalQuote: '1160.00', quoteVersion: 'Q-20260813-020', agent: 'it-test', accountType: 'AppLovin-企业户', openingFee: '60.00', precharge: '1100.00', openingFeeRecord: 'FEE-AO20260813020-01 / FEE-AO20260813020-02 已回退', prechargeRecord: 'AD-OPEN-AO20260813020-01 已充值 / 02 已退款', accountInfo: '1983200478', adAccountId: '1983200478', issuedBy: owners.amZhao, issuedAt: '2026-08-14 09:40:12', pageLink: '-', bizNote: '1 户已下，失败户已退款', bizNotes: [{ at: '2026-08-14 09:40:12', by: owners.amZhao, text: '1 户已下，失败户已退款' }], serviceRate: '3.00%', preTaxRate: '0.00%', remark: '部分成功：1 成功 1 失败；失败账户已退该账户开户费和首充；已向客户发送成功账户的下户通知邮件', ops: ['查看详情'] },
      { applyId: 'AO20260810003', customerId: '4770', customerName: '-', merchantId: '17794', mediaChannel: 'Facebook', applyAt: '2026-08-10 14:12:37', status: '开户取消', paymentStatus: '已退款', url: 'https://www.example-health-supplement.com', assetIds: 'Health Supplement BM / 121212345678901', country: '美国', timezone: 'America/Chicago', dailyBudget: '250', currency: 'USD', accountCount: '1', category: '口服健康保健与营养', initialQuote: '580.00', finalQuote: '580.00', quoteVersion: 'Q-20260810-003', agent: 'Rockads', accountType: 'Facebook-企业户', openingFee: '30.00', precharge: '550.00', openingFeeRecord: 'FEE-AO20260810003-01 已回退', prechargeRecord: 'AD-OPEN-AO20260810003-01 失败退款', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: '付款后取消，已退该账户开户费和首充', ops: ['查看详情'] },
      { applyId: 'AO20260822003', customerId: '4901', customerName: '新客首次开户', merchantId: '19901', mediaChannel: 'Facebook', applyAt: '2026-08-22 16:08:11', status: '扣款异常', paymentStatus: '部分扣款失败', url: 'https://www.first-open-home.com', assetIds: 'First Open BM / 121212345678901', country: '美国', timezone: 'America/Los_Angeles', dailyBudget: '300', currency: 'USD', accountCount: '2', category: '家居厨房与生活', initialQuote: '1160.00', initialWalletTotal: '1160.00', walletCurrency: 'USD', paymentAuth: '已同意不超过报价时自动扣款', finalQuote: '1160.00', quoteVersion: 'Q-20260822-003', agent: 'Madhouse', accountType: 'Facebook-绿通户', openingFee: '60.00', precharge: '1100.00', openingFeeRecord: 'FEE-AO20260822003-01 / FEE-AO20260822003-02', prechargeRecord: 'AD-OPEN-AO20260822003-01 待绑定账户 / AD-OPEN-AO20260822003-02 扣款失败待重试', accountInfo: '-', serviceRate: '-', preTaxRate: '-', remark: '2 笔开户费和账户 1 首充已成功，账户 2 首充失败。可重试失败侧', ops: ['重试扣款', '查看详情', '取消开户'] }
    ],
    modals: {
      '新建开户申请': { type: 'opening-apply-create', title: '新建开户申请' },
      '业务备注': { type: 'opening-biz-note', title: '业务备注' },
      '邮件原型': { type: 'opening-email-preview', title: '开户邮件原型' },
      '确认账户类型': { type: 'opening-bd-confirm', title: '确认账户类型' },
      '选择代理': { type: 'opening-select-agent', title: '选择代理' },
      '登记开户结果': { type: 'opening-result', title: '登记开户结果' },
      '开户成功': { type: 'opening-result', title: '登记开户结果' },
      '开户失败': { type: 'opening-result', title: '登记开户结果' },
      '取消开户': { type: 'opening-cancel', title: '取消开户' },
      '重开审核': { type: 'opening-reopen', title: '重开审核' }
    }
  };

  openingPage.rows.forEach(row => {
    if (!('pageLink' in row)) row.pageLink = '-';
    if (!('assetIds' in row)) row.assetIds = '-';
    if (!('adAccountId' in row)) row.adAccountId = '-';
    if (!('issuedBy' in row)) row.issuedBy = '-';
    if (!('issuedAt' in row)) row.issuedAt = '-';
    if (!('bizNote' in row)) row.bizNote = '-';
    const currentOwner = openingCurrentOwners[row.customerId] || { bd: '-', am: '-' };
    row.bd = currentOwner.bd;
    row.am = currentOwner.am;
    // 开户结果账户只存广告账户 ID；多 ID 换行。与历史 accountInfo 长文案脱钩。
    if (row.adAccountId && row.adAccountId !== '-') row.accountInfo = row.adAccountId;
    else if (!('accountInfo' in row) || row.accountInfo == null) row.accountInfo = '-';
    if (!Array.isArray(row.bizNotes)) row.bizNotes = row.bizNote && row.bizNote !== '-' ? [{ at: row.applyAt, by: '-', text: row.bizNote }] : [];
    if (row.timezone) row.timezone = openingTimezoneLabel(row.timezone);
  });

  const assignColumns = media => [
    ...(media ? [{ key: 'media', label: '媒体', width: 110 }] : []),
    { key: 'customerId', label: '客户ID', width: 100 },
    { key: 'merchantId', label: '商户ID', width: 110 },
    { key: 'customerName', label: '客户名称', align: 'left', width: 190 },
    { key: 'bd', label: 'BD', align: 'left', width: 220, format: person },
    { key: 'am', label: 'AM', align: 'left', width: 220, format: person },
    { key: 'accountId', label: '广告账户ID', width: 180, sort: true },
    { key: 'accountName', label: '广告账户名称', align: 'left', width: 260 },
    { key: 'accountStatus', label: '广告账户状态', width: 130, format: tag },
    { key: 'currency', label: '广告账户币种', width: 120 },
    { key: 'balance', label: '广告账户余额', width: 130, num: true, sort: true, format: amount },
    { key: 'agent', label: '开户代理', width: 130 },
    { key: 'type', label: '账户类型', width: 150 },
    { key: 'boundAt', label: '绑定时间', width: 170, sort: true },
    { key: 'operator', label: '操作人', align: 'left', width: 240, format: person }
  ];

  const actionCustomers = [
    {
      id: '102',
      name: 'adstest',
      merchantId: '1128',
      bd: owners.bdZhang,
      am: owners.amLi,
      accounts: [
        { id: '907805824316408', name: 'MX-B-08-729', status: '可用', reason: '-', currency: 'USD', balance: '1,260.50', spend2d: '0.00', spendStatus: '无消耗', agent: 'Madhouse', type: 'Facebook-三不限' },
        { id: '424547613979954', name: 'MX-B-12-553', status: '可用', reason: '-', currency: 'USD', balance: '860.00', spend2d: '45.20', spendStatus: '有消耗', agent: 'Madhouse', type: 'Facebook-三不限' },
        { id: '528938479967182', name: 'MX-B-12-768', status: '可用', reason: '-', currency: 'USD', balance: '312.75', spend2d: '-', spendStatus: '查不到', agent: 'Madhouse', type: 'Facebook-三不限' },
        { id: '6413944798708812', name: 'HQ-W-08-10', status: '不可用', reason: '无账户类型', currency: 'USD', balance: '0', spend2d: '0.00', spendStatus: '无消耗', agent: 'Wezonet', type: '-' }
      ]
    },
    {
      id: '3472',
      name: 'test金额变动',
      merchantId: '14229',
      bd: owners.bdWang,
      am: owners.amZhao,
      accounts: [
        { id: '1292368695505904', name: 'MX-G-12-620', status: '可用', reason: '-', currency: 'USD', balance: '520.00', spend2d: '0.00', spendStatus: '无消耗', agent: 'Gimc', type: 'Facebook-三不限' },
        { id: '1446318376445043', name: 'IT - TEST -M', status: '可用', reason: '-', currency: 'USD', balance: '120.00', spend2d: '13.50', spendStatus: '有消耗', agent: 'Gimc', type: 'Facebook-企业户' },
        { id: '1349733090150935', name: 'IT - TEST -2M', status: '可用', reason: '-', currency: 'USD', balance: '0.01', spend2d: '-', spendStatus: '查不到', agent: 'Gimc', type: 'Facebook-企业户' }
      ]
    }
  ];

  const assignPage = (media, rows, pendingAdjustments = []) => ({
    title: '账户分配',
    pendingAdjustments,
    tabs: [
      {
        id: 'current',
        label: '当前分配',
        filters: [
          { key: 'date', label: '分配日期', type: 'date', placeholder: '开始日期' },
          input('customerId', '客户ID', '输入客户ID'),
          input('merchantId', '商户ID', '输入商户ID'),
          input('customerName', '客户名称', '输入客户名称'),
          select('bd', 'BD', Object.values(owners).filter(v => v.startsWith('张') || v.startsWith('王') || v.startsWith('钱')), '选择BD'),
          select('am', 'AM', Object.values(owners).filter(v => v.startsWith('李') || v.startsWith('赵') || v.startsWith('孙')), '选择AM'),
          input('accountId', '广告账户ID', '输入广告账户ID'),
          input('accountName', '广告账户名称', '输入广告账户名称'),
          select('accountStatus', '广告账户状态', statusOptions, '选择广告账户状态'),
          ...(media ? [select('media', '媒体', mediaOptions, '选择媒体')] : [])
        ],
        actions: [
          { id: 'batch-unbind', label: '批量解除', icon: 'unlink', requiresSelection: true },
          { id: 'assign', label: '分配账户', icon: 'plus', primary: true },
          { id: 'custom-fields', label: '自定义字段', icon: 'sliders-h', align: 'right' },
          { id: 'export', label: '导出数据', icon: 'download', primary: true, align: 'right' }
        ],
        filterClass: 'cols-5',
        tableMinWidth: media ? 2250 : 2140,
        selectable: true,
        hideOperation: true,
        columns: assignColumns(media),
        rows,
        modals: {
          '批量解除': { type: 'confirm-remove-selected', title: '确定将选择的账户批量解除绑定吗?（账户个数:{{count}}）', copy: '<span class="danger-copy">将解除所有选中的客户和广告账户关系</span>', danger: false },
          '分配账户': { type: 'assign-account', title: '分配账户', customers: actionCustomers }
        }
      },
      {
        id: 'log',
        label: '分配日志',
        filters: [input('accountId', '广告账户ID', '输入广告账户ID'), input('customerName', '客户名称', '输入客户名称')],
        tableMinWidth: 1200,
        hideOperation: true,
        columns: [
          ...(media ? [{ key: 'media', label: '媒体', width: 110 }] : []),
          { key: 'accountId', label: '广告账户ID', width: 180 },
          { key: 'accountName', label: '广告账户名称', align: 'left', width: 240 },
          { key: 'customerName', label: '客户名称', align: 'left', width: 190 },
          { key: 'type', label: '操作类型', width: 120 },
          { key: 'operator', label: '操作人', align: 'left', width: 240, format: person },
          { key: 'time', label: '操作时间', width: 170 }
        ],
        rows: rows.map((row, index) => ({ ...row, type: index % 2 ? '解除' : '分配', time: row.boundAt }))
      }
    ]
  });

  const orderFilters = (kind, media) => [
    dateRange('提交时间'),
    input('orderId', `${kind}ID`, kind === '充值' || kind === '清零' ? '输入充值ID' : '输入充值ID'),
    input('accountId', '广告账户ID', '输入广告账户ID'),
    input('accountName', '广告账户名称', '输入广告账户名称'),
    select('bindCard', '是否绑卡户', yesNo, '选择是否绑卡户'),
    input('merchantIds', '商户ID内容 展开', '粘贴商户ID，一行一个，或使用空格/逗号分隔'),
    input('customerId', '客户ID', '输入客户ID'),
    input('customerName', '客户名称', '输入客户名称'),
    input('agent', '一代', '输入一代'),
    select('status', '状态', orderStatusOptions(kind), '选择状态'),
    ...(media ? [select('media', '媒体', mediaOptions, '选择媒体')] : [])
  ];

  const orderColumns = (kind, media, options = {}) => [
    ...(media ? [{ key: 'media', label: '媒体', width: 110 }] : []),
    { key: 'orderId', label: `${kind}ID`, width: 230, sort: true },
    { key: 'customerId', label: '客户ID', width: 100 },
    { key: 'customerName', label: '客户名称', align: 'left', width: 180 },
    { key: 'merchantId', label: '商户ID', width: 110 },
    { key: 'submitter', label: '提交人', align: 'left', width: 220, format: person },
    { key: 'source', label: '来源', width: 110, format: sourceTag },
    { key: 'submittedAt', label: '提交时间', width: 170, sort: true },
    { key: 'accountId', label: '广告账户ID', width: 190, sort: true },
    { key: 'accountName', label: '广告账户名称', align: 'left', width: 240 },
    { key: 'bindCard', label: '是否绑卡户', width: 110, format: tag },
    { key: kind === '充值' ? 'card' : 'cardSnapshot', label: kind === '充值' ? '使用卡' : '使用卡(快照)', align: 'left', width: 190, format: text },
    { key: 'currency', label: '账户币种', width: 100 },
    { key: 'agent', label: '一代', width: 120 },
    { key: 'amount', label: `${kind}金额`, width: 120, num: true, sort: true, format: amount },
    ...(kind === '充值' ? [
      ...(options.preTax === false ? [] : [
        { key: 'preTaxRate', label: '预收税率', width: 110 },
        { key: 'preTaxFee', label: '预收税费', width: 110, num: true, format: amount }
      ]),
      { key: 'accountFeeRate', label: '账户服务费率', width: 130 },
      { key: 'agentFeeRate', label: '代理服务费率', width: 130 },
      { key: 'totalFee', label: '总服务费用', width: 120, num: true, format: amount },
      { key: 'companyFee', label: '我司服务费用', width: 130, num: true, format: amount },
      { key: 'agentFee', label: '代理服务费用', width: 130, num: true, format: amount },
      { key: 'actualAmount', label: '实际充值金额', width: 130, num: true, format: amount },
      { key: 'walletCurrency', label: '钱包币种', width: 100 },
      { key: 'walletAmount', label: '钱包扣款', width: 120, num: true, format: amount }
    ] : kind === '减款' ? [
      { key: 'actualAmount', label: '实际减款金额', width: 130, num: true, format: amount },
      { key: 'walletCurrency', label: '钱包币种', width: 100 },
      { key: 'walletAmount', label: '增加金额', width: 120, num: true, format: amount }
    ] : [
      { key: 'cBalance', label: '蓝标的清零金额', width: 140, num: true, format: amount, help: '蓝标回包中的清零金额。仅蓝标清零有值。' },
      { key: 'clearRefundAmount', label: '蓝标退回我司钱包的金额', width: 190, num: true, format: amount, help: '蓝标退回我司钱包的金额。仅蓝标清零有值。' },
      { key: 'walletCurrency', label: '钱包币种', width: 100 },
      { key: 'walletAmount', label: '增加金额', width: 120, num: true, format: amount }
    ]),
    { key: 'status', label: '状态', width: kind === '清零' ? 140 : 120, format: tag },
    ...(kind === '充值' ? [] : [
      { key: 'approvalStage', label: '审批进度', width: 160 },
      { key: 'processor', label: '处理人', width: 120, format: person }
    ]),
    { key: 'completedAt', label: '完成时间', width: 170, sort: true },
    ...(kind === '清零' ? [{ key: 'actualDate', label: '上传数据实际发生日期', width: 180 }] : []),
    { key: 'remark', label: '备注', align: 'left', width: 260, format: text }
  ];

  const orderPage = (kind, rows, media = false, options = {}) => ({
    title: `账户${kind}`,
    filters: orderFilters(kind, media),
    actions: [
      ...(kind === '清零' ? [{ id: 'fill-clear', label: '补充清零数据', icon: 'upload' }, { id: 'fail-clear', label: '处理失败', icon: 'times-circle', requiresSelection: true }] : [{ id: 'manual', label: '人工处理', icon: 'user-check', requiresSelection: true }]),
      { id: 'create', label: `发起${kind}`, icon: 'plus', primary: true, danger: kind !== '充值' },
      ...(kind === '清零' ? [{ id: 'download-template', label: '下载清零数据模版', icon: 'download', align: 'right' }] : []),
      { id: 'custom-fields', label: '自定义字段', icon: 'sliders-h', align: 'right' },
      { id: 'export', label: '导出数据', icon: 'download', primary: true, align: 'right' }
    ],
    filterClass: 'cols-5',
    selectable: true,
    tableMinWidth: kind === '充值' ? (media ? 3410 : 3310) : kind === '减款' ? 2840 : (media ? 3460 : 3360),
    opsWidth: kind === '充值' ? 180 : 280,
    columns: orderColumns(kind, media, options),
    rows,
    footerNote: kind === '充值'
      ? '已对接 API 的代理：充值发起满 1 小时仍未完成时，向「待人工处理」同一飞书群发超时提醒；充值状态不自动变更。'
      : kind === '清零'
      ? '蓝标清零：两金额一致才自动完成并入账；不一致或单字段超 48 小时进「待人工处理」，点「处理成功」录入实际清零金额且不超过两个参考值中的较大值。进入该状态发飞书（与现网待人工处理同群）。无 API 单仍须截图后交飞书，通过前不加钱包。'
      : '无 API 人工成功入账：先填金额和截图，系统比对后交飞书复审；≥5000 USD 或倍率 ≥ 2 再终审。通过前不加钱包。处理成功不可批量。',
    modals: {
      [`发起${kind}`]: kind === '充值'
        ? {
            type: 'recharge-request',
            title: `发起${kind}`,
            customers: [
              {
                id: '102',
                name: 'adstest',
                merchantId: '1128',
                balance: '788,512.92 USD',
                accounts: [
                  { id: '1566924120712203', name: 'HQ-W-12-13', currency: 'USD', balance: '0.01', serviceRate: 3, preTaxRate: 0, verifyStatus: '待验卡', cardId: 'c_2dsw82249hx2s', cardLabel: 'c_2dsw82249hx2s(0751)｜待验卡｜可用 519.00 USD', otherCards: '其他关联卡：1. c_6b4m32v9ab21(1288)｜未申请｜可用 258.00 USD；2. c_frz81n2a00kq(9910)｜冻结｜可用 40.00 USD', gateReason: '使用卡待验卡，请先去媒体完成验证并回系统标记媒体已验证' },
                  { id: '856275879259933', name: 'MX-B-07-01', currency: 'USD', balance: '24,114.05', serviceRate: 3, preTaxRate: 5, verifyStatus: '已验卡(未回收)', cardId: 'c_3bpoltc2u7sf1', cardLabel: 'c_3bpoltc2u7sf1(7209)｜已验卡(未回收)｜可用 498.00 USD', otherCards: '其他关联卡：1. c_w9x8y7z6v5u4t3(5678)｜已回收｜可用 200.00 USD' },
                  { id: '705119845658146', name: 'TL-B-12-1446', currency: 'USD', balance: '0.01', serviceRate: 3, preTaxRate: 0, verifyStatus: '审批中', cardId: 'c_pending_2219', cardLabel: 'c_pending_2219(2219)｜审批中｜可用 1.00 USD', otherCards: '其他关联卡：无', gateReason: '使用卡验卡抬额审批中，审批通过并标记媒体已验证后才能充值' },
                  { id: '605576992524550', name: 'IT-TEST-2', currency: 'USD', balance: '0.01', serviceRate: 3, preTaxRate: 0 },
                  { id: '804080292207941', name: 'IT-TEST-W', currency: 'USD', balance: '150', serviceRate: 3, preTaxRate: 0 },
                  { id: '740223789120937', name: '#4494 - altairlabs 32 - PP - RHKA', currency: 'USD', balance: '0', serviceRate: 3, preTaxRate: 0 },
                  { id: '121', name: 'test1234', currency: 'EUR', balance: '-', serviceRate: 3, preTaxRate: 0 }
                ]
              },
              {
                id: '3472',
                name: 'test金额变动',
                merchantId: '14229',
                balance: '52,860.00 USD',
                accounts: [
                  { id: '238401982', name: 'AT-Prospecting', currency: 'USD', balance: '1,200.00', serviceRate: 3, preTaxRate: 5, taxMode: '预付税费' },
                  { id: '660088221', name: 'DE-Postpay', currency: 'USD', balance: '640.00', serviceRate: 3, preTaxRate: 5, taxMode: '后付税费' },
                  { id: '1292368695505904', name: 'MX-G-12-620', currency: 'USD', balance: '0.00', serviceRate: 3, preTaxRate: 5, verifyStatus: '已验卡(未回收)', cardId: 'c_3bpoltc2u7sf1', cardLabel: 'c_3bpoltc2u7sf1(7209)｜已验卡(未回收)｜可用 498.00 USD', otherCards: '其他关联卡：1. c_w9x8y7z6v5u4t3(5678)｜已回收｜可用 200.00 USD' },
                  { id: '1446318376445043', name: 'IT - TEST -M', currency: 'USD', balance: '120.00', serviceRate: 3, preTaxRate: 0, verifyStatus: '待验卡', cardId: 'c_pending_media_1446', cardLabel: 'c_pending_media_1446(1446)｜待验卡｜可用 20.00 USD', otherCards: '其他关联卡：无', gateReason: '使用卡待验卡，需先去媒体并标记媒体已验证' },
                  { id: '1349733090150935', name: 'IT - TEST -2M', currency: 'USD', balance: '0.01', serviceRate: 3, preTaxRate: 0 }
                ]
              }
            ]
          }
        : { type: 'account-adjustment', kind, title: `发起${kind}`, customers: options.clearUnknownBalance && kind === '清零' ? actionCustomers.map(customer => ({ ...customer, accounts: customer.accounts.map(account => ({ ...account, balance: '-' })) })) : actionCustomers },
      '人工处理': { title: '人工处理', fields: [{ key: 'result', label: '处理结果', control: 'select', options: ['成功', '失败', '取消'], placeholder: '选择处理结果' }, { key: 'remark', label: '处理备注', control: 'textarea', full: true }] },
      '处理失败': { type: 'confirm-mark-failed', title: '确认将选中的清零工单处理失败吗？', copy: '<span class="danger-copy">选中的清零工单状态将更新为失败。</span>', danger: true },
      '补充清零数据': { title: '补充清零数据', fields: [{ key: 'file', label: '清零数据文件', placeholder: '选择清零数据文件' }, { key: 'actualDate', label: '实际发生日期', placeholder: '请选择日期' }] }
    }
  });

  const feeApi = () => window.BESTADS_SERVICE_FEE;
  const feePage = (rows, media = false, title = '服务费配置', accountPool = []) => ({
    title,
    filters: [
      select('agent', '代理', agents, '选择代理'),
      input('accountId', '广告账户ID', '输入广告账户ID'),
      input('accountName', '广告账户名称', '输入广告账户名称'),
      select('status', '状态', ['启用', '停用'], '选择状态'),
      ...(media ? [select('media', '媒体', mediaOptions, '选择媒体')] : [])
    ],
    actions: [
      { id: 'create', label: '新增配置', icon: 'plus', primary: true },
      { id: 'batch-status', label: '批量修改状态', icon: 'toggle-on' },
      { id: 'batch-fee', label: '批量修改服务费', icon: 'percent', requiresSelection: true },
      { id: 'export', label: '导出数据', icon: 'download', primary: true, align: 'right' }
    ],
    filterClass: 'cols-5',
    selectable: true,
    tableMinWidth: media ? 1880 : 1770,
    opsWidth: 100,
    columns: [
      ...(media ? [{ key: 'media', label: '媒体', width: 110 }] : []),
      { key: 'accountId', label: '广告账户ID', width: 190, sort: true },
      { key: 'accountName', label: '广告账户名称', align: 'left', width: 260 },
      { key: 'accountFee', label: '账户服务费', width: 120 },
      { key: 'status', label: '状态', width: 100, format: tag },
      { key: 'updatedAt', label: '最后修改时间', width: 170, sort: true },
      { key: 'updatedBy', label: '最后修改人', align: 'left', width: 240, format: person },
      { key: 'agent', label: '代理', width: 130 },
      { key: 'agentFee', label: '代理服务费', width: 120, format: (value, row) => feeApi()?.agentFeeCell(row) || esc(asText(value)), help: '取广告账户开户代理在代理管理中配置的服务费率。' },
      { key: 'agentFeeStatus', label: '代理服务费状态', width: 150, format: (_value, row) => feeApi()?.agentStatusCell(row) || '-', help: '代理管理中该代理服务费的启用状态。停用或未匹配代理时，服务费差额按 0% 计算。' },
      { key: 'feeSpread', label: '服务费差额', width: 120, format: (_value, row) => feeApi()?.spreadCell(row) || '-', help: '账户服务费 − 代理服务费，按当前代理服务费实时计算。只反映服务费，不含返点。' },
      { key: 'feeVerdict', label: '服务费结论', width: 110, format: (_value, row) => feeApi()?.verdictCell(row) || '-', help: '服务费差额大于 0 为赚取，等于 0 为持平，小于 0 为让利。' }
    ],
    rows,
    accountPool,
    modals: {
      '批量修改状态': { title: '批量修改状态', fields: [{ key: 'status', label: '状态', control: 'select', options: ['启用', '停用'], placeholder: '选择状态' }] }
    }
  });

  const fbAccounts = [
    { accountId: '1261856769024844', accountName: 'maindanslapatte 11-GX', status: '活跃', timezone: 'Europe/Paris', currency: 'USD', balance: '0', spend: '0.01', limit: '0.01', age: '0', createdAt: '2025-09-25 11:39:38', bm: '-', mediaAgent: '-', ownerId: '-', blockedReason: '-', agent: 'Panda', type: 'Facebook-绿通户', updatedAt: '2026-08-09 08:15:27', updatedBy: '-', ops: ['修改账户名'] },
    { accountId: '1473325683817354', accountName: 'christcomic 1-X', status: '活跃', timezone: 'America/New_York', currency: 'USD', balance: '0.01', spend: '0', limit: '0.01', age: '0', createdAt: '2025-09-25 11:39:38', bm: '-', mediaAgent: '-', ownerId: '-', blockedReason: '-', agent: 'Panda', type: 'Facebook-企业户', updatedAt: '2026-08-09 08:15:27', updatedBy: '-', ops: ['修改账户名'] },
    { accountId: '1114009740245750', accountName: 'noire-london 1-X', status: '活跃', timezone: 'Europe/London', currency: 'USD', balance: '0', spend: '16,420.01', limit: '16,420.01', age: '0', createdAt: '2025-09-25 11:39:38', bm: '-', mediaAgent: '-', ownerId: '-', blockedReason: '-', agent: 'Panda', type: 'Facebook-企业户', updatedAt: '2026-08-09 08:15:27', updatedBy: '-', ops: ['修改账户名'] }
  ];
  const ggAccounts = [
    { accountId: '8200635496', accountName: 'MX-W-GG-11-05', status: '停用', timezone: 'Europe/London', currency: 'USD', balance: '0', spend: '0', limit: '0', age: '0', createdAt: '2026-01-05 15:17:29', agent: 'Wezonet', type: '-', updatedAt: '2026-08-09 08:22:08', updatedBy: '-', ops: ['修改账户名'] },
    { accountId: '8160606825', accountName: 'MUXUE GG 10', status: '停用', timezone: 'America/Anchorage', currency: 'USD', balance: '0', spend: '0', limit: '0', age: '0', createdAt: '2026-01-05 15:17:29', agent: 'Wezonet', type: '-', updatedAt: '2026-08-09 08:22:08', updatedBy: '-', ops: ['修改账户名'] },
    { accountId: '2106297452', accountName: 'MUXUE GG 06', status: '停用', timezone: 'America/Anchorage', currency: 'USD', balance: '92.56', spend: '0', limit: '0', age: '0', createdAt: '2026-01-05 15:17:29', agent: 'Wezonet', type: '-', updatedAt: '2026-08-09 08:22:08', updatedBy: '-', ops: ['修改账户名'] }
  ];
  const ttAccounts = [
    { accountId: '7431074123113365521', accountName: 'HBXY-GG-TT-Amsterdam-05', status: '停用', timezone: 'Europe/Amsterdam', currency: 'USD', balance: '99.49', age: '0', createdAt: '2025-08-09 14:51:14', mediaAgent: '-', agent: 'Gimc', type: 'Tiktok-企业户', updatedAt: '2026-08-09 08:22:05', updatedBy: '-', ops: ['修改账户名'] },
    { accountId: '7409927998951964689', accountName: 'CQFL-GG-TT-07-01', status: '停用', timezone: 'America/Los_Angeles', currency: 'USD', balance: '5,555.2', age: '0', createdAt: '2025-08-09 14:51:04', mediaAgent: '-', agent: 'Gimc', type: 'Tiktok-企业户', updatedAt: '2026-08-09 08:22:05', updatedBy: '-', ops: ['修改账户名'] }
  ];
  const otherAccounts = [
    { media: 'Taboola', accountId: '2015906', accountName: 'Wezo - get rejumask - SC', currency: 'USD', balance: '0', createdAt: '2026-03-26 16:13:08', agent: 'Wezonet-Manual', type: '-', updatedAt: '2026-08-09 08:24:08', updatedBy: '-', ops: ['复制Token', '修改账户名'] },
    { media: 'Taboola', accountId: '1726590', accountName: 'Wezo - beautysecrets.co.il 1 - SC', currency: 'USD', balance: '0', createdAt: '2026-01-06 11:28:35', agent: 'Wezonet-Manual', type: '-', updatedAt: '2026-08-09 08:24:08', updatedBy: '-', ops: ['复制Token', '修改账户名'] },
    { media: 'Applovin', accountId: '1054436028', accountName: 'SKULT', currency: 'USD', balance: '12,202.70', balanceStatus: '可用', balanceUpdatedAt: '2026-11-23 15:40:00', balanceNote: 'Added funds 4,002.70 + 正常卡尾号 5880 剩余 8,200.00。冻结卡 500.00、待验卡 300.00 不计入。', createdAt: '2026-07-20 18:25:21', agent: 'it-test', type: '广告账户类型123', updatedAt: '2026-11-23 15:40:00', updatedBy: '-', ops: ['复制Token', '修改账户名'] },
    { media: 'Applovin', accountId: '1983200478', accountName: 'Lucas De Souza 1', currency: 'USD', balance: '6,480.00', balanceStatus: '已过期', balanceUpdatedAt: '2026-11-23 14:00:00', balanceNote: '上次成功：Added funds 1,200.00 + 正常卡剩余 5,280.00。已超过 30 分钟，不参与续航和自动充值。', createdAt: '2026-07-20 18:25:21', agent: 'it-test', type: '广告账户类型123', updatedAt: '2026-11-23 14:00:00', updatedBy: '-', ops: ['复制Token', '修改账户名'] },
    { media: 'Applovin', accountId: '1054436102', accountName: 'AL-未取到余额', currency: 'USD', balance: '', balanceStatus: '无数据', balanceUpdatedAt: '', balanceNote: 'Added funds 或卡额度尚未同时取成功。余额为空，不显示 0。', createdAt: '2026-11-01 09:12:00', agent: 'it-test', type: '广告账户类型123', updatedAt: '-', updatedBy: '-', ops: ['复制Token', '修改账户名'] }
  ];

  const fbAssign = [
    { customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '1292368695505904', accountName: 'MX-G-12-620', accountStatus: '活跃', currency: 'USD', balance: '520.00', agent: 'Gimc', type: 'Facebook-三不限', boundAt: '2026-07-13 16:27:23', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '1446318376445043', accountName: 'IT - TEST -M', accountStatus: '活跃', currency: 'USD', balance: '120.00', agent: 'Gimc', type: 'Facebook-企业户', boundAt: '2026-07-06 10:04:02', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '102', customerName: 'adstest', bd: owners.bdZhang, am: owners.amLi, merchantId: '1128', accountId: '821285917232112', accountName: 'MX-F-12-2566', accountStatus: '活跃', currency: 'USD', balance: '860.00', agent: 'MeetSocial', type: 'Facebook-三不限', boundAt: '2026-08-07 16:24:55', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '1566924120712203', accountName: 'FUND-RETRY-01', accountStatus: '活跃', currency: 'USD', balance: '338.20', agent: 'Gimc', type: 'Facebook-企业户', boundAt: '2026-09-22 09:16:00', operator: '李处理(lichuli@bestfulfill.com)' },
    { customerId: '102', customerName: 'adstest', bd: owners.bdZhang, am: owners.amLi, merchantId: '1128', accountId: '907805824316408', accountName: 'MX-B-08-729', accountStatus: '活跃', currency: 'USD', balance: '1260.50', agent: 'Madhouse', type: 'Facebook-三不限', boundAt: '2026-08-09 10:10:11', operator: '管理员(admin@bestfulfill.com)' }
  ];
  const ggAssign = [
    { customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '7470937076', accountName: 'muxue-88DHD', accountStatus: '停用', currency: 'USD', balance: '92.56', agent: 'Gimc', type: 'Google-海外户', boundAt: '2026-07-21 10:10:50', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '2611', customerName: 'test123tyj', bd: owners.bdQian, am: owners.amSun, merchantId: '13171', accountId: '666', accountName: '123', accountStatus: '停用', currency: 'USD', balance: '0.00', agent: 'Wezonet-Manual', type: '-', boundAt: '2026-01-27 16:19:32', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '102', customerName: 'adstest', bd: owners.bdZhang, am: owners.amLi, merchantId: '1128', accountId: '6077344284', accountName: 'muxue-HTX0P', accountStatus: '活跃', currency: 'USD', balance: '495.00', agent: 'Gimc', type: 'Google-海外户', boundAt: '2026-08-09 10:16:22', operator: '管理员(admin@bestfulfill.com)' }
  ];
  const ttAssign = [
    { customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', accountStatus: '停用', currency: 'USD', balance: '35.86', agent: 'Madhouse', type: 'Tiktok-企业户', boundAt: '2026-06-26 16:06:19', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { customerId: '2658', customerName: '测试何', bd: owners.bdZhang, am: owners.amLi, merchantId: '13328', accountId: '7393185783328456721', accountName: 'SZ-MX-G-TT-11-03', accountStatus: '停用', currency: 'USD', balance: '99.49', agent: 'Gimc', type: 'Tiktok-企业户', boundAt: '2026-04-11 15:12:26', operator: '何毅臻(heyizhen@bestfulfill.com)' }
  ];
  const otherAssign = [
    { media: 'Snapchat', customerId: '3472', customerName: 'test金额变动', bd: owners.bdWang, am: owners.amZhao, merchantId: '14229', accountId: '343434', accountName: 'cestest', accountStatus: '活跃', currency: 'USD', balance: '-', agent: 'it-test', type: '广告账户类型123', boundAt: '2026-07-29 16:54:21', operator: '谭英就(tanyingjiu@bestfulfill.com)' },
    { media: 'Outbrain', customerId: '102', customerName: 'adstest', bd: owners.bdZhang, am: owners.amLi, merchantId: '1128', accountId: '20260725', accountName: 'Outbrain_test_account', accountStatus: '活跃', currency: 'USD', balance: '-', agent: 'it-test', type: '广告账户类型123', boundAt: '2026-07-25 11:35:12', operator: '欧伟权(ouweiquan@bestfulfill.com)' }
  ];
  const pendingAdjustments = {
    fb: [
      { accountId: '1292368695505904', accountName: 'MX-G-12-620', customerName: 'test金额变动', kind: '减款', orderId: 'AD20260922081200001', status: '待处理' },
      { accountId: '1292368695505904', accountName: 'MX-G-12-620', customerName: 'test金额变动', kind: '减款', orderId: 'AD20260809084622543210002', status: '进行中' },
      { accountId: '821285917232112', accountName: 'MX-F-12-2566', customerName: 'adstest', kind: '减款', orderId: 'AD20260922081200002', status: '待终审' },
      { accountId: '1566924120712203', accountName: 'FUND-RETRY-01', customerName: 'test金额变动', kind: '清零', orderId: 'AD20260922084900015', status: '已审批待入账' },
      { accountId: '907805824316408', accountName: 'MX-B-08-729', customerName: 'adstest', kind: '清零', orderId: 'AD20261009141800001', status: '进行中' },
      { accountId: '907805824316408', accountName: 'MX-B-08-729', customerName: 'adstest', kind: '充值', orderId: 'AD20261222110000001', status: '待Fund调卡' }
    ],
    gg: [
      { accountId: '6077344284', accountName: 'muxue-HTX0P', customerName: 'adstest', kind: '减款', orderId: 'AD20260809093311678900001', status: '待处理' },
      { accountId: '6077344284', accountName: 'muxue-HTX0P', customerName: 'adstest', kind: '清零', orderId: 'AD20260809101622876540001', status: '待媒体后台操作' }
    ],
    tt: [
      { accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', customerName: 'test金额变动', kind: '减款', orderId: 'AD20260809095530135790001', status: '待处理' },
      { accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', customerName: 'test金额变动', kind: '清零', orderId: 'AD20260809102644911110001', status: '待处理' }
    ],
    other: [
      { accountId: '343434', accountName: 'cestest', customerName: 'test金额变动', kind: '清零', orderId: 'AD20260922090000021', status: '待处理' }
    ]
  };

  const rechargeRows = {
    fb: [
      { orderId: 'AD20261009091500001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '客户API', source: '客户API', submittedAt: '2026-10-09 09:15:02', accountId: '821285917232112', accountName: 'MX-F-12-2566', bindCard: '否', card: '-', currency: 'USD', agent: 'MeetSocial', amount: '100', preTaxRate: '0.00%', preTaxFee: '0', accountFeeRate: '3.00%', agentFeeRate: '0.00%', totalFee: '3', companyFee: '3', agentFee: '0', actualAmount: '97', walletCurrency: 'USD', walletAmount: '100', status: '完成', completedAt: '2026-10-09 09:16:40', remark: '客户通过 API 发起', ops: ['标记状态'] },
      { orderId: 'AD20261009103000001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '谭英就(tanyingjiu@bestfulfill.com)', source: '运营端', submittedAt: '2026-10-09 10:30:16', accountId: '1292368695505904', accountName: 'MX-G-12-620', bindCard: '否', card: '-', currency: 'USD', agent: 'Gimc', amount: '200', preTaxRate: '0.00%', preTaxFee: '0', accountFeeRate: '3.00%', agentFeeRate: '0.00%', totalFee: '6', companyFee: '6', agentFee: '0', actualAmount: '194', walletCurrency: 'USD', walletAmount: '200', status: '完成', completedAt: '2026-10-09 10:32:05', remark: '运营在运营端发起', ops: ['标记状态'] },
      { orderId: 'AD-OPEN-AO20260812002-01', customerId: '2688', customerName: '测试用户_1777106273', merchantId: '11894', submitter: '系统-开户首充', submittedAt: '2026-08-12 11:08:50', accountId: 'PENDING-AO20260812002-01', accountName: '开户首充（待绑定账户）', bindCard: '否', card: '-', currency: 'USD', agent: 'Madhouse', amount: '550', preTaxRate: '-', preTaxFee: '-', accountFeeRate: '-', agentFeeRate: '-', totalFee: '-', companyFee: '-', agentFee: '-', actualAmount: '-', walletCurrency: 'USD', walletAmount: '550', status: '充值中', completedAt: '-', remark: '开户首充，钱包已扣，待绑定广告账户', ops: ['标记状态'] },
      { orderId: 'AD-OPEN-AO20260811005-01', customerId: '2658', customerName: '测试何', merchantId: '13328', submitter: '系统-开户首充', submittedAt: '2026-08-11 09:33:40', accountId: '1002116215352952', accountName: 'Oliva-Amsterdam', bindCard: '否', card: '-', currency: 'EUR', agent: 'Panda', amount: '650', preTaxRate: '0.00%', preTaxFee: '0', accountFeeRate: '3.00%', agentFeeRate: '0.00%', totalFee: '19.50', companyFee: '19.50', agentFee: '0', actualAmount: '630.50', walletCurrency: 'USD', walletAmount: '650', status: '完成', completedAt: '2026-08-11 10:02:18', remark: '开户成功后补账户 ID、服务费率和预收税率，系统已发起充值', ops: ['标记状态'] },
      { orderId: 'AD20260808104110277646364', customerId: '4770', customerName: '-', merchantId: '17794', submitter: 'Hiroto', submittedAt: '2026-08-08 10:41:10', accountId: '27648062301520359', accountName: '#6775 - hanaleave 261 - PP - RHKA', bindCard: '否', card: '-', currency: 'USD', agent: 'Rockads', amount: '200', preTaxRate: '-', preTaxFee: '-', accountFeeRate: '3.00%', agentFeeRate: '1.00%', totalFee: '6', companyFee: '4', agentFee: '2', actualAmount: '194', walletCurrency: 'USD', walletAmount: '200', status: '完成', completedAt: '2026-08-08 10:41:13', remark: '-', ops: ['标记状态', '重试', '人工取消'] },
      { orderId: 'AD20260808101929844051755', customerId: '2688', customerName: '测试用户_1777106273', merchantId: '11894', submitter: 'Brandon Bardwell', submittedAt: '2026-08-08 10:19:30', accountId: '965724766105259', accountName: 'simmple-us 6-GB', bindCard: '否', card: '-', currency: 'USD', agent: 'Madhouse', amount: '600', preTaxRate: '-', preTaxFee: '-', accountFeeRate: '10.00%', agentFeeRate: '0.00%', totalFee: '60', companyFee: '60', agentFee: '0', actualAmount: '540', walletCurrency: 'USD', walletAmount: '600', status: '完成', completedAt: '2026-08-08 10:31:00', remark: '-', ops: ['标记状态'] }
    ],
    gg: [
      { orderId: 'AD-OPEN-AO20260814002-01', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '系统-开户首充', submittedAt: '2026-08-14 10:06:02', accountId: 'PENDING-AO20260814002-01', accountName: '开户首充（待绑定账户）', bindCard: '否', card: '-', currency: 'USD', agent: 'Gimc', amount: '500', preTaxRate: '-', preTaxFee: '-', accountFeeRate: '-', agentFeeRate: '-', totalFee: '-', companyFee: '-', agentFee: '-', actualAmount: '-', walletCurrency: 'USD', walletAmount: '500', status: '充值中', completedAt: '-', remark: '开户首充，钱包已扣，待绑定广告账户', ops: ['标记状态'] },
      { orderId: 'AD20260808083507969754755', customerId: '3063', customerName: '-', merchantId: '12361', submitter: 'Lucas D-12361', submittedAt: '2026-08-08 08:35:08', accountId: '6077344284', accountName: 'muxue-HTX0P', bindCard: '否', card: '-', currency: 'USD', agent: 'Gimc', amount: '500', preTaxRate: '-', preTaxFee: '-', accountFeeRate: '1.00%', agentFeeRate: '0.00%', totalFee: '5', companyFee: '5', agentFee: '0', actualAmount: '495', walletCurrency: 'USD', walletAmount: '500', status: '完成', completedAt: '2026-08-08 08:36:03', remark: '-', ops: ['标记状态'] }
    ],
    tt: [
      { orderId: 'AD20260808044015355079868', customerId: '4750', customerName: '-', merchantId: '17720', submitter: 'Jad', submittedAt: '2026-08-08 04:40:15', accountId: '7665996521594257429', accountName: 'HUACHAO-B-TT-paris-indescents', bindCard: '否', card: '-', currency: 'USD', agent: 'Madhouse', amount: '800', preTaxRate: '', preTaxFee: '', accountFeeRate: '1.00%', agentFeeRate: '0.00%', totalFee: '8', companyFee: '8', agentFee: '0', actualAmount: '792', walletCurrency: 'USD', walletAmount: '800', status: '完成', completedAt: '2026-08-08 04:41:00', remark: '-', ops: ['标记状态'] }
    ],
    other: [
      { media: 'AppLovin', orderId: 'AD-OPEN-AO20260813020-01', customerId: '2853', customerName: '-', merchantId: '12059', submitter: '系统-开户首充', submittedAt: '2026-08-13 15:18:20', accountId: '1983200478', accountName: 'Lucas De Souza 1', bindCard: '是', card: 'c_1ihrvn24fl49c(3992)', currency: 'USD', agent: 'it-test', amount: '500', accountFeeRate: '3.00%', agentFeeRate: '0.00%', totalFee: '15', companyFee: '15', agentFee: '0', actualAmount: '485', walletCurrency: 'USD', walletAmount: '500', status: '完成', completedAt: '2026-08-13 16:02:11', remark: '开户成功后补账户 ID、服务费率和预收税率，系统已发起充值', ops: ['标记状态'] },
      { media: 'Applovin', orderId: 'AD20260808055833544414472', customerId: '2853', customerName: '-', merchantId: '12059', submitter: 'Lucas De Souza 1', submittedAt: '2026-08-08 05:58:34', accountId: '1983200478', accountName: '-', bindCard: '是', card: 'c_1ihrvn24fl49c(3992)', currency: 'USD', agent: '-', amount: '3,000', accountFeeRate: '3.00%', agentFeeRate: '0.00%', totalFee: '90', companyFee: '90', agentFee: '0', actualAmount: '2,910', walletCurrency: 'USD', walletAmount: '3,000', status: '完成', completedAt: '2026-08-08 09:12:30', remark: '运营标记媒体调额完成', ops: ['标记状态'] }
    ]
  };

  const subtractionRows = {
    fb: [
      { orderId: 'AD20261009110200001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '客户API', source: '客户API', submittedAt: '2026-10-09 11:02:18', accountId: '907805824316408', accountName: 'MX-B-08-729', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '40', actualAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '处理中', completedAt: '-', approvalStage: '-', processor: '-', remark: '客户通过 API 发起', ops: ['媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922081200001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-09-22 08:12:00', accountId: '1292368695505904', accountName: 'MX-G-12-620', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '80', actualAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', approvalStage: '-', processor: '-', remark: '减款样例：基准为申请金额 80。按单点「媒体已完成」，必传截图。', ops: ['媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922081200002', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-09-22 08:20:11', accountId: '821285917232112', accountName: 'MX-F-12-2566', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'MeetSocial', amount: '6,800.00', actualAmount: '6,800.00', walletCurrency: 'USD', walletAmount: '0', status: '待终审', completedAt: '-', approvalStage: '待终审', processor: '李处理', reviewer: '王复审', remark: '减款 ≥5000 USD，复审已通过，待财务终审，尚未加钱包。', ops: ['飞书终审', '查看审批'], approval: { kind: '减款', action: '媒体已完成', orderId: 'AD20260922081200002', accountId: '821285917232112', accountName: 'MX-F-12-2566', customerName: 'adstest', merchantId: '1128', agent: 'MeetSocial', currency: 'USD', inputAmount: 6800, baseLabel: '申请减款金额', base: 6800, usd: 6800, ratio: 1, needFinal: true, finalReason: '单笔折 USD 6800.00 ≥ 5000', ocrState: 'matched', ocrAmount: 6800, fileName: 'agency-reduce.png', processor: '李处理' } },
      { orderId: 'AD20260809091211234560001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-08-09 09:12:11', accountId: '907805824316408', accountName: 'MX-B-08-729', bindCard: '是', cardSnapshot: 'c_3bpoltc2u7sf1(7209)｜已验卡(未回收)｜可用 498.00 USD', otherCards: '其他关联卡：1. c_w9x8y7z6v5u4t3(5678)｜已回收｜可用 200.00 USD', currency: 'USD', agent: 'Madhouse', amount: '120', actualAmount: '-', walletCurrency: 'USD', walletAmount: '120', status: '待处理', completedAt: '-', remark: '待媒体减款后确认钱包加回金额；飞书通知需带其他关联卡', ops: ['查看详情', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260809084622543210002', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '谭英就(tanyingjiu@bestfulfill.com)', submittedAt: '2026-08-09 08:46:22', accountId: '1292368695505904', accountName: 'MX-G-12-620', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '80', actualAmount: '-', walletCurrency: 'USD', walletAmount: '80', status: '处理中', completedAt: '-', remark: '代理后台处理中', ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260807002833682397944', customerId: '4388', customerName: '-', merchantId: '16201', submitter: 'Arne', submittedAt: '2026-08-07 00:28:34', accountId: '821285917232112', accountName: 'MX-F-12-2566', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'MeetSocial', amount: '300', actualAmount: '300', walletCurrency: 'USD', walletAmount: '300', status: '完成', completedAt: '2026-08-07 00:29:01', remark: '-', selectable: false, ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260806153327888880004', customerId: '2658', customerName: '测试何', merchantId: '13328', submitter: '何毅臻(heyizhen@bestfulfill.com)', submittedAt: '2026-08-06 15:33:27', accountId: '2666042513606521', accountName: 'HQ-B-20-1034', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '50', actualAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '失败', completedAt: '-', remark: '一代返回失败：账户余额不足', selectable: false, ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ],
    gg: [
      { orderId: 'AD20260809093311678900001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-08-09 09:33:11', accountId: '6077344284', accountName: 'muxue-HTX0P', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '60', actualAmount: '-', walletCurrency: 'USD', walletAmount: '60', status: '待处理', completedAt: '-', remark: '待确认媒体实际减款结果', ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260625192240972224967', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '谭英就(tanyingjiu@bestfulfill.com)', submittedAt: '2026-06-25 19:22:41', accountId: '2275454762', accountName: 'HQY-G-11-05', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '10', actualAmount: '10', walletCurrency: 'USD', walletAmount: '0', status: '失败', completedAt: '-', remark: '省广 返回错误状态码: 1463', selectable: false, ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ],
    tt: [
      { orderId: 'AD20260809095530135790001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-08-09 09:55:30', accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '35.86', actualAmount: '-', walletCurrency: 'USD', walletAmount: '35.86', status: '待处理', completedAt: '-', remark: '待媒体减款完成后确认', ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260807181620796497300', customerId: '2807', customerName: '-', merchantId: '12013', submitter: 'YSelim', submittedAt: '2026-08-07 18:16:21', accountId: '7558457571202220033', accountName: 'WFRS-B-TT-EST-04-30', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '956', actualAmount: '956', walletCurrency: 'USD', walletAmount: '956', status: '完成', completedAt: '2026-08-07 18:21:00', remark: '-', selectable: false, ops: ['媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ]
  };

  const clearRows = {
    fb: [
      { orderId: 'AD20261206100000001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '客户API', source: '客户API', submittedAt: '2026-12-06 10:00:12', accountId: '907805824316408', accountName: 'MX-B-08-729', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '120.00', cBalance: '120.00', clearRefundAmount: '120.00', walletCurrency: 'USD', walletAmount: '120.00', status: '完成', completedAt: '2026-12-06 10:02:40', actualDate: '-', approvalStage: '-', processor: '-', remark: '蓝标两金额一致，系统自动入账', selectable: false, ops: [] },
      { orderId: 'AD20261206103000002', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', source: '运营端', submittedAt: '2026-12-06 10:30:08', accountId: 'ACCT-BF-UNDER-01', accountName: 'BF-UNDER-1689', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '1,689.58', cBalance: '1,689.58', clearRefundAmount: '74.07', walletCurrency: 'USD', walletAmount: '0', status: '待人工处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '少退：两金额不一致。已发飞书。入账上限取较大值 1,689.58', ops: ['处理成功'], madhouseAmountConfirm: true },
      { orderId: 'AD20261206104500003', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', source: '运营端', submittedAt: '2026-12-06 10:45:21', accountId: 'ACCT-BF-OVER-01', accountName: 'BF-OVER-5763', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '5,763.17', cBalance: '5,763.17', clearRefundAmount: '42,676.61', walletCurrency: 'USD', walletAmount: '0', status: '待人工处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '多退：两金额不一致。已发飞书。入账上限取较大值 42,676.61', ops: ['处理成功'], madhouseAmountConfirm: true },
      { orderId: 'AD20261206110000004', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '客户API', source: '客户API', submittedAt: '2026-12-06 11:00:05', accountId: 'ACCT-BF-ONE-WAIT', accountName: 'BF-ONE-FIELD-WAIT', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '880.00', cBalance: '880.00', clearRefundAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '处理中', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '仅蓝标的清零金额有值，发起未满 48 小时，继续处理中', ops: [] },
      { orderId: 'AD20261204120000005', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', source: '运营端', submittedAt: '2026-12-04 12:00:00', accountId: 'ACCT-BF-ONE-TO', accountName: 'BF-ONE-FIELD-TIMEOUT', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '-', cBalance: '-', clearRefundAmount: '256.40', walletCurrency: 'USD', walletAmount: '0', status: '待人工处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '仅蓝标退回我司钱包的金额有值，且已超 48 小时。已发飞书。入账上限 256.40', ops: ['处理成功'], madhouseAmountConfirm: true },
      { orderId: 'AD20261201150000006', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', source: '运营端', submittedAt: '2026-12-01 15:00:00', accountId: 'ACCT-BF-EMPTY', accountName: 'BF-BOTH-EMPTY', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '-', cBalance: '-', clearRefundAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '处理中', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '两字段均无值，一直保持处理中，不进待人工处理', ops: [] },
      { orderId: 'AD20261204180000007', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', source: '运营端', submittedAt: '2026-12-04 18:00:00', accountId: 'ACCT-BF-AUTO', accountName: 'BF-AUTO-EQUAL-DEMO', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '500.00', cBalance: '500.00', clearRefundAmount: '-', walletCurrency: 'USD', walletAmount: '0', status: '待人工处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '单字段超时进待人工处理。点「模拟蓝标补齐一致」可看自动完成', ops: ['处理成功', '模拟蓝标补齐一致'], madhouseAmountConfirm: true, demoAutoEqual: true },
      { orderId: 'AD20261009141800001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '客户API', source: '客户API', submittedAt: '2026-10-09 14:18:06', accountId: '907805824316408', accountName: 'MX-B-08-729', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '88.00', walletCurrency: 'USD', walletAmount: '0', status: '处理中', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', remark: '客户通过 API 发起', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { orderId: 'AD202605011372535951555066', customerId: '5201', customerName: '事故客户', merchantId: '18888', submitter: '充值组', submittedAt: '2026-05-01 11:18:02', accountId: '1372535951555066', accountName: 'INCIDENT-CLEAR-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '340.14', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', ocrMode: 'base', remark: '事故对照：基准 340.14。默认识别为基准。若输入 34014，识别不一致只作参考，仍可交飞书；倍率 ≥ 2 进终审。', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922084900010', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-09-22 08:49:00', accountId: 'ACCT-10X-4999', accountName: 'RATIO-10X-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '49.99', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', ocrMode: 'input', remark: '倍率样例：基准 49.99。识别选「与录入一致」后输入 4999，可提交并进终审。', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922084900011', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-09-22 08:51:00', accountId: '1349733090150935', accountName: 'IT - TEST -2M', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '340.14', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', ocrMode: 'base', remark: '正常尾差：输入 338.20，识别为 340.14 不拦截。偏差小于 5%、未达 2 倍，只走复审。', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922114400020', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-09-22 11:44:00', accountId: 'ACCT-6200-MATCH', accountName: 'GE-5000-MATCH-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '6,200.00', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', ocrMode: 'base', remark: '大额对齐：基准 6200。默认识别为基准。录入 6200 并上传截图后无红字、无 5% 提示，提交后复审再终审。', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { orderId: 'AD20260922084900012', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '李处理', submittedAt: '2026-09-22 09:02:11', accountId: '1563389132079425', accountName: 'REVIEW-ONLY-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '340.14', actualAmount: '338.20', walletCurrency: 'USD', walletAmount: '0', status: '待复审', completedAt: '-', actualDate: '-', approvalStage: '待复审', processor: '李处理', remark: '已提交复审，338.20 相对 340.14 未达 2 倍，通过后入账。', ops: ['飞书复审', '查看审批'], approval: { kind: '清零', action: '处理成功', orderId: 'AD20260922084900012', accountId: '1563389132079425', accountName: 'REVIEW-ONLY-01', customerName: 'adstest', merchantId: '1128', agent: 'Madhouse', currency: 'USD', inputAmount: 338.2, baseLabel: '清零提交时账户余额', base: 340.14, usd: 338.2, ratio: 0.9943, needFinal: false, ocrState: 'matched', ocrAmount: 338.2, fileName: 'agency-clear-338.png', processor: '李处理' } },
      { orderId: 'AD20260922084900013', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '李处理', submittedAt: '2026-09-22 09:08:00', accountId: 'ACCT-10X-4999', accountName: 'RATIO-10X-WAIT', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '49.99', actualAmount: '4,999.00', walletCurrency: 'USD', walletAmount: '0', status: '待终审', completedAt: '-', actualDate: '-', approvalStage: '待终审', processor: '李处理', reviewer: '王复审', remark: '倍率超过 2 倍，复审已通过，待财务终审。', ops: ['飞书终审', '查看审批'], approval: { kind: '清零', action: '处理成功', orderId: 'AD20260922084900013', accountId: 'ACCT-10X-4999', accountName: 'RATIO-10X-WAIT', customerName: 'test金额变动', merchantId: '14229', agent: 'Madhouse', currency: 'USD', inputAmount: 4999, baseLabel: '清零提交时账户余额', base: 49.99, usd: 4999, ratio: 100.0002, needFinal: true, finalReason: '倍率 100.00 ≥ 2', ocrState: 'matched', ocrAmount: 4999, fileName: 'agency-clear-4999.png', processor: '李处理', reviewer: '王复审' } },
      { orderId: 'AD20260922084900014', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '李处理', submittedAt: '2026-09-22 09:12:00', accountId: '2666042513606521', accountName: 'HQ-B-20-1034', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '6,200.00', actualAmount: '6,200.00', walletCurrency: 'USD', walletAmount: '0', status: '待终审', completedAt: '-', actualDate: '-', approvalStage: '待终审', processor: '李处理', reviewer: '王复审', remark: '单笔 ≥5000 USD，复审已通过，待财务终审。', ops: ['飞书终审', '查看审批'], approval: { kind: '清零', action: '处理成功', orderId: 'AD20260922084900014', accountId: '2666042513606521', accountName: 'HQ-B-20-1034', customerName: 'adstest', merchantId: '1128', agent: 'Madhouse', currency: 'USD', inputAmount: 6200, baseLabel: '清零提交时账户余额', base: 6200, usd: 6200, ratio: 1, needFinal: true, finalReason: '单笔折 USD 6200.00 ≥ 5000', ocrState: 'matched', ocrAmount: 6200, fileName: 'agency-clear-6200.png', processor: '李处理', reviewer: '王复审' } },
      { orderId: 'AD20260922084900015', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '李处理', submittedAt: '2026-09-22 09:16:00', accountId: '1566924120712203', accountName: 'FUND-RETRY-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '338.20', actualAmount: '338.20', walletCurrency: 'USD', walletAmount: '0', status: '已审批待入账', completedAt: '-', actualDate: '-', approvalStage: '已通过待入账', processor: '李处理', reviewer: '王复审', fundFail: true, remark: '审批已通过，Fund 入账失败。重试入账不再审金额。', ops: ['重试入账', '查看审批'], approval: { kind: '清零', action: '处理成功', orderId: 'AD20260922084900015', accountId: '1566924120712203', accountName: 'FUND-RETRY-01', customerName: 'test金额变动', merchantId: '14229', agent: 'Gimc', currency: 'USD', inputAmount: 338.2, baseLabel: '清零提交时账户余额', base: 338.2, usd: 338.2, ratio: 1, needFinal: false, ocrState: 'matched', ocrAmount: 338.2, fileName: 'agency-clear-ok.png', processor: '李处理', reviewer: '王复审' } },
      { orderId: 'AD20260922084900016', customerId: '5201', customerName: '事故客户', merchantId: '18888', submitter: '李处理', submittedAt: '2026-09-22 09:20:00', accountId: '1372535951555066', accountName: 'INCIDENT-REJECT-01', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '340.14', actualAmount: '34,014.00', walletCurrency: 'USD', walletAmount: '0', status: '审批驳回', completedAt: '-', actualDate: '-', approvalStage: '已驳回', processor: '李处理', rejectReason: '截图为 340.14，录入 34014，请改金额后重提。', remark: '复审驳回：截图为 340.14，录入 34014。金额未入账，可改后重提。', ops: ['处理成功', '媒体已完成', '查看审批'], approval: { kind: '清零', action: '处理成功', orderId: 'AD20260922084900016', accountId: '1372535951555066', accountName: 'INCIDENT-REJECT-01', customerName: '事故客户', merchantId: '18888', agent: 'Gimc', currency: 'USD', inputAmount: 34014, baseLabel: '清零提交时账户余额', base: 340.14, usd: 34014, ratio: 100, needFinal: true, finalReason: '单笔折 USD 34014.00 ≥ 5000', ocrState: 'fail', ocrAmount: null, fileName: 'agency-clear-wrong.png', processor: '李处理' } },
      { orderId: 'AD20260809101011999900001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-08-09 10:10:11', accountId: '907805824316408', accountName: 'MX-B-08-729', bindCard: '是', cardSnapshot: 'c_3bpoltc2u7sf1(7209)｜已验卡(未回收)｜可用 498.00 USD', otherCards: '其他关联卡：1. c_w9x8y7z6v5u4t3(5678)｜已回收｜可用 200.00 USD', currency: 'USD', agent: 'Madhouse', amount: '1,260.50', walletCurrency: 'USD', walletAmount: '1,260.50', status: '待处理', completedAt: '-', actualDate: '-', remark: '近2天无消耗，可发起清零；飞书通知需带其他关联卡', ops: ['查看详情', '处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260809095822444400002', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '谭英就(tanyingjiu@bestfulfill.com)', submittedAt: '2026-08-09 09:58:22', accountId: '1349733090150935', accountName: 'IT - TEST -2M', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '0.01', walletCurrency: 'USD', walletAmount: '0.01', status: '处理中', completedAt: '-', actualDate: '-', remark: '消耗查不到，允许清零后进入人工核对', ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260807233034860481408', customerId: '3142', customerName: '测试用户_1781072321', merchantId: '12836', submitter: 'Yente', submittedAt: '2026-08-07 23:30:35', accountId: '1563389132079425', accountName: '-', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: '-', amount: '1,770.75', walletCurrency: 'USD', walletAmount: '1,770.75', status: '完成', completedAt: '2026-08-08 05:54:47', actualDate: '-', remark: '-', selectable: false, ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260806110830123400004', customerId: '2658', customerName: '测试何', merchantId: '13328', submitter: '何毅臻(heyizhen@bestfulfill.com)', submittedAt: '2026-08-06 11:08:30', accountId: '2666042513606521', accountName: 'HQ-B-20-1034', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '88.42', walletCurrency: 'USD', walletAmount: '0', status: '失败', completedAt: '-', actualDate: '-', remark: '媒体返回失败：账户不存在', selectable: false, ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ],
    gg: [
      { orderId: 'AD20260809101622876540001', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: '管理员', submittedAt: '2026-08-09 10:16:22', accountId: '6077344284', accountName: 'muxue-HTX0P', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '495.00', walletCurrency: 'USD', walletAmount: '495.00', status: '待处理', completedAt: '-', actualDate: '-', remark: '待处理成功后确认实际回钱包金额', ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260806222201843617068', customerId: '2853', customerName: '-', merchantId: '12059', submitter: 'Lucas De Souza 1', submittedAt: '2026-08-06 22:22:02', accountId: '8530785537', accountName: 'MUXUE TRADE LIMITED-D8XTT', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Gimc', amount: '1,262.18', walletCurrency: 'USD', walletAmount: '1,262.18', status: '完成', completedAt: '2026-08-07 22:23:01', actualDate: '-', remark: '-', selectable: false, ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ],
    tt: [
      { orderId: 'AD20260809102644911110001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-08-09 10:26:44', accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '35.86', walletCurrency: 'USD', walletAmount: '35.86', status: '待处理', completedAt: '-', actualDate: '-', remark: 'TikTok 只支持清零，不支持减款', ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { orderId: 'AD20260806162603374834874', customerId: '1268', customerName: '-', merchantId: '10076', submitter: '产品验收1212（内部）', submittedAt: '2026-08-06 16:26:03', accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'Madhouse', amount: '35.86', walletCurrency: 'USD', walletAmount: '35.86', status: '完成', completedAt: '2026-08-06 16:31:00', actualDate: '-', remark: '-', selectable: false, ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ],
    other: [
      { media: 'Snapchat', orderId: 'AD20260922090000021', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: '管理员', submittedAt: '2026-09-22 09:00:11', accountId: '343434', accountName: 'cestest', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'it-test', amount: '-', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', approvalStage: '-', processor: '-', ocrMode: 'fail', remark: '无基准且默认识别失败。上传截图后可提交，识别失败只作参考，不拦截。', ops: ['处理成功', '媒体已完成', '标记媒体失败'] },
      { media: 'Snapchat', orderId: 'AD20260809104011800100001', customerId: '3472', customerName: 'test金额变动', merchantId: '14229', submitter: 'test金额变动', submittedAt: '2026-08-09 10:40:11', accountId: '343434', accountName: 'cestest', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'it-test', amount: '-', walletCurrency: 'USD', walletAmount: '0', status: '待处理', completedAt: '-', actualDate: '-', remark: '其他媒体拿不到余额，只发起清零', ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] },
      { media: 'Outbrain', orderId: 'AD20260720182520530962917', customerId: '102', customerName: 'adstest', merchantId: '1128', submitter: 'test金额变动', submittedAt: '2026-07-20 18:25:21', accountId: '20260725', accountName: 'Outbrain_test_account', bindCard: '否', cardSnapshot: '-', currency: 'USD', agent: 'it-test', amount: '-', walletCurrency: 'USD', walletAmount: '0', status: '失败', completedAt: '-', actualDate: '-', remark: '人工标记媒体失败', selectable: false, ops: ['处理成功', '媒体已完成', '标记媒体失败', '重试', '忽略并完成'] }
    ]
  };

  // 代理服务费不存于配置行，按开户代理实时取代理管理费率（admin-service-fee.js）
  const fees = {
    fb: [
      { accountId: '573938708665606', accountName: 'TL-B-07-1394', accountFee: '15.00%', status: '启用', updatedAt: '2026-05-12 14:13:29', updatedBy: '谭英就(tanyingjiu@bestfulfill.com)', agent: 'Madhouse', ops: ['编辑'] },
      { accountId: '121', accountName: 'test1', accountFee: '2.00%', status: '启用', updatedAt: '2026-04-24 11:39:23', updatedBy: 'admin(ouweiquan@bestfulfill.com)', agent: 'it-test', ops: ['编辑'] },
      { accountId: '1349733090150935', accountName: 'IT - TEST -2M', accountFee: '10.00%', status: '启用', updatedAt: '2026-11-20 10:12:40', updatedBy: owners.amZhao, agent: 'Gimc', ops: ['编辑'] },
      { accountId: '1114009740245750', accountName: 'noire-london 1-X', accountFee: '3.00%', status: '启用', updatedAt: '2026-10-08 16:30:05', updatedBy: owners.amLi, agent: 'Panda', ops: ['编辑'] },
      { accountId: '1563389132079425', accountName: 'REVIEW-ONLY-01', accountFee: '3.00%', status: '启用', updatedAt: '2026-09-22 09:30:11', updatedBy: owners.amLi, agent: '-', ops: ['编辑'] }
    ],
    gg: [
      { accountId: '2275454762', accountName: 'HQY-G-11-05', accountFee: '5.00%', status: '停用', updatedAt: '2026-01-05 18:56:36', updatedBy: 'admin(ouweiquan@bestfulfill.com)', agent: 'Gimc', ops: ['编辑'] },
      { accountId: '8200635496', accountName: 'MX-W-GG-11-05', accountFee: '1.50%', status: '启用', updatedAt: '2026-08-09 08:22:08', updatedBy: owners.amSun, agent: 'Wezonet', ops: ['编辑'] }
    ],
    tt: [
      { accountId: '12306test', accountName: 'tiktok手动用户', accountFee: '10.00%', status: '停用', updatedAt: '2026-01-07 14:44:54', updatedBy: 'admin(ouweiquan@bestfulfill.com)', agent: 'GIMC-Manual', ops: ['编辑'] },
      { accountId: '7325263652313890817', accountName: 'HHJC-TT-11-04', accountFee: '3.00%', status: '启用', updatedAt: '2026-06-26 16:10:02', updatedBy: owners.amZhao, agent: 'Madhouse', ops: ['编辑'] }
    ],
    other: [
      { media: 'X', accountId: '260808173220', accountName: 'autotest_x_260808173220', accountFee: '10.00%', status: '停用', updatedAt: '2026-08-08 17:32:29', updatedBy: '欧伟权(ouweiquan@bestfulfill.com)', agent: 'it-test', ops: ['编辑'] },
      { media: 'Applovin', accountId: '1983200478', accountName: 'Lucas De Souza 1', accountFee: '3.00%', status: '启用', updatedAt: '2026-08-13 16:02:11', updatedBy: owners.amZhao, agent: 'it-test', ops: ['编辑'] }
    ]
  };

  // 新增配置可选的广告账户（来自账户管理，带开户代理）
  const feeAccountPool = {
    fb: [
      ...fbAccounts.map(item => ({ accountId: item.accountId, accountName: item.accountName, agent: item.agent })),
      { accountId: '907805824316408', accountName: 'MX-B-08-729', agent: 'Madhouse' },
      { accountId: '424547613979954', accountName: 'MX-B-12-553', agent: 'Madhouse' },
      { accountId: '1292368695505904', accountName: 'MX-G-12-620', agent: 'Gimc' },
      { accountId: '1446318376445043', accountName: 'IT - TEST -M', agent: 'Gimc' },
      { accountId: '821285917232112', accountName: 'MX-F-12-2566', agent: 'MeetSocial' },
      { accountId: '6413944798708812', accountName: 'HQ-W-08-10', agent: 'Wezonet' },
      { accountId: '1566924120712203', accountName: 'HQ-W-12-13', agent: '-' }
    ],
    gg: [
      ...ggAccounts.map(item => ({ accountId: item.accountId, accountName: item.accountName, agent: item.agent })),
      { accountId: '6077344284', accountName: 'muxue-HTX0P', agent: 'Gimc' },
      { accountId: '7470937076', accountName: 'muxue-88DHD', agent: 'Gimc' }
    ],
    tt: [
      ...ttAccounts.map(item => ({ accountId: item.accountId, accountName: item.accountName, agent: item.agent })),
      { accountId: '7393185783328456721', accountName: 'SZ-MX-G-TT-11-03', agent: 'Gimc' },
      { accountId: '7665996521594257429', accountName: 'HUACHAO-B-TT-paris-indescents', agent: 'Madhouse' }
    ],
    other: otherAccounts.map(item => ({ media: item.media, accountId: item.accountId, accountName: item.accountName, agent: item.agent })).concat([
      { media: 'Snapchat', accountId: '343434', accountName: 'cestest', agent: 'it-test' },
      { media: 'Outbrain', accountId: '20260725', accountName: 'Outbrain_test_account', agent: 'it-test' }
    ])
  };

  window.BESTADS_ADMIN_MODULE_CONFIGS = {
    ...(window.BESTADS_ADMIN_MODULE_CONFIGS || {}),
    'fb-account-management': accountPage('fb', fbAccounts, { bm: true, tableMinWidth: 2500 }),
    'fb-account-opening': openingPage,
    'tt-account-opening': openingPage,
    'google-account-opening': openingPage,
    'other-account-opening': openingPage,
    'account-opening-rules': openingFeeConfigPage,
    'fb-account-allocation': assignPage(false, fbAssign, pendingAdjustments.fb),
    'fb-recharge-management': orderPage('充值', rechargeRows.fb),
    'fb-deduction-management': orderPage('减款', subtractionRows.fb),
    'fb-clear-management': orderPage('清零', clearRows.fb),
    'fb-service-fee-config': feePage(fees.fb, false, '服务费配置', feeAccountPool.fb),

    'google-account-management': accountPage('gg', ggAccounts, { tableMinWidth: 2050 }),
    'google-account-allocation': assignPage(false, ggAssign, pendingAdjustments.gg),
    'google-recharge-management': orderPage('充值', rechargeRows.gg),
    'google-deduction-management': orderPage('减款', subtractionRows.gg),
    'google-clear-management': orderPage('清零', clearRows.gg),
    'google-service-fee-config': feePage(fees.gg, false, '账户服务费', feeAccountPool.gg),

    'tt-account-management': accountPage('tt', ttAccounts, { spend: false, mediaAgent: true, tableMinWidth: 1900 }),
    'tt-account-allocation': assignPage(false, ttAssign, pendingAdjustments.tt),
    'tt-recharge-management': orderPage('充值', rechargeRows.tt, false, { preTax: false }),
    'tt-deduction-management': orderPage('减款', subtractionRows.tt),
    'tt-clear-management': orderPage('清零', clearRows.tt),
    'tt-service-fee-config': feePage(fees.tt, false, '服务费配置', feeAccountPool.tt),

    'other-account-management': accountPage('other', otherAccounts, { media: true, status: false, currency: false, timezone: false, spend: false, age: false, applovinBalance: true, accountIdPlaceholder: '输入广告账户ID', accountNamePlaceholder: '输入广告账户名称', updatedLabel: '更新时间', tableMinWidth: 1780 }),
    'other-account-allocation': assignPage(true, otherAssign, pendingAdjustments.other),
    'other-recharge-management': orderPage('充值', rechargeRows.other, true, { preTax: false }),
    'other-clear-management': orderPage('清零', clearRows.other, true, { clearUnknownBalance: true }),
    'other-service-fee-config': feePage(fees.other, true, '账户服务费', feeAccountPool.other)
  };
})();
