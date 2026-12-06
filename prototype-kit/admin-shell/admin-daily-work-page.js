/*
 * 「日常工作」跨媒体业务页配置。
 * 复用 admin-business-page.js 的现有 Fixture，不改四个媒体目录下的页面对象。
 * 角标口径为原型假设，待产品按页提供正式「需人工介入」状态后再替换。
 */
(function () {
  'use strict';

  const configs = window.BESTADS_ADMIN_MODULE_CONFIGS || {};
  const ALL_MEDIA = ['Facebook', 'TikTok', 'Google', 'Snapchat', 'AppLovin', 'Taboola', 'Outbrain', 'X'];
  const mediaFilter = {
    key: 'media',
    label: '媒体',
    type: 'multiselect',
    options: ALL_MEDIA,
    placeholder: '选择媒体'
  };

  function copyFields(list) {
    return (list || []).map(item => ({ ...item }));
  }

  function copyRows(list) {
    return (list || []).map(row => ({ ...row }));
  }

  function normalizeMedia(value, fallback) {
    if (value === 'Applovin') return 'AppLovin';
    return value || fallback || '';
  }

  function withMedia(rows, media) {
    return (rows || []).map(row => ({ ...row, media: normalizeMedia(row.media, media) }));
  }

  function insertMediaFilter(filters, mediaKey) {
    const next = (filters || []).map(field => ({ ...field }));
    const key = mediaKey || 'media';
    const existing = next.findIndex(field => field.key === key);
    const field = key === 'mediaChannel'
      ? { key: 'mediaChannel', label: '媒体渠道', type: 'multiselect', options: ALL_MEDIA, placeholder: '选择媒体渠道' }
      : { ...mediaFilter };
    if (existing >= 0) {
      next[existing] = { ...next[existing], ...field, options: field.options };
      return next;
    }
    const dateIndex = next.findIndex(item => item.type === 'date' || item.type === 'daterange' || item.key === 'date');
    next.splice(dateIndex >= 0 ? dateIndex + 1 : 0, 0, field);
    return next;
  }

  function asMultiselect(filters, key, placeholder) {
    return (filters || []).map(field => {
      if (field.key !== key) return { ...field };
      return { ...field, type: 'multiselect', placeholder: placeholder || field.placeholder || `选择${field.label}` };
    });
  }

  function insertMediaColumn(columns, key) {
    const next = (columns || []).map(column => ({ ...column }));
    const fieldKey = key || 'media';
    if (next.some(column => column.key === fieldKey)) return next;
    return [{ key: fieldKey, label: fieldKey === 'mediaChannel' ? '媒体渠道' : '媒体', width: 110 }, ...next];
  }

  const accountRows = [
    ...withMedia(configs['fb-account-management']?.rows, 'Facebook'),
    ...withMedia(configs['tt-account-management']?.rows, 'TikTok'),
    ...withMedia(configs['google-account-management']?.rows, 'Google'),
    ...withMedia(configs['other-account-management']?.rows)
  ];
  const accountTypes = Array.from(new Set(accountRows.map(row => row.type).filter(value => value && value !== '-')));
  const accountSource = configs['fb-account-management'] || {};
  const dailyAccount = {
    ...accountSource,
    title: '账户管理',
    filters: insertMediaFilter(accountSource.filters).map(field => (
      field.key === 'type' ? { ...field, options: accountTypes.length ? accountTypes : field.options } : field
    )),
    columns: insertMediaColumn(copyFields(accountSource.columns)),
    rows: accountRows,
    tableMinWidth: (accountSource.tableMinWidth || 2100) + 110,
    actions: copyFields(accountSource.actions),
    importTemplate: {
      filename: '广告账户导入模版.csv',
      headers: ['广告账户ID', '广告账户名称', '币种']
    },
    modals: {
      ...(accountSource.modals || {}),
      '上传广告账号': {
        title: '上传广告账号',
        size: 'md',
        selectMediaFirst: true,
        backdropAttr: 'data-account-upload-modal',
        notice: '请先选择媒体，再上传本地 Excel。模板仅含 A、B、C 三列：广告账户ID、广告账户名称、币种。',
        fields: [
          { key: 'media', label: '媒体', control: 'select', options: ALL_MEDIA, placeholder: '请选择媒体' },
          {
            key: 'file',
            label: '导入文件',
            control: 'upload',
            full: true,
            max: 1,
            multiple: false,
            accept: '.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            placeholder: '选择本地 Excel',
            hint: '仅支持 .xls / .xlsx，单文件。请先选择媒体后再上传。',
            startDisabled: true,
            unlockBy: 'media'
          }
        ]
      }
    }
  };

  const openingSource = configs['fb-account-opening'] || {};
  const dailyOpening = {
    ...openingSource,
    filters: asMultiselect(insertMediaFilter(copyFields(openingSource.filters), 'mediaChannel'), 'status', '选择开户状态'),
    columns: copyFields(openingSource.columns),
    rows: copyRows(openingSource.rows),
    actions: copyFields(openingSource.actions),
    defaultFilters: {
      status: '待确认账户类型和金额||待选择代理||已付款待开户||扣款异常'
    }
  };

  const assignSource = configs['fb-account-allocation'] || {};
  const assignRows = [
    ...withMedia(configs['fb-account-allocation']?.tabs?.[0]?.rows, 'Facebook'),
    ...withMedia(configs['tt-account-allocation']?.tabs?.[0]?.rows, 'TikTok'),
    ...withMedia(configs['google-account-allocation']?.tabs?.[0]?.rows, 'Google'),
    ...withMedia(configs['other-account-allocation']?.tabs?.[0]?.rows)
  ];
  const dailyAssign = {
    ...assignSource,
    tabs: (assignSource.tabs || []).map(tab => ({
      ...tab,
      filters: insertMediaFilter(copyFields(tab.filters)),
      columns: insertMediaColumn(copyFields(tab.columns)),
      actions: copyFields(tab.actions),
      tableMinWidth: (tab.tableMinWidth || 2140) + 110,
      rows: tab.id === 'log'
        ? assignRows.map((row, index) => ({ ...row, type: index % 2 ? '解除' : '分配', time: row.boundAt }))
        : assignRows
    }))
  };

  const extraRecharge = [
    {
      media: 'Facebook',
      orderId: 'AD20260902120010001',
      customerId: '102',
      customerName: 'adstest',
      merchantId: '1128',
      submitter: '管理员',
      submittedAt: '2026-09-02 12:00:10',
      accountId: '1261856769024844',
      accountName: 'maindanslapatte 11-GX',
      bindCard: '否',
      card: '-',
      currency: 'USD',
      agent: 'Panda',
      amount: '300',
      preTaxRate: '-',
      preTaxFee: '-',
      accountFeeRate: '3.00%',
      agentFeeRate: '0.00%',
      totalFee: '9',
      companyFee: '9',
      agentFee: '0',
      actualAmount: '291',
      walletCurrency: 'USD',
      walletAmount: '300',
      status: '待处理',
      completedAt: '-',
      remark: '待人工确认媒体加款结果',
      ops: ['标记状态', '重试', '人工取消']
    },
    {
      media: 'TikTok',
      orderId: 'AD20260902120110002',
      customerId: '3472',
      customerName: 'test金额变动',
      merchantId: '14229',
      submitter: '管理员',
      submittedAt: '2026-09-02 12:01:18',
      accountId: '7431074123113365521',
      accountName: 'HBXY-GG-TT-Amsterdam-05',
      bindCard: '否',
      card: '-',
      currency: 'USD',
      agent: 'Gimc',
      amount: '200',
      accountFeeRate: '1.00%',
      agentFeeRate: '0.00%',
      totalFee: '2',
      companyFee: '2',
      agentFee: '0',
      actualAmount: '198',
      walletCurrency: 'USD',
      walletAmount: '200',
      status: '待处理',
      completedAt: '-',
      remark: '待人工确认 TikTok 加款',
      ops: ['标记状态', '重试', '人工取消']
    },
    {
      media: 'Google',
      orderId: 'AD20260902120210003',
      customerId: '102',
      customerName: 'adstest',
      merchantId: '1128',
      submitter: '管理员',
      submittedAt: '2026-09-02 12:02:33',
      accountId: '6077344284',
      accountName: 'muxue-HTX0P',
      bindCard: '否',
      card: '-',
      currency: 'USD',
      agent: 'Gimc',
      amount: '150',
      preTaxRate: '-',
      preTaxFee: '-',
      accountFeeRate: '1.00%',
      agentFeeRate: '0.00%',
      totalFee: '1.5',
      companyFee: '1.5',
      agentFee: '0',
      actualAmount: '148.5',
      walletCurrency: 'USD',
      walletAmount: '150',
      status: '待人工处理',
      completedAt: '-',
      remark: '媒体回调异常，待人工处理',
      ops: ['标记状态', '重试', '人工取消']
    }
  ];

  function mergeOrderPage(kind, sources, extraRows) {
    const source = configs[sources[0].id] || {};
    const rows = sources.flatMap(item => withMedia(copyRows(configs[item.id]?.rows), item.media)).concat(extraRows || []);
    const statusOptions = Array.from(new Set([
      ...(source.filters || []).find(field => field.key === 'status')?.options || [],
      '待处理',
      '待人工处理',
      '充值中',
      '处理中',
      '蓝标金额确认',
      '完成',
      '失败',
      '人工取消'
    ]));
    return {
      ...source,
      confirmMediaMix: true,
      filters: asMultiselect(insertMediaFilter(copyFields(source.filters)), 'status', '选择状态').map(field => (
        field.key === 'status' ? { ...field, options: statusOptions } : field
      )),
      columns: insertMediaColumn(copyFields(source.columns)),
      actions: copyFields(source.actions),
      rows,
      tableMinWidth: (source.tableMinWidth || 2450) + 110,
      defaultFilters: {
        status: kind === '充值'
          ? '待处理||待人工处理||充值中'
          : kind === '清零'
            ? '处理中||蓝标金额确认||待处理'
            : '待处理'
      },
      footerNote: kind === '减款' ? '其他媒体无法获取广告账户余额，不支持减款。发起减款时其他媒体账户不可选。' : source.footerNote,
      modals: source.modals
    };
  }

  const dailyRecharge = mergeOrderPage('充值', [
    { id: 'fb-recharge-management', media: 'Facebook' },
    { id: 'tt-recharge-management', media: 'TikTok' },
    { id: 'google-recharge-management', media: 'Google' },
    { id: 'other-recharge-management' }
  ], extraRecharge);

  const dailyDeductionCustomers = [
    {
      id: '102',
      name: 'adstest',
      merchantId: '1128',
      accounts: [
        { id: '907805824316408', name: 'MX-B-08-729', media: 'Facebook', status: '可用', reason: '-', currency: 'USD', balance: '1,260.50', spend2d: '0.00', spendStatus: '无消耗', agent: 'Madhouse', type: 'Facebook-三不限' },
        { id: '6077344284', name: 'muxue-HTX0P', media: 'Google', status: '可用', reason: '-', currency: 'USD', balance: '495.00', spend2d: '0.00', spendStatus: '无消耗', agent: 'Gimc', type: 'Google-海外户' },
        { id: '343434', name: 'cestest', media: 'Snapchat', status: '可用', reason: '其他媒体不支持减款', currency: 'USD', balance: '-', spend2d: '-', spendStatus: '查不到', deductionDisabled: true, agent: 'it-test', type: '广告账户类型123' }
      ]
    },
    {
      id: '3472',
      name: 'test金额变动',
      merchantId: '14229',
      accounts: [
        { id: '1292368695505904', name: 'MX-G-12-620', media: 'Facebook', status: '可用', reason: '-', currency: 'USD', balance: '520.00', spend2d: '0.00', spendStatus: '无消耗', agent: 'Gimc', type: 'Facebook-三不限' },
        { id: '7325263652313890817', name: 'HHJC-TT-11-04', media: 'TikTok', status: '可用', reason: '-', currency: 'USD', balance: '35.86', spend2d: '0.00', spendStatus: '无消耗', agent: 'Madhouse', type: 'Tiktok-企业户' }
      ]
    }
  ];

  const dailyDeduction = mergeOrderPage('减款', [
    { id: 'fb-deduction-management', media: 'Facebook' },
    { id: 'tt-deduction-management', media: 'TikTok' },
    { id: 'google-deduction-management', media: 'Google' }
  ]);
  dailyDeduction.modals = {
    ...dailyDeduction.modals,
    '发起减款': {
      ...(dailyDeduction.modals?.['发起减款'] || { type: 'account-adjustment', kind: '减款', title: '发起减款' }),
      customers: dailyDeductionCustomers
    }
  };

  const dailyClear = mergeOrderPage('清零', [
    { id: 'fb-clear-management', media: 'Facebook' },
    { id: 'tt-clear-management', media: 'TikTok' },
    { id: 'google-clear-management', media: 'Google' },
    { id: 'other-clear-management' }
  ]);
  dailyClear.modals = {
    ...dailyClear.modals,
    '发起清零': {
      ...(dailyClear.modals?.['发起清零'] || { type: 'account-adjustment', kind: '清零', title: '发起清零' }),
      customers: [
        {
          id: '102',
          name: 'adstest',
          merchantId: '1128',
          accounts: [
            { id: '907805824316408', name: 'MX-B-08-729', media: 'Facebook', currency: 'USD', balance: '1,260.50', spend2d: '0.00', spendStatus: '无消耗' },
            { id: '6077344284', name: 'muxue-HTX0P', media: 'Google', currency: 'USD', balance: '495.00', spend2d: '0.00', spendStatus: '无消耗' },
            { id: '20260725', name: 'Outbrain_test_account', media: 'Outbrain', currency: 'USD', balance: '-', spend2d: '-', spendStatus: '查不到' }
          ]
        },
        {
          id: '3472',
          name: 'test金额变动',
          merchantId: '14229',
          accounts: [
            { id: '1349733090150935', name: 'IT - TEST -2M', media: 'Facebook', currency: 'USD', balance: '0.01', spend2d: '-', spendStatus: '查不到' },
            { id: '7325263652313890817', name: 'HHJC-TT-11-04', media: 'TikTok', currency: 'USD', balance: '35.86', spend2d: '0.00', spendStatus: '无消耗' },
            { id: '343434', name: 'cestest', media: 'Snapchat', currency: 'USD', balance: '-', spend2d: '-', spendStatus: '查不到' }
          ]
        }
      ]
    }
  };

  const feeSource = configs['fb-service-fee-config'] || {};
  const dailyFee = {
    ...feeSource,
    title: '服务费配置',
    filters: insertMediaFilter(copyFields(feeSource.filters)),
    columns: insertMediaColumn(copyFields(feeSource.columns)),
    actions: copyFields(feeSource.actions),
    tableMinWidth: (feeSource.tableMinWidth || 1350) + 110,
    rows: [
      ...withMedia(configs['fb-service-fee-config']?.rows, 'Facebook'),
      ...withMedia(configs['tt-service-fee-config']?.rows, 'TikTok'),
      ...withMedia(configs['google-service-fee-config']?.rows, 'Google'),
      ...withMedia(configs['other-service-fee-config']?.rows)
    ]
  };

  window.BESTADS_ADMIN_MODULE_CONFIGS = Object.assign({}, configs, {
    'daily-account-management': dailyAccount,
    'daily-account-opening': dailyOpening,
    'daily-account-allocation': dailyAssign,
    'daily-recharge-management': dailyRecharge,
    'daily-deduction-management': dailyDeduction,
    'daily-clear-management': dailyClear,
    'daily-service-fee-config': dailyFee
  });
})();
