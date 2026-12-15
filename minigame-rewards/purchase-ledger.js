import { nodeData, offers } from './game-model.js?v=3';

const key = 'tools.xmas26.node-purchases.v1';
const mainNodes = new Map(nodeData.filter(node => node.path === 'main').map(node => [node.id, node]));
const configuredOffers = new Map(offers.map(offer => [String(offer.price), offer]));
const format = new Intl.NumberFormat('zh-CN').format;

function readRecords() {
  const entries = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(entries)) throw new TypeError('Invalid purchase ledger');
  const ids = new Set();
  return entries.filter(entry => {
    if (!entry || typeof entry.id !== 'string' || !entry.id || ids.has(entry.id) || !mainNodes.has(entry.nodeId)) return false;
    if (entry.before !== null && !(Number.isSafeInteger(entry.before) && entry.before >= 0)) return false;
    const hasOffer = Number.isFinite(entry.price) && entry.price > 0 && Number.isSafeInteger(entry.tokens) && entry.tokens > 0;
    const balanceOnly = entry.price === null && entry.tokens === 0 && entry.before !== null;
    if (!hasOffer && !balanceOnly) return false;
    ids.add(entry.id);
    return true;
  });
}

function parseBalance(text) {
  const value = text.trim().replaceAll('，', ',');
  if (!value) return null;
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)) return NaN;
  return Number(value.replaceAll(',', ''));
}

export function mountLedger({ onChange, onLocate }) {
  const get = id => document.getElementById(id);
  const form = get('ledger-form');
  const nodes = get('ledger-node');
  const balance = get('ledger-before');
  const packs = get('ledger-offer');
  const save = get('ledger-save');
  const cancel = get('ledger-cancel');
  const message = get('ledger-message');
  const history = get('ledger-records');
  let editing = null;
  let records = [];
  try { records = readRecords(); }
  catch { message.textContent = '无法读取本浏览器的进度记录。'; }

  nodes.replaceChildren(new Option('选择主线节点', ''));
  let group;
  for (const node of mainNodes.values()) {
    const stage = '第 ' + node.stage + ' 关';
    if (group?.label !== stage) {
      group = document.createElement('optgroup');
      group.label = stage;
      nodes.append(group);
    }
    group.append(new Option('主线 ' + node.id, node.id));
  }
  packs.replaceChildren(new Option('仅记录余额', ''));
  for (const offer of offers) {
    packs.add(new Option('$' + offer.price.toFixed(2) + '（+' + offer.tokens + ' token）', String(offer.price)));
  }

  function resetEditor() {
    editing = null;
    balance.value = '';
    packs.value = '';
    packs.querySelector('[data-historical]')?.remove();
    save.textContent = '保存记录';
    cancel.hidden = true;
  }

  function beginEdit(record) {
    resetEditor();
    editing = record;
    nodes.value = record.nodeId;
    balance.value = record.before === null ? '' : String(record.before);
    if (record.price !== null && !configuredOffers.has(String(record.price))) {
      const old = new Option('$' + record.price.toFixed(2) + '（+' + record.tokens + ' token）', String(record.price));
      old.dataset.historical = '';
      packs.add(old);
    }
    packs.value = record.price === null ? '' : String(record.price);
    save.textContent = '保存修改';
    cancel.hidden = false;
    message.textContent = '正在修改主线 ' + record.nodeId + ' 的记录。';
    balance.focus();
  }

  function render() {
    history.replaceChildren();
    if (!records.length) {
      const cell = history.insertRow().insertCell();
      cell.colSpan = 3;
      cell.className = 'muted';
      cell.textContent = '暂无记录';
      return;
    }
    for (const record of records) {
      const row = history.insertRow();
      const locate = document.createElement('button');
      locate.type = 'button';
      locate.className = 'ledger-locate';
      locate.textContent = '主线 ' + record.nodeId;
      locate.title = '在节点明细中定位' + locate.textContent;
      locate.setAttribute('aria-label', locate.title);
      locate.addEventListener('click', () => onLocate(record.nodeId));
      row.insertCell().append(locate);
      row.insertCell().textContent = record.before === null ? '沿用推算余额' : format(record.before);
      const cell = row.insertCell();
      cell.append(record.price === null ? '仅记录余额' : '$' + record.price.toFixed(2) + '（+' + format(record.tokens) + ' token）');
      const actions = document.createElement('div');
      actions.className = 'ledger-actions';
      for (const action of ['修改', '删除']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = action;
        button.addEventListener('click', () => {
          if (action === '修改') beginEdit(record);
          else persist(null, record);
        });
        actions.append(button);
      }
      cell.append(actions);
    }
  }

  function persist(next, previous) {
    try {
      const latest = readRecords();
      if (previous) {
        const index = latest.findIndex(record => record.id === previous.id);
        if (index < 0 || JSON.stringify(latest[index]) !== JSON.stringify(previous)) {
          records = latest;
          resetEditor();
          render();
          onChange();
          message.textContent = '这条记录已在其他页面更新，请核对后重新操作。';
          return;
        }
        if (next) latest[index] = next;
        else latest.splice(index, 1);
      } else latest.push(next);
      localStorage.setItem(key, JSON.stringify(latest));
      records = latest;
    } catch {
      message.textContent = '未能保存变更，请检查浏览器的本地存储权限或可用空间。';
      return;
    }
    if (next || previous?.id === editing?.id) resetEditor();
    render();
    onChange();
    message.textContent = next ? '已保存主线 ' + next.nodeId + ' 的记录。' : '已删除主线 ' + previous.nodeId + ' 的记录。';
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const nodeId = nodes.value;
    const before = parseBalance(balance.value);
    if (!mainNodes.has(nodeId)) {
      message.textContent = '请选择扣费前所处的主线节点。';
      nodes.focus();
      return;
    }
    if (before !== null && !Number.isSafeInteger(before)) {
      message.textContent = '购买前余额请输入有效的非负整数。';
      balance.focus();
      return;
    }
    const price = packs.value ? Number(packs.value) : null;
    if (before === null && price === null) {
      message.textContent = '请填写当前余额或选择已购买的礼包。';
      balance.focus();
      return;
    }
    const tokens = price === null ? 0 : price === editing?.price ? editing.tokens : configuredOffers.get(packs.value).tokens;
    persist({ id: editing?.id ?? crypto.randomUUID(), nodeId, before, price, tokens }, editing);
  });
  cancel.addEventListener('click', () => {
    resetEditor();
    message.textContent = '';
  });
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== key) return;
    try { records = readRecords(); }
    catch { message.textContent = '无法读取其他页面更新的进度记录。'; return; }
    render();
    onChange();
  });

  resetEditor();
  render();
  return { getRecords: () => records };
}
