(function () {
  const LANG_KEY = 'bestadsClientLang';
  const THEME_KEY = 'bestadsClientTheme';
  const activeTabByPage = {};
  const modalContext = {};
  let openingHighlightApplyId = '';

  const menuConfig = [
    {
      id: 'assets',
      mode: 'asset',
      title: { 'zh-CN': '资产管理', 'en-US': 'Asset Management' },
      items: [
        { id: 'account-management', icon: 'account', label: { 'zh-CN': '账户管理', 'en-US': 'Account' }, href: './account-management.html' },
        { id: 'wallet', icon: 'wallet', label: { 'zh-CN': '余额管理', 'en-US': 'Wallet' }, href: './wallet.html' },
        { id: 'operation-records', icon: 'records', label: { 'zh-CN': '操作记录', 'en-US': 'Operation Records' }, href: './operation-records.html' },
        { id: 'location-fee', icon: 'tax', label: { 'zh-CN': '税费明细', 'en-US': 'Tax Fee Details' }, href: './location-fee.html' },
        { id: 'introducer-daily-consume', icon: 'share', label: { 'zh-CN': '推荐返佣', 'en-US': 'Referral Rebate' }, href: './introducer-daily-consume.html' },
        { id: 'customer-rebate', icon: 'wallet', label: { 'zh-CN': '客户返点', 'en-US': 'Rebate' }, href: './customer-rebate.html' }
      ]
    },
    {
      id: 'users',
      mode: 'asset',
      title: { 'zh-CN': '用户管理', 'en-US': 'User' },
      items: [
        { id: 'sub-account-management', icon: 'users', label: { 'zh-CN': '子账号管理', 'en-US': 'Sub-account' }, href: './sub-account-management.html' },
        { id: 'role-management', icon: 'role', label: { 'zh-CN': '角色管理', 'en-US': 'Role' }, href: './role-management.html' }
      ]
    },
    {
      id: 'settings',
      mode: 'asset',
      title: { 'zh-CN': '设置', 'en-US': 'Settings' },
      items: [
        { id: 'auto-recharge-rules', icon: 'settings', label: { 'zh-CN': '自动充值设置', 'en-US': 'Auto Recharge Settings' }, href: './auto-recharge-rules.html' },
        { id: 'api-access', icon: 'api', label: { 'zh-CN': 'API 对接', 'en-US': 'API Integration' }, href: './api-access.html' }
      ]
    },
    {
      id: 'delivery',
      mode: 'ad',
      title: { 'zh-CN': '广告投放', 'en-US': 'Advertising' },
      items: [
        { id: 'meta-ads', icon: 'meta', label: { 'zh-CN': 'Meta', 'en-US': 'Meta' }, href: './meta-ads.html' }
      ]
    }
  ];

  function menuIcon(kind) {
    const paths = {
      account: '<circle cx="8" cy="5.5" r="2.2"/><path d="M3.2 13.2c.7-2.2 2.5-3.3 4.8-3.3s4.1 1.1 4.8 3.3"/>',
      wallet: '<rect x="1.8" y="3.6" width="12.4" height="8.8" rx="1.6"/><path d="M1.8 6.6h12.4M10.2 9.4h2"/>',
      records: '<path d="M3 13.2V2.8h6.2L13 6.4v6.8z"/><path d="M9.2 2.8v3.6H13M5 8.2h6M5 10.6h4"/>',
      tax: '<ellipse cx="8" cy="4.2" rx="5" ry="1.8"/><path d="M3 4.2v6.2c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V4.2M3 7.2c0 1 2.2 1.8 5 1.8s5-.8 5-1.8"/>',
      share: '<circle cx="4.2" cy="8" r="1.6"/><circle cx="11.8" cy="4.2" r="1.6"/><circle cx="11.8" cy="11.8" r="1.6"/><path d="M5.7 7.2 10.3 5M5.7 8.8l4.6 2.2"/>',
      users: '<circle cx="6" cy="5.4" r="2"/><circle cx="11.2" cy="6.2" r="1.5"/><path d="M2.4 13c.5-2.1 2-3.2 3.6-3.2s3.1 1.1 3.6 3.2M10 10.1c1.1.2 2 .9 2.4 2.4"/>',
      role: '<path d="M8 1.8 9.6 5l3.5.5-2.5 2.4.6 3.5L8 9.7 4.8 11.4l.6-3.5L2.9 5.5 6.4 5z"/>',
      settings: '<circle cx="8" cy="8" r="2"/><path d="M8 2.2v1.6M8 12.2v1.6M2.2 8h1.6M12.2 8h1.6M4 4l1.1 1.1M10.9 10.9 12 12M12 4l-1.1 1.1M5.1 10.9 4 12"/>',
      api: '<path d="M6.2 3.2 2.4 8l3.8 4.8M9.8 3.2 13.6 8 9.8 12.8"/>',
      meta: '<path d="M2.2 10.2c1.6-4.2 3.2-4.2 4.2-1.2 1-3 2.6-3 4.2 1.2"/>'
    };
    return `<svg class="menu-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[kind] || paths.account}</svg>`;
  }

  function pageMode(activeId) {
    const group = menuConfig.find((item) => item.items.some((entry) => entry.id === activeId));
    return group?.mode || 'asset';
  }

  const columnTranslations = {
    '申请ID': { 'zh-CN': '申请ID', 'en-US': 'Application ID' },
    '投放信息': { 'zh-CN': '投放信息', 'en-US': 'Campaign Info' },
    '账户数': { 'zh-CN': '账户数', 'en-US': 'Accounts' },
    '初始报价': { 'zh-CN': '初始报价', 'en-US': 'Initial Quote' },
    '开户费': { 'zh-CN': '开户费', 'en-US': 'Opening Fee' },
    '首充': { 'zh-CN': '首充', 'en-US': 'Initial Top-up' },
    '服务费': { 'zh-CN': '服务费', 'en-US': 'Service Fee' },
    '预收税费费率': { 'zh-CN': '预收税费费率', 'en-US': 'Prepaid Tax Rate' },
    '最终报价': { 'zh-CN': '最终报价', 'en-US': 'Final Quote' },
    '钱包扣款': { 'zh-CN': '钱包扣款', 'en-US': 'Wallet Charge' },
    '操作': { 'zh-CN': '操作', 'en-US': 'Actions' },
    'BM ID': { 'zh-CN': 'BM ID', 'en-US': 'BM ID' },
    'MCC': { 'zh-CN': 'MCC', 'en-US': 'MCC' },
    'BC': { 'zh-CN': 'BC', 'en-US': 'BC' },
    'BM名称': { 'zh-CN': 'BM名称', 'en-US': 'BM Name' },
    '时区和数量': { 'zh-CN': '时区和数量', 'en-US': 'Time Zone / Qty' },
    '申请时间': { 'zh-CN': '申请时间', 'en-US': 'Applied Time' },
    '状态': { 'zh-CN': '状态', 'en-US': 'Status' },
    '充值ID': { 'zh-CN': '充值ID', 'en-US': 'Recharge ID' },
    '减款ID': { 'zh-CN': '减款ID', 'en-US': 'Deduction ID' },
    '清零ID': { 'zh-CN': '清零ID', 'en-US': 'Clear ID' },
    '平台': { 'zh-CN': '平台', 'en-US': 'Platform' },
    '提交时间': { 'zh-CN': '提交时间', 'en-US': 'Submitted Time' },
    '广告账户ID': { 'zh-CN': '广告账户ID', 'en-US': 'Ad Account ID' },
    '广告账户': { 'zh-CN': '广告账户', 'en-US': 'Ad Account' },
    '广告账户名称': { 'zh-CN': '广告账户名称', 'en-US': 'Ad Account Name' },
    '广告账户币种': { 'zh-CN': '广告账户币种', 'en-US': 'Currency' },
    '充值金额': { 'zh-CN': '充值金额', 'en-US': 'Recharge Amount' },
    '减款金额': { 'zh-CN': '减款金额', 'en-US': 'Deduction Amount' },
    '清零金额': { 'zh-CN': '清零金额', 'en-US': 'Clear Amount' },
    '实际到账金额': { 'zh-CN': '实际到账金额', 'en-US': 'Actual Arrival' },
    '完成时间': { 'zh-CN': '完成时间', 'en-US': 'Completed Time' },
    '消耗日期': { 'zh-CN': '消耗日期', 'en-US': 'Spend Date' },
    '国家/地区': { 'zh-CN': '国家/地区', 'en-US': 'Country/Region' },
    '币种': { 'zh-CN': '币种', 'en-US': 'Currency' },
    '应税消耗': { 'zh-CN': '应税消耗', 'en-US': 'Taxable Spend' },
    '税率': { 'zh-CN': '税率', 'en-US': 'Tax Rate' },
    '估算税费': { 'zh-CN': '估算税费', 'en-US': 'Estimated Tax' },
    '计算季度': { 'zh-CN': '计算季度', 'en-US': 'Quarter' },
    '客户名称': { 'zh-CN': '客户名称', 'en-US': 'Customer' },
    '媒体': { 'zh-CN': '媒体', 'en-US': 'Media' },
    '消耗范围': { 'zh-CN': '消耗范围', 'en-US': 'Spend Range' },
    '消耗 (USD)': { 'zh-CN': '消耗 (USD)', 'en-US': 'Spend (USD)' },
    '消耗': { 'zh-CN': '消耗', 'en-US': 'Spend' },
    '吐点比例': { 'zh-CN': '吐点比例', 'en-US': 'Rebate Rate' },
    '佣金 (USD)': { 'zh-CN': '佣金 (USD)', 'en-US': 'Commission (USD)' },
    '结算月份': { 'zh-CN': '结算月份', 'en-US': 'Month' },
    '账户类型': { 'zh-CN': '账户类型', 'en-US': 'Account Type' },
    '返点比例': { 'zh-CN': '返点比例', 'en-US': 'Rebate Rate' },
    '入账金额 (USD)': { 'zh-CN': '入账金额 (USD)', 'en-US': 'Posted (USD)' },
    '钱包币种': { 'zh-CN': '钱包币种', 'en-US': 'Wallet Currency' },
    '汇率': { 'zh-CN': '汇率', 'en-US': 'Rate' },
    '钱包入账金额': { 'zh-CN': '钱包入账金额', 'en-US': 'Wallet Amount' },
    '账号名': { 'zh-CN': '账号名', 'en-US': 'Account' },
    '姓名': { 'zh-CN': '姓名', 'en-US': 'Name' },
    '绑定角色': { 'zh-CN': '绑定角色', 'en-US': 'Role' },
    '管理余额账户': { 'zh-CN': '管理余额账户', 'en-US': 'Balance Accounts' },
    '管理广告账户': { 'zh-CN': '管理广告账户', 'en-US': 'Ad Accounts' },
    '最近登录时间': { 'zh-CN': '最近登录时间', 'en-US': 'Last Login' },
    '创建时间': { 'zh-CN': '创建时间', 'en-US': 'Created Time' },
    '操作': { 'zh-CN': '操作', 'en-US': 'Actions' },
    '角色名': { 'zh-CN': '角色名', 'en-US': 'Role Name' },
    '绑定用户数': { 'zh-CN': '绑定用户数', 'en-US': 'Users' },
    '更新时间': { 'zh-CN': '更新时间', 'en-US': 'Updated Time' },
    '规则名称': { 'zh-CN': '规则名称', 'en-US': 'Rule Name' },
    '账户数': { 'zh-CN': '账户数', 'en-US': 'Accounts' },
    '生效时间': { 'zh-CN': '生效时间', 'en-US': 'Active Time' },
    '自动充值冷却期': { 'zh-CN': '自动充值冷却期', 'en-US': 'Cooldown' },
    '单日充值次数上限': { 'zh-CN': '单日充值次数上限', 'en-US': 'Daily Limit' },
    '开关': { 'zh-CN': '开关', 'en-US': 'On/Off' },
    '广告素材': { 'zh-CN': '广告素材', 'en-US': 'Creative' },
    '广告名称': { 'zh-CN': '广告名称', 'en-US': 'Ad Name' },
    '投放状态': { 'zh-CN': '投放状态', 'en-US': 'Status' },
    '广告组名称': { 'zh-CN': '广告组名称', 'en-US': 'Ad Set' },
    '花费金额': { 'zh-CN': '花费金额', 'en-US': 'Spend' },
    '展示次数': { 'zh-CN': '展示次数', 'en-US': 'Impressions' }
  };

  function lang() {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored) return stored;
    return document.documentElement.lang && document.documentElement.lang.toLowerCase().startsWith('en') ? 'en-US' : 'zh-CN';
  }

  function theme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function text(value) {
    if (value == null) return '';
    if (typeof value === 'object' && !Array.isArray(value)) return value[lang()] || value['zh-CN'] || value['en-US'] || '';
    return String(value);
  }

  function pagePack(pageId) {
    const all = window.BESTADS_CLIENT_PAGES || {};
    return all.i18n?.[lang()]?.pages?.[pageId] || all.i18n?.['zh-CN']?.pages?.[pageId] || {};
  }

  function commonPack() {
    const all = window.BESTADS_CLIENT_PAGES || {};
    return all.i18n?.[lang()]?.common || all.i18n?.['zh-CN']?.common || {};
  }

  function tCommon(key, values) {
    let value = commonPack()[key] || key;
    Object.keys(values || {}).forEach((name) => {
      value = value.replace(`{${name}}`, values[name]);
    });
    return value;
  }

  function columnLabel(column) {
    return text(columnTranslations[column] || column);
  }

  function optionLabel(option) {
    if (option === '启用' || option === '停用' || option === '完成' || option === '失败' || option === '处理中') return statusI18n(option);
    if (option === '3 小时') return lang() === 'zh-CN' ? option : '3 hours';
    if (option === '1 小时') return lang() === 'zh-CN' ? option : '1 hour';
    if (option === '3 次/日') return lang() === 'zh-CN' ? option : '3 / day';
    const flowMap = {
      '充值预留': 'Recharge reserve',
      '税费扣减': 'Tax offset',
      '钱包补入': 'Wallet top-up',
      '退回钱包': 'Returned to wallet',
      '入账': 'Credit',
      '出账': 'Debit'
    };
    if (lang() !== 'zh-CN' && flowMap[option]) return flowMap[option];
    return option;
  }

  function tPage(pageId, key) {
    return pagePack(pageId)[key] || key;
  }

  function html(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function openingTimezoneLabel(value) {
    const textValue = String(value || '').trim();
    if (!textValue || textValue === '-') return textValue || '-';
    if (/GMT[+-]\d{2}:\d{2}/i.test(textValue)) return textValue;
    const offset = {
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
    }[textValue];
    return offset ? `${textValue} ${offset}` : textValue;
  }

  function pageShareConfig() {
    const fallback = {
      url: { value: 'https://123123', status: '启用' },
      email: { value: '123@gmail.com', status: '启用' }
    };
    const normalizeItem = (item, fallbackItem) => ({
      value: String(item?.storedValue || item?.value || fallbackItem.value).trim() || fallbackItem.value,
      status: item?.status === '停用' ? '停用' : '启用'
    });
    try {
      const raw = localStorage.getItem('bestads-page-share') || localStorage.getItem('bestads-page-share-url');
      if (!raw) return fallback;
      const data = JSON.parse(raw);
      if (data.url && typeof data.url === 'object') {
        return {
          url: normalizeItem(data.url, fallback.url),
          email: normalizeItem(data.email, fallback.email)
        };
      }
      return {
        url: normalizeItem({
          value: data.url,
          storedValue: data.storedUrl || data.url,
          status: data.status
        }, fallback.url),
        email: fallback.email
      };
    } catch (error) {
      return fallback;
    }
  }

  function pageShareCopyButton(value) {
    return `<button type="button" class="client-share-link" data-page-share-copy data-page-share-value="${html(value)}">${html(value)}</button>`;
  }

  function pageShareTipHtml(options = {}) {
    const config = pageShareConfig();
    const prefix = options.prefix || '最多20个Pages。';
    const urlEnabled = config.url.status === '启用' && config.url.value;
    const emailEnabled = config.email.status === '启用' && config.email.value;
    if (!urlEnabled && !emailEnabled) return `${prefix}没有可留空。`;
    if (urlEnabled && emailEnabled) {
      return `${prefix}请必须把Page分享给 ${pageShareCopyButton(config.url.value)}，或者把 ${pageShareCopyButton(config.email.value)} 邀请到Page所在的BM中。`;
    }
    if (urlEnabled) return `${prefix}请必须把Page分享给 ${pageShareCopyButton(config.url.value)}。`;
    return `${prefix}请必须把 ${pageShareCopyButton(config.email.value)} 邀请到Page所在的BM中。`;
  }

  function pageIdFromDocument() {
    return document.body.dataset.clientPage || location.pathname.split('/').pop().replace('.html', '') || 'index';
  }

  function modeSwitchHtml(activeId, classPrefix) {
    const mode = pageMode(activeId);
    const assetLabel = lang() === 'zh-CN' ? '资产' : 'Asset';
    const adLabel = lang() === 'zh-CN' ? '广告' : 'Ad';
    return `
      <div class="${classPrefix}mode-switch">
        <a class="${classPrefix}mode-seg ${mode === 'asset' ? 'active' : ''}" href="./wallet.html">${assetLabel}</a>
        <a class="${classPrefix}mode-seg ${mode === 'ad' ? 'active' : ''}" href="./meta-ads.html">${adLabel}</a>
      </div>
    `;
  }

  function renderMenuInto(sidebar, activeId) {
    if (!sidebar) return;
    const mode = pageMode(activeId);
    sidebar.innerHTML = `
      <div class="client-brand">
        <span class="client-brand-mark"></span>
        <span class="client-brand-name">BESTADS</span>
      </div>
      ${modeSwitchHtml(activeId, 'client-')}
      <nav class="client-nav">
        ${menuConfig.filter((group) => group.mode === mode).map((group) => `
          <section class="client-nav-group">
            <div class="client-nav-title">${html(text(group.title))}</div>
            ${group.items.map((item) => `
              <a class="client-nav-item ${item.id === activeId ? 'active' : ''}" href="${item.href}" data-client-menu-item="${item.id}">${menuIcon(item.icon)}<span>${html(text(item.label))}</span></a>
            `).join('')}
          </section>
        `).join('')}
      </nav>
    `;
  }

  function renderLegacyMenu(activeId) {
    const mode = pageMode(activeId);
    document.querySelectorAll('aside.sidebar').forEach((sidebar) => {
      sidebar.innerHTML = `
        <div class="brand">
          <span class="brand-mark"></span>
          <span class="brand-name">BESTADS</span>
        </div>
        ${modeSwitchHtml(activeId, '')}
        <nav>
          ${menuConfig.filter((group) => group.mode === mode).map((group) => `
            <section class="menu-group">
              <div class="menu-title">${html(text(group.title))}</div>
              ${group.items.map((item) => `
                <a class="menu-item ${item.id === activeId ? 'active' : ''}" href="${item.href}" data-client-menu-item="${item.id}">${menuIcon(item.icon)}<span>${html(text(item.label))}</span></a>
              `).join('')}
            </section>
          `).join('')}
        </nav>
      `;
    });
  }

  function applyLegacyMenuClassMap() {
    if (document.getElementById('clientLegacyMenuStyle')) return;
    const style = document.createElement('style');
    style.id = 'clientLegacyMenuStyle';
    style.textContent = `
      aside.sidebar { width: 248px; padding: 0; background: #fff; }
      .app > .main { margin-left: 248px; }
      aside.sidebar .brand { width: 248px; height: 64px; padding: 0 16px; gap: 8px; }
      aside.sidebar .brand-mark { width: 16px; height: 16px; border-radius: 3px; background: #e11d48; transform: rotate(45deg); }
      aside.sidebar .brand-name { color: #171818; font-size: 16px; font-weight: 700; letter-spacing: .04em; }
      aside.sidebar .mode-switch { width: 232px; height: 38px; margin: 6px 8px 12px; padding: 3px; display: grid; grid-template-columns: 1fr 1fr; gap: 0; border-radius: 9px; background: #eff2f8; }
      aside.sidebar .mode-seg { height: 32px; border-radius: 6px; color: #5c5c5c; display: flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 510; text-decoration: none; }
      aside.sidebar .mode-seg.active { background: #fff; color: #0a0a0a; }
      aside.sidebar nav { width: 232px; margin: 0 8px; }
      aside.sidebar .menu-group { width: 100%; margin: 0; }
      aside.sidebar .menu-title { height: 32px; padding: 4px 8px 0; color: #b0b0b0; font-size: 12px; font-weight: 400; }
      aside.sidebar .menu-item { width: 224px; height: 32px; margin: 0 0 6px; padding: 6px 8px 6px 16px; border-radius: 8px; color: #5c5c5c; font-size: 14px; font-weight: 400; gap: 8px; line-height: 16px; }
      aside.sidebar .menu-icon { width: 17px; height: 17px; flex: 0 0 17px; }
      aside.sidebar .menu-item.active { background: #0a0a0a; color: #fff; font-weight: 400; }
      body.theme-dark aside.sidebar { background: #111827; }
      body.theme-dark aside.sidebar .brand-name,
      body.theme-dark aside.sidebar .menu-item,
      body.theme-dark aside.sidebar .mode-seg { color: #cbd5e1; }
      body.theme-dark aside.sidebar .menu-title { color: #98a2b3; }
      body.theme-dark aside.sidebar .mode-switch { background: #1e293b; }
      body.theme-dark aside.sidebar .mode-seg.active { background: #0a0a0a; color: #fff; }
      body.theme-dark aside.sidebar .menu-item.active { background: #0a0a0a; color: #fff; }
    `;
    document.head.appendChild(style);
  }

  function applyLanguageToDocument() {
    document.documentElement.lang = lang() === 'zh-CN' ? 'zh-CN' : 'en';
  }

  function applyTheme(themeName) {
    document.body.classList.toggle('theme-dark', themeName === 'dark');
    localStorage.setItem(THEME_KEY, themeName);
    document.querySelectorAll('[data-client-theme-label]').forEach((el) => {
      el.textContent = themeName === 'dark' ? (lang() === 'zh-CN' ? '浅色模式' : 'Light Mode') : (lang() === 'zh-CN' ? '暗黑模式' : 'Dark Mode');
    });
  }

  function renderShell(pageId) {
    const app = document.getElementById('clientApp');
    if (!app) {
      applyLegacyMenuClassMap();
      renderLegacyMenu(pageId);
      return false;
    }
    app.className = 'client-app';
    app.innerHTML = `
      <aside class="client-sidebar" id="clientSidebar"></aside>
      <main class="client-main">
        <header class="client-topbar">
          <h1 class="client-page-title" id="clientPageTitle"></h1>
          <div class="client-top-actions">
            <span class="client-wallet-value">-2512.38USD</span>
            <button class="client-top-link theme" type="button" data-client-action="toggle-theme" data-client-theme-label></button>
            <button class="client-icon-button" type="button" aria-label="Notifications">!</button>
            <button class="client-top-link" type="button" data-client-action="toggle-language" data-client-lang-label></button>
            <div class="client-user-menu" data-client-user-menu>
              <button type="button" class="client-user-button" data-client-user-toggle aria-haspopup="menu" aria-expanded="false">
                <span class="client-avatar">A</span>
                <span class="client-user-name">${lang() === 'zh-CN' ? '客户' : 'Customer'}</span>
                <span class="client-user-chevron">⌄</span>
              </button>
              <div class="client-user-dropdown" role="menu">
                <button type="button" role="menuitem" data-client-email-action="open-settings">
                  <span>✉</span>
                  <span>${lang() === 'zh-CN' ? '邮件与邮箱' : 'Email & Mailbox'}</span>
                </button>
              </div>
            </div>
          </div>
        </header>
        <div class="client-content">
          <section class="client-page-card">
            <div id="clientPageMount"></div>
          </section>
        </div>
      </main>
      <div id="clientShellModal" class="client-modal-root" aria-hidden="true"></div>
      <div id="clientShellToast" class="client-shell-toast" role="status"></div>
    `;
    renderMenuInto(document.getElementById('clientSidebar'), pageId);
    return true;
  }

  function updateShellLabels(pageId) {
    const pageTitle = pagePack(pageId).title || '';
    const titleEl = document.getElementById('clientPageTitle');
    if (titleEl) titleEl.textContent = pageTitle;
    document.title = `${pageTitle || 'BestAds'} - BestAds`;
    document.querySelectorAll('[data-client-lang-label]').forEach((el) => {
      el.textContent = lang() === 'zh-CN' ? '中文' : 'English';
    });
    document.querySelectorAll('.client-user-name').forEach((el) => {
      el.textContent = lang() === 'zh-CN' ? '客户' : 'Customer';
    });
    document.querySelectorAll('[data-client-email-action="open-settings"] span:last-child').forEach((el) => {
      el.textContent = lang() === 'zh-CN' ? '邮件与邮箱' : 'Email & Mailbox';
    });
    applyTheme(theme());
  }

  function renderToolbar(pageId, toolbar, actions) {
    const fields = (toolbar || []).map((item) => {
      if (item.type === 'range') {
        return `
          <label class="client-range">
            <input type="text" value="${html(item.start)}" placeholder="${html(tPage(pageId, item.startKey))}">
            <span>-</span>
            <input type="text" value="${html(item.end)}" placeholder="${html(tPage(pageId, item.endKey))}">
          </label>
        `;
      }
      if (item.type === 'select') {
        const placeholder = item.commonKey ? tCommon(item.commonKey) : tPage(pageId, item.key);
        return `
          <select class="client-select">
            ${(item.options || ['']).map((option, index) => `<option value="${html(option)}">${html(index === 0 && option === '' ? placeholder : optionLabel(option))}</option>`).join('')}
          </select>
        `;
      }
      return `<input class="client-input" type="text" placeholder="${html(tPage(pageId, item.key))}">`;
    }).join('');

    const actionHtml = (actions || []).map((action) => {
      if (action.kind === 'query') return `<button class="client-button primary" type="button" data-client-page-action="query">${html(tCommon('query'))}</button>`;
      if (action.kind === 'search') return `<button class="client-button primary" type="button" data-client-page-action="query">${html(tCommon('search'))}</button>`;
      if (action.kind === 'export') return `<button class="client-button" type="button" data-client-page-action="export">${html(tCommon('export'))}</button>`;
      return `<button class="client-button ${action.primary ? 'primary' : ''}" type="button" data-client-page-action="${html(action.action)}">${html(tPage(pageId, action.labelKey))}</button>`;
    }).join('');

    return `
      <div class="client-toolbar compact">
        ${fields}
        <span class="client-toolbar-spacer"></span>
        <span class="client-toolbar-actions">${actionHtml}</span>
      </div>
    `;
  }

  function tag(status) {
    const normalized = String(status || '');
    const cls = /启用|完成|成功|已付款|已扣款|投放中/.test(normalized) ? 'success' : /失败|取消|退款|已暂停/.test(normalized) ? 'failed' : 'warning';
    const label = statusI18n(normalized);
    return `<span class="client-tag ${cls}">${html(label)}</span>`;
  }

  function statusI18n(status) {
    if (lang() === 'zh-CN') return status;
    const map = {
      '启用': 'Enabled',
      '停用': 'Disabled',
      '完成': 'Completed',
      '失败': 'Failed',
      '处理中': 'Processing',
      '待确认': 'Awaiting Confirmation',
      '待运营审核': 'Pending Review',
      '待确认账户类型和金额': 'Pending Type & Amount',
      '待选择代理': 'Pending Agent',
      '待客户确认付款': 'Payment Confirmation',
      '已付款待开户': 'Paid, Opening',
      '开户成功': 'Opened',
      '部分成功': 'Partial Success',
      '开户取消': 'Canceled',
      '扣款异常': 'Payment Exception',
      '投放中': 'Active',
      '已暂停': 'Paused'
    };
    return map[status] || status;
  }

  function clientOpeningStatus(row) {
    const status = String(row?.openingStatus || row?.status || '');
    if (status === '待客户确认付款' || status === '待确认') return '待确认';
    if (status === '开户成功' || status === '部分成功' || status === '完成') return '完成';
    if (status === '开户取消' || status === '失败' || status === '审核不通过') return '失败';
    return '处理中';
  }

  function openingIsPaymentProcessing(row) {
    return row?.openingStatus === '扣款异常' || row?.paymentStatus === '部分扣款失败';
  }

  function renderCell(cell) {
    if (cell && typeof cell === 'object' && !Array.isArray(cell) && Object.prototype.hasOwnProperty.call(cell, 'status')) {
      return tag(cell.status);
    }
    return html(cell);
  }

  function renderTable(columns, rows, rowRenderer) {
    const body = rows.length
      ? rows.map((row, index) => rowRenderer ? rowRenderer(row, index) : `<tr>${row.map((cell) => `<td>${renderCell(cell)}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columns.length}"><div class="client-empty">${html(tCommon('empty'))}</div></td></tr>`;
    return `
      <div class="client-table-wrap">
        <table class="client-table">
          <thead>
            <tr>${columns.map((column) => `<th>${html(columnLabel(column))}</th>`).join('')}</tr>
          </thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      <div class="client-pagination">
        <span>${html(tCommon('total', { count: rows.length }))}</span>
        <span class="client-page-number">1</span>
        <select class="client-select" style="width: 96px;"><option>${html(tCommon('pageSize'))}</option></select>
      </div>
    `;
  }

  function openingRowActions(pageId, row, index) {
    const actions = [
      { label: tPage(pageId, 'viewDetail'), action: 'opening-view', index }
    ];
    if (row.status === '待确认' || row.openingStatus === '待客户确认付款') {
      actions.splice(1, 0, { label: tPage(pageId, 'confirmPayment'), action: 'opening-confirm', index, primary: true });
    }
    return rowActions(actions);
  }

  function openingClientFeeVisible(row) {
    const status = String(row?.openingStatus || '');
    if (['待确认账户类型和金额', '待选择代理', '待运营审核'].includes(status)) return false;
    const quote = String(row?.finalQuote || '').trim();
    return Boolean(quote && quote !== '-' && quote !== '待运营确认');
  }

  function openingClientFeeText(row, key) {
    return openingClientFeeVisible(row) ? (row?.[key] || '-') : '-';
  }

  function openingClientRateText(row, key) {
    if (!openingClientFeeVisible(row)) return '-';
    if (!['开户成功', '部分成功'].includes(String(row?.openingStatus || ''))) return '-';
    return row?.[key] || '-';
  }

  function renderOpeningRecords(pageId, data) {
    const rows = data.rows || [];
    const columns = ['申请ID', '媒体', '投放信息', '账户数', '最终报价', '开户费', '首充', '服务费', '预收税费费率', '钱包扣款', '状态', '广告账户', '操作'];
    return renderTable(columns, rows, (row, index) => `
      <tr${row.applyId === openingHighlightApplyId ? ' id="opening-apply-highlight" class="is-highlight"' : ''}>
        <td>${html(row.applyId || '-')}</td>
        <td>${html(row.mediaChannel || '-')}</td>
        <td class="client-wrap-cell">
          <div class="client-cell-stack">
            <strong>${html(row.url || '-')}</strong>
            ${row.pageLink && row.pageLink !== '-' ? `<span>Page ${html(row.pageLink)}</span>` : ''}
            <span>${html([row.country, openingTimezoneLabel(row.timezone)].filter(Boolean).join(' · ') || '-')}</span>
            <span>${html([row.dailyBudget, openingCategoryLabel(row.category)].filter(Boolean).join(' · ') || '-')}</span>
          </div>
        </td>
        <td>${html(row.accountCount || '-')}</td>
        <td>${html(openingClientFeeText(row, 'finalQuote'))}</td>
        <td>${html(openingClientFeeText(row, 'openingFee'))}</td>
        <td>${html(openingClientFeeText(row, 'precharge'))}</td>
        <td>${html(openingClientRateText(row, 'serviceRate'))}</td>
        <td>${html(openingClientRateText(row, 'preTaxRate'))}</td>
        <td>${html(openingClientFeeVisible(row) ? (row.walletCharge || '-') : '-')}</td>
        <td>${tag(clientOpeningStatus(row))}</td>
        <td class="client-wrap-cell">${html(row.accountInfo || '-')}</td>
        <td class="client-actions-cell">${openingRowActions(pageId, row, index)}</td>
      </tr>
    `);
  }

  function renderOperationRecords(pageId, data) {
    const tabId = activeTabByPage[pageId] || data.defaultTab;
    const tabs = data.tabs || [];
    const active = tabs.find((tab) => tab.id === tabId) || tabs[0];
    const labels = pagePack(pageId).tabs || [];
    return `
      <div class="client-page-stack">
        <div class="client-tabs">
          ${tabs.map((tab) => `<button class="client-tab ${tab.id === active.id ? 'active' : ''}" type="button" data-client-tab="${tab.id}">${html(labels[tab.labelKey] || tab.id)}</button>`).join('')}
        </div>
        ${renderToolbar(pageId, active.toolbar, active.actions)}
        ${active.id === 'opening' ? renderOpeningRecords(pageId, active) : renderTable(active.columns, active.rows)}
      </div>
    `;
  }

  function renderLocationFee(pageId, data) {
    const page = pagePack(pageId);
    const tabId = activeTabByPage[pageId] || data.defaultTab || 'detail';
    const tabs = data.tabs || [];
    const active = tabs.find((tab) => tab.id === tabId) || tabs[0] || {};
    const labels = page.tabs || [];
    const metaHelpUrl = 'https://business.facebook.com/business/help/1238737454289085';
    return `
      <div class="client-page-stack">
        <div class="client-summary-grid four">
          ${data.summary.map(([key, value]) => `
            <div class="client-summary-item${key === 'prepaidPool' ? ' is-clickable' : ''}"${key === 'prepaidPool' ? ' data-client-tab="pool" role="button" tabindex="0"' : ''}>
              <div class="client-summary-label">${html(page[key])}${key === 'prepaidPool' ? `<span class="client-summary-hint">${html(labels[1] || '')}</span>` : ''}</div>
              <div class="client-summary-value">${html(value)}</div>
            </div>
          `).join('')}
        </div>
        <div class="client-note">
          <div class="client-note-title">${html(page.noticeTitle)}</div>
          <p>${html(page.noticeReserve)}</p>
          <p><a class="client-note-link" href="${html(metaHelpUrl)}" target="_blank" rel="noopener noreferrer">${html(page.noticeOfficial)}</a></p>
          <p>${html(page.notice1)}</p>
          <p>${html(page.notice2)}</p>
          <p>${html(page.notice3)}</p>
        </div>
        <div class="client-summary-grid">
          ${data.reference.map(([key, value]) => `
            <div class="client-summary-item">
              <div class="client-summary-label">${html(page[key])}</div>
              <div class="client-summary-value">${html(value)}</div>
            </div>
          `).join('')}
        </div>
        <div class="client-tabs">
          ${tabs.map((tab) => `<button class="client-tab ${tab.id === active.id ? 'active' : ''}" type="button" data-client-tab="${tab.id}">${html(labels[tab.labelKey] || tab.id)}</button>`).join('')}
        </div>
        ${renderToolbar(pageId, active.toolbar, active.actions)}
        ${renderTable(active.columns || [], (active.rows || []).map((row) => row.map((cell) => optionLabel(cell))))}
      </div>
    `;
  }

  function renderReferral(pageId, data) {
    const page = pagePack(pageId);
    const currency = data.defaultCurrency || 'USD';
    return `
      <div class="client-page-stack">
        ${renderToolbar(pageId, data.toolbar, data.actions)}
        <div class="client-summary-grid">
          ${data.summary.map(([key, value]) => `
            <div class="client-summary-item">
              <div class="client-summary-label">${html(String(page[key] || '').replace('{currency}', currency))}</div>
              <div class="client-summary-value">${html(value)}</div>
            </div>
          `).join('')}
        </div>
        <div class="client-note"><p>${html(page.disclaimer)}</p></div>
        ${renderTable(data.columns, data.rows)}
      </div>
    `;
  }

  function rowActions(actions) {
    return `<span class="client-action-row">${actions.map((action) => `<button class="client-link ${action.danger ? 'danger' : ''} ${action.primary ? 'primary' : ''}" type="button" data-client-page-action="${html(action.action)}" data-row-index="${action.index}">${html(action.label)}</button>`).join('')}</span>`;
  }

  function numberFromText(value) {
    const amount = Number(String(value || '').replace(/,/g, '').replace(/[^\d.-]/g, ''));
    return Number.isFinite(amount) ? amount : 0;
  }

  window.BESTADS_OPENING_FEE = window.BESTADS_OPENING_FEE || { openingFeePerAccount: 30, prechargePerAccount: 550, currency: 'USD' };
  window.BESTADS_CLIENT_MERCHANT_ID = window.BESTADS_CLIENT_MERCHANT_ID || '1128';
  window.BESTADS_WALLET_FX = window.BESTADS_WALLET_FX || { USD: 1, EUR: 0.92, GBP: 0.78, HKD: 7.8 };
  window.BESTADS_CLIENT_WALLET = window.BESTADS_CLIENT_WALLET || { currency: 'USD', available: 5000 };

  const OPENING_CATEGORIES = [
    { zh: '健身与运动', en: 'Fitness & Sports' },
    { zh: '母婴与亲子', en: 'Baby Kids & Parenting' },
    { zh: '时尚与服装', en: 'Fashion & Apparel' },
    { zh: '户外园艺与 DIY', en: 'Outdoor Garden & DIY' },
    { zh: '玩具与游戏', en: 'Toys & Games' },
    { zh: '宠物用品', en: 'Pet Supplies' },
    { zh: '电子产品与智能设备', en: 'Electronics & Smart Gadgets' },
    { zh: '美妆与个护', en: 'Beauty & Personal Care' },
    { zh: '汽配与工具', en: 'Automotive & Tools' },
    { zh: '珠宝腕表与配饰', en: 'Jewelry Watches & Accessories' },
    { zh: '家居厨房与生活', en: 'Home Kitchen & Living' },
    { zh: '口服健康保健与营养', en: 'Oral Health Wellness & Nutrition' },
    { zh: '非口服健康保健与营养', en: 'Non-Oral Health Wellness & Nutrition' },
    { zh: '其他', en: 'Other' }
  ];

  function openingCategoryLabel(value) {
    const item = OPENING_CATEGORIES.find((entry) => entry.zh === value);
    if (!item) return value || '-';
    return lang() === 'zh-CN' ? item.zh : item.en;
  }

  function openingCategoryOptions() {
    const empty = lang() === 'zh-CN' ? '请选择投放品类' : 'Please select category';
    return `<option value="">${html(empty)}</option>${OPENING_CATEGORIES.map((item) => `<option value="${html(item.zh)}">${html(openingCategoryLabel(item.zh))}</option>`).join('')}`;
  }

  function clientWalletCurrency() {
    return window.BESTADS_CLIENT_WALLET?.currency || 'USD';
  }

  function convertClientAmount(amount, from, to) {
    const rates = window.BESTADS_WALLET_FX || { USD: 1, EUR: 0.92, GBP: 0.78, HKD: 7.8 };
    return Number(amount || 0) * ((Number(rates[to] || 1)) / (Number(rates[from] || 1)));
  }

  function clientOpeningFeeQuote(count) {
    const fee = window.BESTADS_OPENING_FEE || {};
    const n = Math.max(1, Number(count) || 1);
    const openingFeePerAccount = Number(fee.openingFeePerAccount != null ? fee.openingFeePerAccount : fee.amount) || 0;
    const prechargePerAccount = Number(fee.prechargePerAccount) || 0;
    return {
      openingFeePerAccount,
      prechargePerAccount,
      openingFee: openingFeePerAccount * n,
      precharge: prechargePerAccount * n,
      currency: fee.currency || 'USD'
    };
  }

  function estimateOpeningQuoteBreakdown(root = document) {
    const modal = root.querySelector?.('[data-opening-apply-modal]') || root;
    const currency = modal.querySelector?.('[data-opening-currency]')?.value || 'USD';
    const countRaw = modal.querySelector?.('[data-opening-count]')?.value || '';
    const count = Number(String(countRaw).trim());
    const ready = Number.isInteger(count) && count >= 1 && count <= 20;
    if (!ready) return { ready: false, matched: false, openingFee: 0, precharge: 0, total: 0 };
    const site = clientOpeningFeeQuote(count);
    const wallet = clientWalletCurrency();
    const walletTotal = convertClientAmount(site.openingFee, 'USD', wallet) + convertClientAmount(site.precharge, currency, wallet);
    return { ready: true, matched: true, openingFee: site.openingFee, precharge: site.precharge, total: walletTotal, walletCurrency: wallet };
  }

  function estimateOpeningQuote(dailyBudget, accountCount, category) {
    return estimateOpeningQuoteBreakdown().total;
  }

  function formatQuoteAmount(amount, currency) {
    const unit = currency || document.querySelector('[data-opening-currency]')?.value || 'USD';
    return `${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${unit}`;
  }

  function openingAccountCurrency(root = document) {
    return root.querySelector('[data-opening-currency]')?.value || 'USD';
  }

  function openingDailyBudgetValue(root = document) {
    return String(root.querySelector('[data-opening-budget]')?.value || '').trim() || '300';
  }

  function syncOpeningBudgetCurrency(root = document) {
    const suffix = root.querySelector('[data-opening-budget-currency]');
    if (suffix) suffix.textContent = openingAccountCurrency(root);
  }

  function syncOpeningEstimate(root = document) {
    const target = root.querySelector('[data-opening-estimate]');
    if (!target) return;
    const modal = root.querySelector('[data-opening-apply-modal]') || root;
    const currency = openingAccountCurrency(modal);
    const wallet = clientWalletCurrency();
    syncOpeningBudgetCurrency(modal);
    const breakdown = estimateOpeningQuoteBreakdown(modal);
    const openingFeeTarget = root.querySelector('[data-opening-estimate-opening]');
    const prechargeTarget = root.querySelector('[data-opening-estimate-precharge]');
    const categorySel = modal.querySelector('[data-opening-category]');
    if (categorySel?.value) categorySel.style.outline = '';
    if (!breakdown.ready) {
      target.textContent = '-';
      if (openingFeeTarget) openingFeeTarget.textContent = '-';
      if (prechargeTarget) prechargeTarget.textContent = '-';
      return;
    }
    if (openingFeeTarget) {
      openingFeeTarget.textContent = wallet === 'USD'
        ? formatQuoteAmount(breakdown.openingFee, 'USD')
        : `${formatQuoteAmount(convertClientAmount(breakdown.openingFee, 'USD', wallet), wallet)}（标价 ${formatQuoteAmount(breakdown.openingFee, 'USD')}）`;
    }
    target.textContent = formatQuoteAmount(breakdown.total, wallet);
    if (prechargeTarget) prechargeTarget.textContent = formatQuoteAmount(breakdown.precharge, currency);
  }

  function parseBmIds(value) {
    return Array.from(new Set(String(value || '').split(/[\s,，]+/).map((item) => item.trim()).filter(Boolean)));
  }

  const OPENING_ASSET_SAMPLES = {
    Facebook: '121212345678901, 898989765432101',
    Google: '123-456-7890, 987-654-3210',
    TikTok: '7012345678901234567, 7098765432109876543'
  };

  function openingAssetMeta(media) {
    if (media === 'Facebook') {
      return {
        label: 'BM ID',
        required: true,
        placeholder: '多个 BM ID 可用逗号或空格分隔',
        tip: '至少填写 1 个。Facebook Business Manager 的数字 ID，例如 121212345678901。多个用逗号或空格分隔。',
        empty: '暂未识别到 BM ID',
        sample: OPENING_ASSET_SAMPLES.Facebook
      };
    }
    if (media === 'Google') {
      return {
        label: 'MCC',
        placeholder: '多个 MCC 可用逗号或空格分隔',
        tip: 'Google 经理账号（MCC），例如 123-456-7890。多个用逗号或空格分隔。没有可留空。',
        empty: '暂未识别到 MCC',
        sample: OPENING_ASSET_SAMPLES.Google
      };
    }
    if (media === 'TikTok') {
      return {
        label: 'BC',
        placeholder: '多个 BC 可用逗号或空格分隔',
        tip: 'TikTok Business Center 的数字 ID。多个用逗号或空格分隔。没有可留空。',
        empty: '暂未识别到 BC',
        sample: OPENING_ASSET_SAMPLES.TikTok
      };
    }
    return null;
  }

  function isKnownAssetSample(value) {
    const normalized = String(value || '').trim();
    return !normalized || Object.values(OPENING_ASSET_SAMPLES).includes(normalized);
  }

  function openingTimezones() {
    return [
      { label: 'China/Shanghai GMT+08:00', keys: 'shanghai 上海 china 中国 beijing 北京 asia/shanghai' },
      { label: 'China/Hong_Kong GMT+08:00', keys: 'hongkong hong kong 香港 hk' },
      { label: 'Singapore GMT+08:00', keys: 'singapore 新加坡' },
      { label: 'Japan/Tokyo GMT+09:00', keys: 'tokyo 东京 japan 日本' },
      { label: 'Korea/Seoul GMT+09:00', keys: 'seoul 首尔 korea 韩国' },
      { label: 'Australia/Sydney GMT+10:00', keys: 'sydney 悉尼 australia 澳大利亚' },
      { label: 'Asia/Bangkok GMT+07:00', keys: 'bangkok 曼谷 thailand 泰国' },
      { label: 'Asia/Dubai GMT+04:00', keys: 'dubai 迪拜 uae 阿联酋' },
      { label: 'Europe/London GMT+00:00', keys: 'london 伦敦 uk britain 英国 gmt utc' },
      { label: 'Europe/Paris GMT+01:00', keys: 'paris 巴黎 france 法国' },
      { label: 'Europe/Amsterdam GMT+01:00', keys: 'amsterdam 阿姆斯特丹 netherlands 荷兰' },
      { label: 'Europe/Berlin GMT+01:00', keys: 'berlin 柏林 germany 德国' },
      { label: 'America/New_York GMT-05:00', keys: 'new york newyork 纽约 eastern est 美东' },
      { label: 'America/Chicago GMT-06:00', keys: 'chicago 芝加哥 central 美中' },
      { label: 'America/Denver GMT-07:00', keys: 'denver 丹佛 mountain' },
      { label: 'America/Los_Angeles GMT-08:00', keys: 'los angeles losangeles 洛杉矶 pacific pst 美西 la' },
      { label: 'America/Sao_Paulo GMT-03:00', keys: 'sao paulo 圣保罗 brazil 巴西' },
      { label: 'America/Toronto GMT-05:00', keys: 'toronto 多伦多 canada 加拿大' },
      { label: 'Pacific/Auckland GMT+12:00', keys: 'auckland 奥克兰 zealand 新西兰' },
      { label: 'UTC GMT+00:00', keys: 'utc gmt' }
    ];
  }

  function filterOpeningTimezones(query) {
    const raw = String(query || '').trim().toLowerCase();
    const list = openingTimezones();
    if (!raw) return list;
    const compact = raw.replace(/[\s_/]/g, '');
    return list.filter(item => {
      const blob = `${item.label} ${item.keys}`.toLowerCase();
      return blob.includes(raw) || blob.replace(/[\s_/]/g, '').includes(compact);
    });
  }

  function renderOpeningTimezoneList(combo) {
    if (!combo) return;
    const input = combo.querySelector('[data-tz-input]');
    const list = combo.querySelector('[data-tz-list]');
    const hidden = combo.querySelector('[data-tz-value]');
    if (!input || !list) return;
    const matches = filterOpeningTimezones(input.value).slice(0, 8);
    list.hidden = false;
    list.innerHTML = matches.length
      ? matches.map(item => `<button type="button" class="tz-combo__option${hidden?.value === item.label ? ' is-active' : ''}" data-tz-option="${html(item.label)}">${html(item.label)}</button>`).join('')
      : '<div class="tz-combo__empty">没有匹配的时区</div>';
  }

  function selectOpeningTimezone(combo, label) {
    if (!combo || !label) return;
    const input = combo.querySelector('[data-tz-input]');
    const hidden = combo.querySelector('[data-tz-value]');
    const list = combo.querySelector('[data-tz-list]');
    if (input) input.value = label;
    if (hidden) hidden.value = label;
    if (list) list.hidden = true;
  }

  function resolveOpeningTimezone(combo) {
    if (!combo) return '';
    const input = combo.querySelector('[data-tz-input]');
    const hidden = combo.querySelector('[data-tz-value]');
    const typed = String(input?.value || '').trim();
    const current = String(hidden?.value || '').trim();
    if (current && typed === current) return current;
    const exact = openingTimezones().find(item => item.label.toLowerCase() === typed.toLowerCase());
    if (exact) return exact.label;
    const matches = filterOpeningTimezones(typed);
    return matches.length === 1 ? matches[0].label : '';
  }

  function openingAssetIdLabel(media) {
    return openingAssetMeta(media)?.label || 'BM ID';
  }

  function openingAssetIdValue(row) {
    if (!openingAssetMeta(row?.mediaChannel)) return '-';
    return row?.bmIds || row?.assetIds || '-';
  }

  function syncBmPreview(root = document) {
    const preview = root.querySelector('[data-opening-bm-preview]');
    if (!preview) return;
    const modal = root.querySelector('[data-opening-apply-modal]') || root;
    const media = modal.querySelector('[data-opening-media]')?.value || '';
    const meta = openingAssetMeta(media);
    const ids = parseBmIds(root.querySelector('[data-opening-bm-ids]')?.value || '');
    preview.innerHTML = ids.length
      ? ids.map((id) => `<span class="client-bm-chip">${html(id)}</span>`).join('')
      : `<span class="client-bm-empty">${html(meta?.empty || '暂未识别到 ID')}</span>`;
  }

  function syncOpeningMediaFields(root = document) {
    const modal = root.querySelector('[data-opening-apply-modal]') || root;
    const wrap = modal.querySelector('[data-opening-bm-wrap]');
    const pageWrap = modal.querySelector('[data-opening-page-wrap]');
    const sel = modal.querySelector('[data-opening-media]');
    if (!wrap) return;
    const media = sel?.value || '';
    if (media && sel) sel.style.outline = '';
    const meta = openingAssetMeta(media);
    wrap.hidden = !meta;
    if (pageWrap) pageWrap.hidden = media !== 'Facebook';
    if (!meta) return;
    const label = wrap.querySelector('[data-opening-asset-label]');
    const input = wrap.querySelector('[data-opening-bm-ids]');
    const tip = wrap.querySelector('[data-opening-asset-tip]');
    if (label) {
      label.innerHTML = meta.required
        ? `${html(meta.label)} <span class="client-required">*</span>`
        : html(meta.label);
    }
    if (tip) tip.textContent = meta.tip;
    if (input) {
      input.placeholder = meta.placeholder;
      if (isKnownAssetSample(input.value)) input.value = meta.sample;
    }
    syncBmPreview(modal);
  }

  function openingApplyFields() {
    return `
      <div class="client-form-grid" data-opening-apply-modal>
        <label class="client-form-field">
          <span class="client-label">媒体渠道 <span class="client-required">*</span></span>
          <select class="client-select" data-opening-media>
            <option value="">请选择媒体渠道</option>
            <option value="Facebook">Facebook</option>
            <option value="Google">Google</option>
            <option value="TikTok">TikTok</option>
            <option value="Snapchat">Snapchat</option>
            <option value="AppLovin">AppLovin</option>
            <option value="Taboola">Taboola</option>
            <option value="Outbrain">Outbrain</option>
            <option value="X">X</option>
          </select>
        </label>
        <label class="client-form-field full">
          <span class="client-label">投放URL <span class="client-required">*</span></span>
          <input class="client-input" data-opening-url type="text" value="https://www.luminara-home.com" placeholder="https://www.xxx.com">
          <span class="client-field-tip">要投放的网站或落地页，需以 http:// 或 https:// 开头。例如 https://www.xxx.com。</span>
        </label>
        <label class="client-form-field full client-bm-field" data-opening-bm-wrap hidden>
          <span class="client-label" data-opening-asset-label>BM ID <span class="client-required">*</span></span>
          <input class="client-input" data-opening-bm-ids type="text" value="" placeholder="多个 BM ID 可用逗号或空格分隔">
          <span class="client-field-tip" data-opening-asset-tip>至少填写 1 个。Facebook Business Manager 的数字 ID，例如 121212345678901。多个用逗号或空格分隔。</span>
          <span class="client-bm-preview" data-opening-bm-preview aria-live="polite"></span>
        </label>
        <label class="client-form-field full" data-opening-page-wrap hidden>
          <span class="client-label">Page Link</span>
          <input class="client-input" data-opening-page type="text" value="" placeholder="https://www.facebook.com/xxx">
          <span class="client-field-tip">Facebook 主页链接，不是主页名称。例如 https://www.facebook.com/xxx。${pageShareTipHtml({ prefix: '' })}</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">投放国家 <span class="client-required">*</span></span>
          <select class="client-select" data-opening-country>
            <option value="美国" selected>美国</option>
            <option value="加拿大">加拿大</option>
            <option value="英国">英国</option>
            <option value="法国">法国</option>
            <option value="荷兰">荷兰</option>
          </select>
          <span class="client-field-tip">广告主要投放的国家，只能选一个。</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">时区 <span class="client-required">*</span></span>
          <div class="tz-combo" data-tz-combo>
            <input class="client-input" data-tz-input type="text" autocomplete="off" value="America/Los_Angeles GMT-08:00" placeholder="搜索城市或地区，例如 shanghai">
            <input data-tz-value data-opening-timezone type="hidden" value="America/Los_Angeles GMT-08:00">
            <div class="tz-combo__list" data-tz-list hidden></div>
          </div>
          <span class="client-field-tip">广告账户时区。可按城市或地区搜索，例如输入 shanghai，对应 China/Shanghai GMT+08:00。</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">账户币种 <span class="client-required">*</span></span>
          <select class="client-select" data-opening-currency>
            <option value="USD" selected>USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="HKD">HKD</option>
          </select>
          <span class="client-field-tip">广告账户的结算币种。开户费始终按 USD 收取，首充币种跟随这里。</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">日预算 <span class="client-required">*</span></span>
          <div class="client-input-with-suffix">
            <input class="client-input" data-opening-budget type="text" inputmode="decimal" value="300" placeholder="请输入日预算">
            <span class="client-input-suffix" data-opening-budget-currency>USD</span>
          </div>
          <span class="client-field-tip">计划每天投放的金额，币种跟随账户币种。只作为开户资料，不是本次扣款。</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">账户数 <span class="client-required">*</span></span>
          <input class="client-input" data-opening-count type="text" value="2">
          <span class="client-field-tip">本次申请的广告账户个数，填写 1 到 20 的整数。</span>
        </label>
        <label class="client-form-field">
          <span class="client-label">投放品类 <span class="client-required">*</span></span>
          <select class="client-select" data-opening-category>
            ${openingCategoryOptions()}
          </select>
          <span class="client-field-tip">选择最接近商品的品类。只作为开户资料，不改变报价。</span>
        </label>
        <div class="client-opening-estimate full" aria-live="polite">
          <div>
            <p class="client-opening-estimate-title">预估开户费用</p>
            <p class="client-opening-estimate-desc">开户费固定 USD，按单账户金额乘以账户数。最低首充数值全站统一，币种跟随广告账户：美元户按 USD 首充，欧元户按 EUR 首充。合计按钱包默认币种折算。日预算、投放国家、投放品类只作开户资料，不参与定价。提交时不扣款，最终金额以开户组发出的最终报价为准。</p>
            <div class="client-opening-breakdown">
              <span>开户费（USD）：<b data-opening-estimate-opening>-</b></span>
              <span>首充（账户币种）：<b data-opening-estimate-precharge>-</b></span>
              <span>服务费 / 预收税费费率：开户成功后展示</span>
            </div>
          </div>
          <div class="client-opening-estimate-total">
            <span>合计</span>
            <strong class="client-opening-estimate-amount" data-opening-estimate>-</strong>
          </div>
        </div>
        <label class="client-checkbox-row client-form-field full client-opening-consent">
          <input data-opening-auto-pay type="checkbox" checked>
          <span>同意扣费：若实际扣款不超过提交时预估，同意系统直接扣除开户费和各账户首充；高于预估时再通知确认。</span>
        </label>
      </div>
      <div class="client-note" style="margin-top:16px;">
        <div class="client-note-title">系统提示</div>
        <p>提交后保存预估快照。开户组发出最终报价后，实际扣款不超过预估且已同意扣费则自动扣款；高于预估时请到开户记录确认付款。</p>
      </div>
    `;
  }

  function readonlyItem(label, value, options = {}) {
    return `
      <div class="client-readonly-item ${options.full ? 'full' : ''}">
        <span class="client-readonly-label">${html(label)}</span>
        <span class="client-readonly-value ${options.emphasis ? 'emphasis' : ''}">${html(value || '-')}</span>
      </div>
    `;
  }

  function readonlySection(title, items) {
    return `
      <section class="client-readonly-section">
        <h3 class="client-readonly-title">${html(title)}</h3>
        <div class="client-readonly-grid">${items.join('')}</div>
      </section>
    `;
  }

  function openingReviewFields(row) {
    return `
      <div class="client-form-grid">
        ${formInput('最终报价', openingClientFeeText(row, 'finalQuote'), true)}
        ${formInput('开户费', openingClientFeeText(row, 'openingFee'), false)}
        ${formInput('首充', openingClientFeeText(row, 'precharge'), false)}
        ${formInput('服务费', openingClientRateText(row, 'serviceRate'), false)}
        ${formInput('预收税费费率', openingClientRateText(row, 'preTaxRate'), false)}
      </div>
    `;
  }

  function openingPaymentNote(row, forDetail) {
    if (openingIsPaymentProcessing(row)) {
      return forDetail
        ? '付款处理中，请勿重复支付。确认付款或自动扣款时其中任一笔失败，等待运营重试，请勿重复支付。'
        : '付款处理中，请勿重复支付。';
    }
    return '确认付款后按账户拆分扣款：每个账户一笔开户费（金额大于 0 时），每个账户一笔首充（金额大于 0 时）。例如申请 2 个账户且两项都大于 0，一共 4 笔。页面展示金额按当前汇率折算，实际扣款以 Fund 执行时的汇率为准，可能与展示金额有微小差异。开户失败时退该账户开户费和该账户首充。开户成功表示账户已开出并已发起加款，到账以充值记录为准。';
  }

  function openingPaymentFields(row) {
    return `
      ${readonlySection('客户申请信息', [
        readonlyItem('申请ID', row?.applyId),
        readonlyItem('媒体', row?.mediaChannel),
        readonlyItem('投放国家', row?.country),
        readonlyItem('投放URL', row?.url, { full: true }),
        readonlyItem('Page Link', row?.mediaChannel === 'Facebook' ? (row?.pageLink || '-') : '-'),
        readonlyItem(openingAssetIdLabel(row?.mediaChannel), openingAssetIdValue(row)),
        readonlyItem('时区', openingTimezoneLabel(row?.timezone)),
        readonlyItem('日预算', row?.dailyBudget),
        readonlyItem('账户数', row?.accountCount),
        readonlyItem('投放品类', openingCategoryLabel(row?.category)),
        readonlyItem('账户币种', row?.currency || 'USD')
      ])}
      ${readonlySection('报价与余额', [
        readonlyItem('最终报价', openingClientFeeText(row, 'finalQuote'), { emphasis: true }),
        readonlyItem('开户费', openingClientFeeText(row, 'openingFee')),
        readonlyItem('首充（广告账户充值）', openingClientFeeText(row, 'precharge')),
        readonlyItem('服务费', openingClientRateText(row, 'serviceRate')),
        readonlyItem('预收税费费率', openingClientRateText(row, 'preTaxRate')),
        readonlyItem('可用余额', `${Number(window.BESTADS_CLIENT_WALLET?.available || 5000).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${clientWalletCurrency()}`, { emphasis: true })
      ])}
      <div class="client-note" style="margin-top:16px;">
        <div class="client-note-title">扣款说明</div>
        <p>${openingPaymentNote(row, false)}</p>
      </div>
    `;
  }

  function openingDetailFields(row) {
    return `
      <div class="client-form-grid">
        ${formInput('申请ID', row.applyId || '-', false)}
        ${formInput('状态', clientOpeningStatus(row), false)}
        ${formInput('媒体', row.mediaChannel || '-', false)}
        ${formInput('URL', row.url || '-', false)}
        ${formInput('Page Link', row.mediaChannel === 'Facebook' ? (row.pageLink || '-') : '-', false)}
        ${formInput(openingAssetIdLabel(row.mediaChannel), openingAssetIdValue(row), false)}
        ${formInput('国家 / 时区', `${row.country || '-'} / ${openingTimezoneLabel(row.timezone)}`, false)}
        ${formInput('日预算', row.dailyBudget || '-', false)}
        ${formInput('账户数', row.accountCount || '-', false)}
        ${formInput('投放品类', openingCategoryLabel(row.category) || '-', false)}
        ${formInput('账户币种', row.currency || 'USD', false)}
        ${formInput('最终报价', openingClientFeeText(row, 'finalQuote'), false)}
        ${formInput('开户费', openingClientFeeText(row, 'openingFee'), false)}
        ${formInput('首充', openingClientFeeText(row, 'precharge'), false)}
        ${formInput('服务费', openingClientRateText(row, 'serviceRate'), false)}
        ${formInput('预收税费费率', openingClientRateText(row, 'preTaxRate'), false)}
        ${formInput('钱包扣款', openingClientFeeVisible(row) ? (row.walletCharge || '-') : '-', false)}
        ${formInput('结果', row.result || '-', false)}
        ${formInput('广告账户ID', row.accountInfo || '-', false)}
        ${formInput('其他扣费单', row.openingFeeRecord || '-', false)}
        ${formInput('首充充值单', row.rechargeRecord || '-', false)}
      </div>
      <div class="client-note" style="margin-top:16px;">
        <div class="client-note-title">流程说明</div>
        <p>${openingPaymentNote(row, true)}</p>
      </div>
    `;
  }

  function showOpeningApplyModal() {
    modalContext.type = 'opening-apply';
    modalContext.rowIndex = null;
    openModal('申请开户', openingApplyFields(), { wide: true, confirmText: '提交申请' });
  }

  function showOpeningPaymentModal(row, index) {
    modalContext.type = 'opening-payment';
    modalContext.rowIndex = index;
    openModal('确认付款', openingPaymentFields(row), {
      wide: true,
      footer: `
        <button class="client-button" type="button" data-client-modal-close>关闭窗口</button>
        <button class="client-button danger" type="button" data-client-modal-cancel-opening>取消开户</button>
        <button class="client-button primary" type="button" data-client-modal-save>确认付款</button>
      `
    });
  }

  function showOpeningDetailModal(row) {
    modalContext.type = 'opening-detail';
    modalContext.rowIndex = null;
    openModal('开户详情', openingDetailFields(row), { wide: true, confirmText: '知道了' });
  }

  function renderSubAccounts(pageId, data) {
    return `
      <div class="client-page-stack">
        ${renderToolbar(pageId, data.toolbar, data.actions)}
        ${renderTable(data.columns, data.rows, (row, index) => `
          <tr>
            <td>${html(row.login)}</td>
            <td>${html(row.name)}</td>
            <td>${html(row.role)}</td>
            <td>${tag(row.status)}</td>
            <td>${html(row.balance)}</td>
            <td>${html(row.ads)}</td>
            <td>${html(row.lastLogin)}</td>
            <td>${html(row.created)}</td>
            <td class="client-actions-cell">${rowActions([
              { label: tCommon('edit'), action: 'sub-edit', index },
              { label: tCommon('resetPassword'), action: 'sub-reset', index }
            ])}</td>
          </tr>
        `)}
      </div>
    `;
  }

  function renderRoles(pageId, data) {
    return `
      <div class="client-page-stack">
        ${renderToolbar(pageId, data.toolbar, data.actions)}
        ${renderTable(data.columns, data.rows, (row, index) => `
          <tr>
            <td>${html(row.name)}</td>
            <td>${html(row.users)}</td>
            <td>${tag(row.status)}</td>
            <td>${html(row.updated)}</td>
            <td class="client-actions-cell">${rowActions([{ label: tCommon('edit'), action: 'role-edit', index }])}</td>
          </tr>
        `)}
      </div>
    `;
  }

  function renderAutoRecharge(pageId, data) {
    return `
      <div class="client-page-stack">
        ${renderToolbar(pageId, data.toolbar, data.actions)}
        ${renderTable(data.columns, data.rows, (row, index) => `
          <tr>
            <td>${html(row.name)}</td>
            <td>${html(row.accounts)}</td>
            <td>${tag(row.status)}</td>
            <td>${html(row.activeTime)}</td>
            <td>${html(row.cooldown)}</td>
            <td>${html(row.dailyLimit)}</td>
            <td>${html(row.updated)}</td>
            <td class="client-actions-cell">${rowActions([
              { label: tCommon('edit'), action: 'auto-edit', index },
              { label: row.status === '启用' ? tCommon('disable') : tCommon('enable'), action: 'auto-toggle', index, danger: row.status === '启用' }
            ])}</td>
          </tr>
        `)}
      </div>
    `;
  }

  function creativeSwatch(tone, label) {
    return `<span class="client-creative-swatch tone-${tone}" aria-hidden="true"><b>${html(label || '')}</b></span>`;
  }

  function creativeThumb(row) {
    if (row.creativeType === 'images') {
      const tones = row.tones || ['a', 'b', 'c'];
      return `<button class="client-creative client-creative--stack" type="button" data-creative-open="${html(row.id)}">${tones.map((tone, index) => creativeSwatch(tone, String(index + 1))).join('')}</button>`;
    }
    if (row.creativeType === 'video') {
      return `<button class="client-creative client-creative--video" type="button" data-creative-open="${html(row.id)}">${creativeSwatch(row.tone || 'video', '')}<i></i></button>`;
    }
    return `<button class="client-creative" type="button" data-creative-open="${html(row.id)}">${creativeSwatch(row.tone || 'a', '')}</button>`;
  }

  function renderMetaAds(pageId, data) {
    const page = pagePack(pageId);
    const tabId = activeTabByPage[pageId] || data.defaultTab || 'ads';
    const tabs = data.tabs || [];
    const active = tabs.find((tab) => tab.id === tabId) || tabs[0];
    const labels = page.tabs || [];
    const rows = active.rows || [];
    const body = active.id === 'ads'
      ? rows.map((row) => `
          <tr>
            <td><button class="client-switch ${row.on ? 'is-on' : ''}" type="button" data-creative-toggle="${html(row.id)}" aria-label="${html(row.on ? page.turnOff : page.turnOn)}"></button></td>
            <td>${creativeThumb(row)}</td>
            <td>${html(row.name)}</td>
            <td>${tag(row.status)}</td>
            <td>${html(row.adset)}</td>
            <td>${html(row.spend)}</td>
            <td>${html(row.impressions)}</td>
            <td class="client-actions-cell">${rowActions([{ label: page.edit, action: 'meta-edit', index: 0 }, { label: page.copy, action: 'meta-copy', index: 0 }])}</td>
          </tr>
        `).join('')
      : rows.map((row) => `<tr>${row.map((cell) => `<td>${html(cell)}</td>`).join('')}</tr>`).join('');
    return `
      <div class="client-page-stack">
        <div class="client-tabs">
          ${tabs.map((tab) => `<button class="client-tab ${tab.id === active.id ? 'active' : ''}" type="button" data-client-tab="${tab.id}">${html(labels[tab.labelKey] || tab.id)}</button>`).join('')}
        </div>
        <div class="client-table-wrap">
          <table class="client-table">
            <thead><tr>${(active.columns || []).map((column) => `<th>${html(columnLabel(column))}</th>`).join('')}</tr></thead>
            <tbody>${body || `<tr><td colspan="${(active.columns || []).length}"><div class="client-empty">${html(tCommon('empty'))}</div></td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function openCreativePreview(pageId, creativeId) {
    const data = window.BESTADS_CLIENT_PAGES?.data?.[pageId];
    const ads = data?.tabs?.find((tab) => tab.id === 'ads')?.rows || [];
    const row = ads.find((item) => item.id === creativeId);
    if (!row) return;
    const page = pagePack(pageId);
    const slides = row.creativeType === 'images' ? (row.tones || ['a', 'b', 'c']) : [row.tone || 'a'];
    const state = { index: 0 };
    const existing = document.querySelector('[data-creative-lightbox]');
    if (existing) existing.remove();
    const lightbox = document.createElement('div');
    lightbox.className = 'client-creative-lightbox';
    lightbox.dataset.creativeLightbox = 'true';
    function paint() {
      const tone = slides[state.index];
      const stage = row.creativeType === 'video'
        ? `<video class="client-creative-player" src="./assets/meta-ad-sample.mp4" controls autoplay></video>`
        : `<div class="client-creative-stage">${creativeSwatch(tone, row.creativeType === 'images' ? String(state.index + 1) : '')}</div>`;
      const pager = slides.length > 1
        ? `<div class="client-creative-pager"><button type="button" data-creative-prev>${html(page.prev)}</button><span>${state.index + 1} / ${slides.length}</span><button type="button" data-creative-next>${html(page.next)}</button></div>`
        : '';
      lightbox.innerHTML = `<div class="client-creative-dialog" role="dialog" aria-modal="true"><button class="client-creative-close" type="button" data-creative-close>${html(page.closePreview)}</button>${stage}${pager}</div>`;
    }
    paint();
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox || event.target.closest('[data-creative-close]')) {
        lightbox.remove();
        return;
      }
      if (event.target.closest('[data-creative-prev]')) {
        state.index = (state.index + slides.length - 1) % slides.length;
        paint();
      }
      if (event.target.closest('[data-creative-next]')) {
        state.index = (state.index + 1) % slides.length;
        paint();
      }
    });
    document.body.appendChild(lightbox);
  }

  function renderPage(pageId) {
    const mount = document.getElementById('clientPageMount');
    if (!mount) return;
    if (pageId === 'api-access') {
      window.BESTADS_CLIENT_API?.render(mount);
      return;
    }
    const data = window.BESTADS_CLIENT_PAGES?.data?.[pageId];
    if (!data) return;
    if (pageId === 'operation-records') mount.innerHTML = renderOperationRecords(pageId, data);
    if (pageId === 'location-fee') mount.innerHTML = renderLocationFee(pageId, data);
    if (pageId === 'introducer-daily-consume' || pageId === 'customer-rebate') mount.innerHTML = renderReferral(pageId, data);
    if (pageId === 'sub-account-management') mount.innerHTML = renderSubAccounts(pageId, data);
    if (pageId === 'role-management') mount.innerHTML = renderRoles(pageId, data);
    if (pageId === 'auto-recharge-rules') mount.innerHTML = renderAutoRecharge(pageId, data);
    if (pageId === 'meta-ads') mount.innerHTML = renderMetaAds(pageId, data);
  }

  function toast(message, type = 'success') {
    const el = document.getElementById('clientShellToast');
    if (!el) return;
    el.textContent = message;
    el.className = `client-shell-toast show ${type}`;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      el.className = 'client-shell-toast';
    }, 2200);
  }

  function openModal(title, body, options) {
    const modal = document.getElementById('clientShellModal');
    if (!modal) return;
    const footer = options?.footer || `
      <button class="client-button" type="button" data-client-modal-close>${html(tCommon('cancel'))}</button>
      <button class="client-button primary" type="button" data-client-modal-save>${html(options?.confirmText || tCommon('save'))}</button>
    `;
    modal.innerHTML = `
      <section class="client-modal ${options?.wide ? 'wide' : ''}">
        <div class="client-modal-header">
          <h2 class="client-modal-title">${html(title)}</h2>
          <button class="client-modal-close" type="button" data-client-modal-close>×</button>
        </div>
        <div class="client-modal-body">${body}</div>
        <div class="client-modal-footer">${footer}</div>
      </section>
    `;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    syncOpeningEstimate(modal);
    syncBmPreview(modal);
    syncOpeningMediaFields(modal);
  }

  function closeModal() {
    const modal = document.getElementById('clientShellModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function formInput(label, value, required) {
    return `
      <label class="client-form-field">
        <span class="client-label">${html(label)}${required ? ' <span class="client-required">*</span>' : ''}</span>
        <input class="client-input" style="width: 100%;" type="text" value="${html(value || '')}">
      </label>
    `;
  }

  function formSelect(label, value, options) {
    return `
      <label class="client-form-field">
        <span class="client-label">${html(label)}</span>
        <select class="client-select" style="width: 100%;">
          ${options.map((option) => `<option ${option === value ? 'selected' : ''}>${html(option)}</option>`).join('')}
        </select>
      </label>
    `;
  }

  function showSubAccountModal(pageId, row) {
    const page = pagePack(pageId);
    openModal(row ? page.modalEdit : page.modalCreate, `
      <div class="client-form-grid">
        ${formInput(page.loginName, row?.login || '', true)}
        ${formInput(page.name, row?.name || '', true)}
        ${formSelect(page.role, row?.role || 'test', ['test123', 'test', 'Management'])}
        ${formSelect(page.status, row?.status || '启用', ['启用', '停用'])}
        ${formInput(page.balanceAccounts, row?.balance || '1')}
        ${formInput(page.adAccounts, row?.ads || '0')}
        ${formInput(page.email, row?.login?.includes('@') ? row.login : '')}
        ${formInput(page.password, row ? '' : 'BestAds@2026')}
      </div>
    `);
  }

  function showRoleModal(pageId, row) {
    const page = pagePack(pageId);
    openModal(row ? page.modalEdit : page.modalCreate, `
      <div class="client-form-grid">
        ${formInput(page.name, row?.name || '', true)}
        ${formSelect(page.status, row?.status || '启用', ['启用', '停用'])}
        <label class="client-form-field full">
          <span class="client-label">${html(page.description)}</span>
          <textarea class="client-textarea"></textarea>
        </label>
        <div class="client-form-field full">
          <span class="client-label">${html(page.permissions)} <span class="client-required">*</span></span>
          <div class="client-permission-grid">
            ${[page.permissionAssets, page.permissionUsers, page.permissionSettings, page.permissionReports].map((permission) => `
              <label class="client-checkbox-row"><input type="checkbox" checked> <span>${html(permission)}</span></label>
            `).join('')}
          </div>
        </div>
      </div>
    `, { wide: true });
  }

  function showAutoModal(pageId, row) {
    const page = pagePack(pageId);
    openModal(row ? page.modalEdit : page.modalCreate, `
      <div class="client-form-grid">
        ${formInput(page.name, row?.name || '', true)}
        ${formSelect(page.status, row?.status || '启用', ['启用', '停用'])}
        ${formInput(page.accounts, row?.accounts || '1')}
        ${formInput(page.threshold, '20 USD')}
        ${formInput(page.amount, '100 USD')}
        ${formInput(page.activeTime, row?.activeTime || '2026-08-12 00:00:00 - 2026-12-31 23:59:59')}
        ${formInput(page.cooldown, row?.cooldown || '3 小时')}
        ${formInput(page.dailyLimit, row?.dailyLimit || '3 次/日')}
      </div>
    `, { wide: true });
  }

  function showApplyAccountModal(pageId) {
    const page = pagePack(pageId);
    modalContext.type = 'opening-apply';
    modalContext.rowIndex = null;
    openModal(page.applyAccount, openingApplyFields(), { wide: true, confirmText: tCommon('confirm') });
  }

  function cancelOpeningRow(pageId, row) {
    if (!row) return false;
    row.openingStatus = '开户取消';
    row.status = '失败';
    row.paymentStatus = '未扣款';
    row.result = '开户取消';
    row.walletCharge = '-';
    row.finalQuote = row.finalQuote || row.initialQuote || '-';
    row.rechargeRecord = '未扣款，无充值记录';
    row.openingFeeRecord = '未扣款，无其他扣费';
    renderPage(pageId);
    return true;
  }

  function actionRows(pageId) {
    const data = window.BESTADS_CLIENT_PAGES?.data?.[pageId];
    if (pageId === 'operation-records') {
      const tabId = activeTabByPage[pageId] || data?.defaultTab;
      const tab = (data?.tabs || []).find((item) => item.id === tabId) || data?.tabs?.[0];
      return tab?.rows || [];
    }
    return data?.rows || [];
  }

  function handlePageAction(pageId, action, index) {
    const data = window.BESTADS_CLIENT_PAGES?.data?.[pageId];
    const row = actionRows(pageId)[index];
    if (action === 'meta-edit' || action === 'meta-copy') return toast(pagePack(pageId)[action === 'meta-edit' ? 'editToast' : 'copyToast']);
    if (action === 'query') return toast(tCommon('toastQuery'));
    if (action === 'export') return toast(tCommon('toastExport'));
    if (action === 'apply-account') return showOpeningApplyModal();
    if (action === 'opening-view') return showOpeningDetailModal(row);
    if (action === 'opening-confirm') {
      if (window.BESTADS_FULL_REFUND?.clientLocked()) return toast('全额退款处理中，不能确认开户付款', 'error');
      return showOpeningPaymentModal(row, index);
    }
    if (action === 'opening-cancel') {
      if (!cancelOpeningRow(pageId, row)) return toast('未找到对应开户记录', 'error');
      return toast('开户申请已取消', 'info');
    }
    if (action === 'sub-create') return showSubAccountModal(pageId);
    if (action === 'sub-edit') return showSubAccountModal(pageId, data.rows[index]);
    if (action === 'sub-reset') return toast(tCommon('toastResetPassword'));
    if (action === 'role-create') return showRoleModal(pageId);
    if (action === 'role-edit') return showRoleModal(pageId, data.rows[index]);
    if (action === 'auto-create') {
      if (window.BESTADS_FULL_REFUND?.clientLocked()) return toast('全额退款处理中，不能新建自动充值', 'error');
      return showAutoModal(pageId);
    }
    if (action === 'auto-edit') return showAutoModal(pageId, data.rows[index]);
    if (action === 'auto-toggle') {
      const row = data.rows[index];
      if (row.status !== '启用' && window.BESTADS_FULL_REFUND?.clientLocked()) return toast('全额退款处理中，不能启用自动充值', 'error');
      row.status = row.status === '启用' ? '停用' : '启用';
      renderPage(pageId);
      return toast(tCommon('toastStatusChanged'));
    }
    return undefined;
  }

  function bindEvents(pageId) {
    document.addEventListener('click', (event) => {
      const themeButton = event.target.closest('[data-client-action="toggle-theme"]');
      if (themeButton) {
        applyTheme(theme() === 'dark' ? 'light' : 'dark');
        return;
      }
      const langButton = event.target.closest('[data-client-action="toggle-language"]');
      if (langButton) {
        localStorage.setItem(LANG_KEY, lang() === 'zh-CN' ? 'en-US' : 'zh-CN');
        applyLanguageToDocument();
        updateShellLabels(pageId);
        renderMenuInto(document.getElementById('clientSidebar'), pageId);
        renderPage(pageId);
        window.BESTADS_FULL_REFUND_CLIENT?.refreshLanguage?.();
        return;
      }
      const creativeOpen = event.target.closest('[data-creative-open]');
      if (creativeOpen) {
        openCreativePreview(pageId, creativeOpen.dataset.creativeOpen);
        return;
      }
      const creativeToggle = event.target.closest('[data-creative-toggle]');
      if (creativeToggle) {
        const ads = window.BESTADS_CLIENT_PAGES?.data?.[pageId]?.tabs?.find((item) => item.id === 'ads')?.rows || [];
        const row = ads.find((item) => item.id === creativeToggle.dataset.creativeToggle);
        if (row) row.on = !row.on;
        renderPage(pageId);
        return;
      }
      const tab = event.target.closest('[data-client-tab]');
      if (tab) {
        activeTabByPage[pageId] = tab.dataset.clientTab;
        renderPage(pageId);
        return;
      }
      const actionNode = event.target.closest('[data-client-page-action]');
      if (actionNode) {
        handlePageAction(pageId, actionNode.dataset.clientPageAction, Number(actionNode.dataset.rowIndex || 0));
        return;
      }
      if (event.target.matches('[data-client-modal-close]') || event.target.id === 'clientShellModal') {
        modalContext.type = null;
        modalContext.rowIndex = null;
        closeModal();
        return;
      }
      if (event.target.matches('[data-client-modal-cancel-opening]')) {
        const rowIndex = Number(modalContext.rowIndex);
        const row = Number.isFinite(rowIndex) && rowIndex >= 0 ? actionRows(pageId)[rowIndex] : null;
        if (modalContext.type !== 'opening-payment' || !cancelOpeningRow(pageId, row)) {
          toast('未找到对应开户记录', 'error');
          return;
        }
        closeModal();
        modalContext.type = null;
        modalContext.rowIndex = null;
        toast('开户申请已取消', 'info');
        return;
      }
      if (event.target.matches('[data-client-modal-save]')) {
        const rowIndex = Number(modalContext.rowIndex);
        const row = Number.isFinite(rowIndex) && rowIndex >= 0 ? actionRows(pageId)[rowIndex] : null;
        if (modalContext.type === 'opening-apply') {
          const applyRoot = document.querySelector('[data-opening-apply-modal]');
          const rows = actionRows(pageId);
          const mediaChannel = applyRoot?.querySelector('[data-opening-media]')?.value || '';
          if (!mediaChannel) {
            const sel = applyRoot?.querySelector('[data-opening-media]');
            if (sel) { sel.style.outline = '2px solid var(--client-danger, #f53f3f)'; sel.focus(); }
            showToast('请选择媒体渠道', 'error');
            return;
          }
          const category = applyRoot?.querySelector('[data-opening-category]')?.value || '';
          if (!category) {
            const sel = applyRoot?.querySelector('[data-opening-category]');
            if (sel) { sel.style.outline = '2px solid var(--client-danger, #f53f3f)'; sel.focus(); }
            showToast('请选择投放品类', 'error');
            return;
          }
          const url = applyRoot?.querySelector('[data-opening-url]')?.value.trim() || '';
          const country = applyRoot?.querySelector('[data-opening-country]')?.value.trim() || '美国';
          const timezone = resolveOpeningTimezone(applyRoot?.querySelector('[data-tz-combo]'));
          const pageLink = mediaChannel === 'Facebook' ? (applyRoot?.querySelector('[data-opening-page]')?.value.trim() || '') : '';
          if (!url || !/^https?:\/\/\S+$/i.test(url)) {
            showToast('投放 URL 需要填写链接，例如 https://www.xxx.com', 'error');
            return;
          }
          if (pageLink && pageLink.split(/[\s,，]+/).filter(Boolean).some(item => !/^https?:\/\/\S+$/i.test(item))) {
            showToast('Page Link 需要填写链接，例如 https://www.facebook.com/xxx', 'error');
            return;
          }
          if (!timezone) {
            showToast('请从列表选择时区。可输入 shanghai，对应 China/Shanghai GMT+08:00。', 'error');
            return;
          }
          selectOpeningTimezone(applyRoot?.querySelector('[data-tz-combo]'), timezone);
          const dailyBudget = openingDailyBudgetValue(applyRoot);
          const accountCount = applyRoot?.querySelector('[data-opening-count]')?.value.trim() || '1';
          const currency = openingAccountCurrency(applyRoot);
          const assetMeta = openingAssetMeta(mediaChannel);
          const bmIds = assetMeta ? parseBmIds(applyRoot?.querySelector('[data-opening-bm-ids]')?.value || '') : [];
          if (assetMeta?.required && !bmIds.length) {
            showToast('请至少填写 1 个 BM ID', 'error');
            applyRoot?.querySelector('[data-opening-bm-ids]')?.focus();
            return;
          }
          const autoPay = Boolean(applyRoot?.querySelector('[data-opening-auto-pay]')?.checked);
          syncOpeningEstimate(applyRoot);
          const breakdown = estimateOpeningQuoteBreakdown(applyRoot);
          const wallet = clientWalletCurrency();
          const initialQuote = formatQuoteAmount(breakdown.total, wallet);
          const quoteVersion = `Q-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(rows.length + 1).padStart(3, '0')}`;
          rows.unshift({
            applyId: `AO${Date.now()}`,
            mediaChannel,
            url,
            pageLink: pageLink || '-',
            country,
            bmIds: bmIds.join(' / '),
            timezone,
            dailyBudget,
            accountCount,
            category,
            currency,
            initialQuote,
            openingFee: '-',
            precharge: '-',
            serviceRate: '-',
            preTaxRate: '-',
            finalQuote: '-',
            walletCharge: '-',
            paymentStatus: '未扣款',
            paymentAuth: autoPay ? '已同意不超过报价时自动扣款' : '未同意扣费，待最终报价后确认',
            submittedAt: '2026-08-18 10:30:00',
            openingStatus: '待确认账户类型和金额',
            status: '处理中',
            result: '-',
            accountInfo: '-',
            openingFeeRecord: '确认费用后生成其他扣费单',
            rechargeRecord: '确认费用后生成占位充值单',
            quoteVersion,
            initialNote: bmIds.length ? `${assetMeta.label}：${bmIds.join(' / ')}` : ''
          });
          renderPage(pageId);
          closeModal();
          modalContext.type = null;
          modalContext.rowIndex = null;
          toast('开户申请已提交', 'success');
          return;
        }
        if (modalContext.type === 'opening-payment' && row) {
          const payable = numberFromText(row.finalQuote || row.initialQuote);
          const available = Number(window.BESTADS_CLIENT_WALLET?.available || 5000);
          if (payable > available) {
            showToast('钱包可用余额不足，请先充值后再确认付款', 'error');
            return;
          }
          row.walletCharge = row.finalQuote || row.initialQuote || '-';
          row.paymentStatus = '已扣款';
          row.openingStatus = '已付款待开户';
          row.status = '处理中';
          row.result = '待开户';
          const openingFeeAmount = numberFromText(row.openingFee);
          const prechargeAmount = numberFromText(row.precharge);
          row.openingFeeRecord = openingFeeAmount > 0 ? `FEE-${row.applyId}` : '无开户费';
          const count = Math.max(1, Number(row.accountCount || 1) || 1);
          row.rechargeRecord = prechargeAmount > 0
            ? Array.from({ length: count }, (_, i) => `AD-OPEN-${row.applyId}-${String(i + 1).padStart(2, '0')} 开户首充（待绑定账户）`).join(' / ')
            : '无充值记录';
          renderPage(pageId);
          closeModal();
          modalContext.type = null;
          modalContext.rowIndex = null;
          toast('已确认付款，等待开户结果', 'success');
          return;
        }
        if (modalContext.type === 'opening-detail') {
          closeModal();
          modalContext.type = null;
          modalContext.rowIndex = null;
          return;
        }
        closeModal();
        modalContext.type = null;
        modalContext.rowIndex = null;
        toast(tCommon('toastSaved'));
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });
    document.addEventListener('input', (event) => {
      const openingInput = event.target.closest('[data-opening-budget], [data-opening-count], [data-opening-category], [data-opening-currency], [data-opening-country], [data-opening-media]');
      const bmInput = event.target.closest('[data-opening-bm-ids]');
      const tzInput = event.target.closest('[data-tz-input]');
      if (openingInput) syncOpeningEstimate(openingInput.closest('[data-opening-apply-modal]') || document);
      if (bmInput) syncBmPreview(bmInput.closest('[data-opening-apply-modal]') || document);
      if (tzInput) {
        const combo = tzInput.closest('[data-tz-combo]');
        const hidden = combo?.querySelector('[data-tz-value]');
        if (hidden && hidden.value !== tzInput.value) hidden.value = '';
        renderOpeningTimezoneList(combo);
      }
    });
    document.addEventListener('focusin', (event) => {
      const tzInput = event.target.closest?.('[data-tz-input]');
      if (tzInput) renderOpeningTimezoneList(tzInput.closest('[data-tz-combo]'));
    });
    document.addEventListener('click', (event) => {
      const pageShareCopy = event.target.closest('[data-page-share-copy]');
      if (pageShareCopy) {
        const text = pageShareCopy.getAttribute('data-page-share-value') || pageShareCopy.getAttribute('data-page-share-url') || '';
        const done = () => toast('复制成功', 'success');
        if (text && navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
        else if (text) done();
        return;
      }
      const option = event.target.closest('[data-tz-option]');
      if (option) {
        selectOpeningTimezone(option.closest('[data-tz-combo]'), option.dataset.tzOption);
        return;
      }
      if (!event.target.closest('[data-tz-combo]')) {
        document.querySelectorAll('[data-tz-list]').forEach(list => { list.hidden = true; });
      }
    });
    document.addEventListener('change', (event) => {
      const openingInput = event.target.closest('[data-opening-budget], [data-opening-count], [data-opening-category], [data-opening-currency], [data-opening-country], [data-opening-media]');
      const bmInput = event.target.closest('[data-opening-bm-ids]');
      const mediaInput = event.target.closest('[data-opening-media]');
      if (openingInput) syncOpeningEstimate(openingInput.closest('[data-opening-apply-modal]') || document);
      if (bmInput) syncBmPreview(bmInput.closest('[data-opening-apply-modal]') || document);
      if (mediaInput) syncOpeningMediaFields(mediaInput.closest('[data-opening-apply-modal]') || document);
    });
  }

  function initShell() {
    const pageId = pageIdFromDocument();
    if (pageId === 'operation-records') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      const applyId = params.get('applyId');
      if (tab) activeTabByPage[pageId] = tab;
      openingHighlightApplyId = applyId || '';
    }
    applyLanguageToDocument();
    const shellMounted = renderShell(pageId);
    applyTheme(theme());
    if (!shellMounted) return;
    updateShellLabels(pageId);
    renderPage(pageId);
    if (window.BESTADS_FULL_REFUND?.clientLocked()) {
      const host = document.querySelector('.client-content');
      if (host && !host.querySelector('[data-full-refund-banner]')) {
        const order = window.BESTADS_FULL_REFUND.clientOrder();
        const bar = document.createElement('div');
        bar.dataset.fullRefundBanner = '1';
        bar.style.cssText = 'margin:0 0 12px;padding:10px 12px;border-radius:8px;background:#fff7e8;color:#7a4b00;font-size:13px;';
        bar.innerHTML = `全额退款处理中，当前进度：${order ? order.status : ''}。不能充值、确认开户付款或启用自动充值。<a href="./wallet.html">查看进度</a>`;
        host.prepend(bar);
      }
    }
    if (openingHighlightApplyId) {
      document.getElementById('opening-apply-highlight')?.scrollIntoView({ block: 'center' });
    }
    bindEvents(pageId);
  }

  window.BESTADS_CLIENT_SHELL = {
    menuConfig,
    renderLegacyMenu,
    initShell,
    renderMenuInto
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
