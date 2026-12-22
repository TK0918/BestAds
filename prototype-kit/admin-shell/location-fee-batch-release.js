/*
 * 地区税费总览：Excel 批量释放原型。
 * 上传后先按当前总览校验，确认后只释放通过的行。
 */
(function () {
  'use strict';

  const SAMPLE_BASE = 'location-fee-samples/';
  const TEMPLATE_FILE = '批量释放模板.xlsx';
  const PASS_FILE = '批量释放示例-全部通过.xlsx';
  const MIXED_FILE = '批量释放示例-含失败行.xlsx';

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const icon = name => `<i class="fas fa-${name}" aria-hidden="true"></i>`;

  let ctx = null;
  const draft = {
    step: 'upload',
    fileName: '',
    filter: 'all',
    rows: [],
    released: false
  };

  function money(value) {
    const number = Number(String(value == null ? '' : value).replace(/,/g, ''));
    return Number.isFinite(number) ? number : 0;
  }

  function formatMoney(value) {
    return (Math.round(Number(value) * 100) / 100).toFixed(2);
  }

  function overviewRows() {
    return (ctx?.tabs || []).find(tab => tab.id === 'overview')?.rows || [];
  }

  function poolTab() {
    return (ctx?.tabs || []).find(tab => tab.id === 'pool');
  }

  function findOverview(merchantId) {
    return overviewRows().find(row => String(row.merchantId) === String(merchantId));
  }

  function refreshOverviewRow(row) {
    const pool = money(row.poolBalance);
    const estimated = money(row.estimatedTax);
    const balanceTax = row.balanceTax === '-' ? 0 : money(row.balanceTax);
    const difference = pool - estimated;
    row.poolBalance = formatMoney(pool);
    row.difference = formatMoney(difference);
    const releasable = Math.max(0, difference - balanceTax);
    row.releasable = formatMoney(releasable);
    if (difference < 0 && pool < 0) row.compareStatus = '不足';
    else if (difference < 0) row.compareStatus = '临界';
    else row.compareStatus = '充足';
    if (row.compareStatus === '充足' && releasable > 0) row.ops = ['查看明细', '释放'];
    else if (difference < 0) row.ops = ['查看明细', '预收补入'];
    else row.ops = ['查看明细'];
  }

  function downloadFile(filename) {
    const link = document.createElement('a');
    link.href = SAMPLE_BASE + encodeURIComponent(filename);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function u16(view, offset) { return view.getUint16(offset, true); }
  function u32(view, offset) { return view.getUint32(offset, true); }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream !== 'function') throw new Error('当前浏览器无法解析 Excel，请换用 Chrome 后重试');
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= 0; i -= 1) {
      if (u32(view, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('不是有效的 .xlsx 文件');
    const count = u16(view, eocd + 10);
    let offset = u32(view, eocd + 16);
    const files = {};
    for (let i = 0; i < count; i += 1) {
      if (u32(view, offset) !== 0x02014b50) throw new Error('Excel 目录损坏');
      const method = u16(view, offset + 10);
      const compactSize = u32(view, offset + 20);
      const nameLen = u16(view, offset + 28);
      const extraLen = u16(view, offset + 30);
      const commentLen = u16(view, offset + 32);
      const localOffset = u32(view, offset + 42);
      const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLen));
      const localNameLen = u16(view, localOffset + 26);
      const localExtraLen = u16(view, localOffset + 28);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const compact = bytes.slice(dataStart, dataStart + compactSize);
      let content;
      if (method === 0) content = compact;
      else if (method === 8) content = await inflateRaw(compact);
      else throw new Error('暂不支持该 Excel 压缩方式');
      files[name] = new TextDecoder().decode(content);
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }

  function parseSharedStrings(xml) {
    if (!xml) return [];
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.from(doc.getElementsByTagName('si')).map(node => node.textContent || '');
  }

  function cellValue(cell, shared) {
    const type = cell.getAttribute('t');
    if (type === 'inlineStr') return (cell.getElementsByTagName('t')[0]?.textContent || '').trim();
    const raw = cell.getElementsByTagName('v')[0]?.textContent || '';
    if (type === 's') return String(shared[Number(raw)] || '').trim();
    return String(raw).trim();
  }

  function colIndex(ref) {
    const letters = String(ref || '').replace(/[0-9]/g, '');
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n;
  }

  async function readXlsxRows(file) {
    const files = await unzip(await file.arrayBuffer());
    const sheetName = Object.keys(files).find(name => /xl\/worksheets\/sheet1\.xml$/i.test(name))
      || Object.keys(files).find(name => /xl\/worksheets\/sheet[^/]+\.xml$/i.test(name));
    if (!sheetName) throw new Error('Excel 中没有工作表');
    const shared = parseSharedStrings(files['xl/sharedStrings.xml'] || files['xl/SharedStrings.xml']);
    const doc = new DOMParser().parseFromString(files[sheetName], 'application/xml');
    const rows = Array.from(doc.getElementsByTagName('row')).map(rowNode => {
      const values = [];
      Array.from(rowNode.getElementsByTagName('c')).forEach(cell => {
        const index = colIndex(cell.getAttribute('r')) - 1;
        values[index] = cellValue(cell, shared);
      });
      return values.map(value => value == null ? '' : String(value).trim());
    });
    return rows.filter(row => row.some(value => value));
  }

  function normalizeHeader(value) {
    return String(value || '').replace(/\s/g, '').toLowerCase();
  }

  function parseAmount(text) {
    const raw = String(text == null ? '' : text).replace(/,/g, '').trim();
    if (!raw) return { ok: false, reason: '释放金额为空' };
    if (!/^-?\d+(\.\d+)?$/.test(raw)) return { ok: false, reason: '释放金额不是数字' };
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    if (decimals > 2) return { ok: false, reason: '释放金额最多两位小数' };
    const amount = Number(raw);
    if (!(amount > 0)) return { ok: false, reason: '释放金额须大于 0' };
    return { ok: true, amount: Math.round(amount * 100) / 100, text: formatMoney(amount) };
  }

  function validateRows(sheetRows) {
    if (!sheetRows.length) throw new Error('Excel 没有数据');
    const header = sheetRows[0].map(normalizeHeader);
    const merchantIdx = header.findIndex(value => value === '商户id' || value === 'customerid');
    const amountIdx = header.findIndex(value => value === '释放金额' || value === 'amount');
    if (merchantIdx < 0 || amountIdx < 0) throw new Error('表头须包含「商户ID」和「释放金额」');
    const body = sheetRows.slice(1);
    if (!body.length) throw new Error('Excel 只有表头，没有可释放的行');

    const parsed = body.map((cols, index) => {
      const merchantId = String(cols[merchantIdx] || '').trim();
      const amountRaw = String(cols[amountIdx] || '').trim();
      return { lineNo: index + 2, merchantId, amountRaw };
    });

    const counts = {};
    parsed.forEach(item => {
      if (!item.merchantId) return;
      counts[item.merchantId] = (counts[item.merchantId] || 0) + 1;
    });

    return parsed.map(item => {
      const overview = item.merchantId ? findOverview(item.merchantId) : null;
      const amount = parseAmount(item.amountRaw);
      const reasons = [];
      if (!item.merchantId) reasons.push('商户ID为空');
      else {
        if (counts[item.merchantId] > 1) reasons.push('同一商户ID重复出现');
        if (!overview) reasons.push('总览中没有该商户');
      }
      if (!amount.ok) reasons.push(amount.reason);
      const releasable = overview ? money(overview.releasable) : null;
      if (overview && amount.ok && counts[item.merchantId] === 1 && amount.amount > releasable + 0.0001) {
        reasons.push('释放金额大于当前可释放');
      }
      const pass = reasons.length === 0;
      return {
        lineNo: item.lineNo,
        merchantId: item.merchantId || '-',
        customerName: overview?.customerName || '-',
        currency: overview?.currency || '-',
        amountText: amount.ok ? amount.text : (item.amountRaw || '-'),
        amount: amount.ok ? amount.amount : null,
        releasableText: overview ? formatMoney(overview.releasable) : '-',
        checkStatus: pass ? '可通过' : '不通过',
        reason: pass ? '校验通过' : reasons.join('；'),
        pass,
        releaseStatus: '',
        releaseNo: ''
      };
    });
  }

  function passRows() {
    return draft.rows.filter(row => row.pass);
  }

  function failRows() {
    return draft.rows.filter(row => !row.pass);
  }

  function currencyTotals(rows) {
    const map = {};
    rows.forEach(row => {
      if (!row.currency || row.currency === '-' || row.amount == null) return;
      map[row.currency] = (map[row.currency] || 0) + row.amount;
    });
    return Object.keys(map).map(currency => `${formatMoney(map[currency])} ${currency}`).join('，') || '0.00';
  }

  function visibleRows() {
    if (draft.filter === 'pass') return passRows();
    if (draft.filter === 'fail') return failRows();
    return draft.rows;
  }

  function statusTag(text, ok) {
    return `<span class="status-tag ${ok ? 'status-success' : 'status-danger'}">${esc(text)}</span>`;
  }

  function uploadModal() {
    return `<div class="modal-backdrop" data-location-fee-batch="upload"><section class="modal modal-md"><div class="modal__header"><h2 class="modal__title">批量释放</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">上传 Excel，表头为商户ID、释放金额。系统按当前总览校验，确认后只释放通过的行。</div><div class="form-grid"><div class="form-field full"><label>导入文件 <span style="color:var(--admin-danger)">*</span></label><div class="upload-dropzone" data-upload-zone data-upload-max="1" tabindex="0"><input type="file" data-upload-input hidden accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><div class="upload-dropzone__icon">${icon('cloud-upload-alt')}</div><div class="upload-dropzone__copy"><strong>拖拽 Excel 到此处，或点击上传</strong><span>仅支持 .xlsx，单文件。金额须大于 0，且不超过当前可释放。</span></div><button class="btn btn-default" type="button" data-upload-browse>选择文件</button><ul class="upload-file-list" data-upload-list></ul></div></div><div class="form-field full"><label>示例文件</label><div class="command-group"><button type="button" class="btn btn-default" data-location-fee-batch-download="${esc(TEMPLATE_FILE)}">下载模板</button><button type="button" class="btn btn-default" data-location-fee-batch-download="${esc(PASS_FILE)}">下载全部通过示例</button><button type="button" class="btn btn-default" data-location-fee-batch-download="${esc(MIXED_FILE)}">下载含失败行示例</button></div></div></div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit>开始校验</button></div></section></div>`;
  }

  function previewModal() {
    const rows = visibleRows();
    const pass = passRows();
    const fail = failRows();
    const filterBtn = (id, label) => `<button type="button" class="btn ${draft.filter === id ? 'btn-primary' : 'btn-default'}" data-location-fee-batch-filter="${id}">${label}</button>`;
    const body = rows.map(row => `<tr><td>${esc(row.lineNo)}</td><td class="left"><span class="merchant-id">${esc(row.merchantId)}</span></td><td class="left">${esc(row.customerName)}</td><td>${esc(row.currency)}</td><td class="num">${esc(row.amountText)}</td><td class="num">${esc(row.releasableText)}</td><td>${statusTag(row.checkStatus, row.pass)}</td><td class="left">${esc(row.reason)}</td></tr>`).join('') || '<tr><td class="empty-state" colspan="8">当前筛选没有记录</td></tr>';
    const noticeClass = fail.length ? 'notice notice--warning' : 'notice';
    return `<div class="modal-backdrop" data-location-fee-batch="preview"><section class="modal modal-lg modal-batch-release"><div class="modal__header"><h2 class="modal__title">批量释放校验结果</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="${noticeClass}">文件 ${esc(draft.fileName)}。共 ${draft.rows.length} 行，可通过 ${pass.length} 行，不通过 ${fail.length} 行。可通过金额合计 ${esc(currencyTotals(pass))}。确认后只释放通过的行，不通过的行不会释放。</div><div class="command-group" style="margin-bottom:12px">${filterBtn('all', '全部')}${filterBtn('pass', '可通过')}${filterBtn('fail', '不通过')}<button type="button" class="btn btn-default" data-location-fee-batch-reupload>重新上传</button></div><div class="table-scroll"><table class="admin-table result-table"><thead><tr><th>行号</th><th class="left">商户ID</th><th class="left">客户名称</th><th>币种</th><th>Excel释放金额</th><th>当前可释放</th><th>校验结果</th><th class="left">原因</th></tr></thead><tbody>${body}</tbody></table></div></div><div class="modal__footer"><button type="button" class="btn btn-default" data-modal-close>取消</button><button type="button" class="btn btn-primary" data-modal-submit${pass.length ? '' : ' disabled'}>确认释放通过的 ${pass.length} 行</button></div></section></div>`;
  }

  function resultModal() {
    const released = draft.rows.filter(row => row.releaseStatus === '已释放');
    const skipped = draft.rows.filter(row => row.releaseStatus !== '已释放');
    const body = draft.rows.map(row => `<tr><td>${esc(row.lineNo)}</td><td class="left"><span class="merchant-id">${esc(row.merchantId)}</span></td><td class="left">${esc(row.customerName)}</td><td>${esc(row.currency)}</td><td class="num">${esc(row.amountText)}</td><td>${statusTag(row.releaseStatus || '未释放', row.releaseStatus === '已释放')}</td><td class="left">${esc(row.releaseStatus === '已释放' ? (row.releaseNo || '-') : row.reason)}</td></tr>`).join('');
    return `<div class="modal-backdrop" data-location-fee-batch="result"><section class="modal modal-lg modal-batch-release"><div class="modal__header"><h2 class="modal__title">批量释放结果</h2><button class="modal__close" type="button" data-modal-close>${icon('times')}</button></div><div class="modal__body"><div class="notice">已释放 ${released.length} 行，合计 ${esc(currencyTotals(released))}。未释放 ${skipped.length} 行。总览和预收池流水已按释放结果更新。</div><div class="table-scroll"><table class="admin-table result-table"><thead><tr><th>行号</th><th class="left">商户ID</th><th class="left">客户名称</th><th>币种</th><th>释放金额</th><th>释放结果</th><th class="left">说明</th></tr></thead><tbody>${body}</tbody></table></div></div><div class="modal__footer"><button type="button" class="btn btn-primary" data-modal-close>完成</button></div></section></div>`;
  }

  function reopen(html) {
    ctx.closeModal();
    ctx.openModal(html);
  }

  function applyRelease() {
    const stamp = ctx.currentTimestamp();
    passRows().forEach((item, index) => {
      const row = findOverview(item.merchantId);
      if (!row) {
        item.pass = false;
        item.checkStatus = '不通过';
        item.reason = '确认时总览已找不到该商户';
        item.releaseStatus = '未释放';
        return;
      }
      const current = money(row.releasable);
      if (item.amount > current + 0.0001) {
        item.pass = false;
        item.checkStatus = '不通过';
        item.reason = '确认时释放金额大于当前可释放';
        item.releasableText = formatMoney(current);
        item.releaseStatus = '未释放';
        return;
      }
      row.poolBalance = formatMoney(money(row.poolBalance) - item.amount);
      row.totalReceipt = formatMoney(money(row.totalReceipt) - item.amount);
      row.availableBalance = formatMoney(money(row.availableBalance) + item.amount);
      refreshOverviewRow(row);
      const releaseNo = `RL${stamp.replace(/[-: ]/g, '')}${String(index + 1).padStart(2, '0')}`;
      item.releaseStatus = '已释放';
      item.releaseNo = releaseNo;
      const pool = poolTab();
      if (pool) {
        pool.rows.unshift({
          occurredAt: stamp,
          merchantId: row.merchantId,
          customerName: row.customerName,
          direction: '出账',
          flowType: '释放回钱包',
          changeCurrency: row.currency || 'USD',
          changeAmount: `-${formatMoney(item.amount)}`,
          poolCurrency: row.currency || 'USD',
          poolChangeAmount: `-${formatMoney(item.amount)}`,
          fxRate: '1',
          accountId: '—',
          refNo: releaseNo,
          operator: '管理员',
          ops: ['查看详情']
        });
      }
    });
    failRows().forEach(item => {
      if (!item.releaseStatus) item.releaseStatus = '未释放';
    });
    draft.released = true;
    draft.step = 'result';
  }

  async function startValidate(backdrop) {
    const file = backdrop.querySelector('[data-upload-input]')?.files?.[0];
    if (!file) { ctx.showToast('请选择 Excel 文件', 'error'); return; }
    if (!/\.xlsx$/i.test(file.name || '')) { ctx.showToast('请上传 .xlsx 文件', 'error'); return; }
    try {
      const sheetRows = await readXlsxRows(file);
      draft.fileName = file.name;
      draft.rows = validateRows(sheetRows);
      draft.filter = 'all';
      draft.released = false;
      draft.step = 'preview';
      reopen(previewModal());
    } catch (error) {
      ctx.showToast(error.message || 'Excel 解析失败', 'error');
    }
  }

  function open() {
    draft.step = 'upload';
    draft.fileName = '';
    draft.filter = 'all';
    draft.rows = [];
    draft.released = false;
    ctx.openModal(uploadModal());
  }

  function handleClick(event) {
    const download = event.target.closest('[data-location-fee-batch-download]');
    if (download) {
      downloadFile(download.getAttribute('data-location-fee-batch-download'));
      ctx.showToast('已开始下载（原型）', 'success');
      return true;
    }
    const filter = event.target.closest('[data-location-fee-batch-filter]');
    if (filter) {
      draft.filter = filter.getAttribute('data-location-fee-batch-filter') || 'all';
      reopen(previewModal());
      return true;
    }
    if (event.target.closest('[data-location-fee-batch-reupload]')) {
      ctx.closeModal();
      open();
      return true;
    }
    return false;
  }

  async function handleSubmit(backdrop) {
    if (!backdrop?.matches('[data-location-fee-batch]')) return false;
    const step = backdrop.getAttribute('data-location-fee-batch');
    if (step === 'upload') {
      await startValidate(backdrop);
      return true;
    }
    if (step === 'preview') {
      if (!passRows().length) { ctx.showToast('没有可通过的行，不能释放', 'error'); return true; }
      applyRelease();
      ctx.render();
      reopen(resultModal());
      ctx.showToast(`已释放 ${draft.rows.filter(row => row.releaseStatus === '已释放').length} 行（原型）`, 'success');
      return true;
    }
    return true;
  }

  function bindDroppedFile(zone, files) {
    const input = zone?.querySelector('[data-upload-input]');
    if (!input || !files?.length) return;
    const transfer = new DataTransfer();
    transfer.items.add(files[0]);
    input.files = transfer.files;
  }

  function attach(nextCtx) {
    ctx = nextCtx;
    document.body.addEventListener('drop', event => {
      const zone = event.target.closest('[data-location-fee-batch] [data-upload-zone]');
      if (!zone) return;
      bindDroppedFile(zone, Array.from(event.dataTransfer?.files || []));
    });
  }

  window.BESTADS_LOCATION_FEE_BATCH = { attach, open, handleClick, handleSubmit, downloadTemplate: () => downloadFile(TEMPLATE_FILE) };
})();
