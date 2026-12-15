import {nodeData, nodePosition, summarizeNodes, directRouteTo, stageRewards, treeRewards, lottery, dailyTasks, offers, initialOffer} from './game-model.js?v=4';
import {mountExtras} from './extras-ui.js?v=2';
import {mountLedger, receiptText} from './purchase-ledger.js?v=3';
import {projectBalances} from './token-balances.js?v=3';

const byId = id => document.getElementById(id);
const format = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 6}).format;
const stages = [1, 2, 3, 4, 5];
const storageKey = 'tools.xmas26.game.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let stage = stages.includes(saved.stage) ? saved.stage : 1;
const chosen = new Set(nodeData.filter(n => Array.isArray(saved.chosen) && saved.chosen.includes(n.id)).map(n => n.id));
let focusNode = chosen.has(saved.focusNode) ? saved.focusNode : '';
const savedControls = ['rlv','rate','mode','route','scope','detail-tokens','node-id','custom-stage','tree','balance','used','day','first-short','offer'];
const option = (value, label) => new Option(label, value);
const range = (length, start = 0) => Array.from({length}, (_, i) => i + start);
const rlv = () => Number(byId('rlv').value);
const num = id => byId(id).value === '' ? NaN : Number(byId(id).value);
const inRange = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;

function nodeLabel(node) {
  const label = nodePosition(node);
  const cards = node.rewards['new卡'];
  return cards ? label + '（new卡 × ' + cards + '）' : label;
}

for (const s of stages) {
  const step = document.createElement('button');
  step.type = 'button';
  step.textContent = s;
  step.setAttribute('aria-label', '第 ' + s + ' 关');
  step.addEventListener('click', () => { stage = s; refresh(); });
  byId('stages').append(step);
  byId('custom-stage').add(option(s, '第 ' + s + ' 关'));
  const group = document.createElement('optgroup');
  group.label = '第 ' + s + ' 关';
  for (const n of nodeData.filter(n => n.stage === s)) {
    group.append(option(n.id, nodeLabel(n)));
    if (n.rewards['new卡']) {
      const button = document.createElement('button');
      button.type = 'button';
      const label = document.createElement('span');
      label.textContent = '第 ' + s + ' 关 · ' + nodePosition(n);
      const count = document.createElement('strong');
      count.textContent = n.rewards['new卡'] + ' 张';
      button.append(label, count);
      button.addEventListener('click', () => {
        byId('mode').value = 'node';
        byId('node-id').value = n.id;
        refresh();
        byId('result-title').focus();
      });
      byId('card-nodes').append(button);
    }
  }
  byId('node-id').append(group);
}
for (const n of range(10)) byId('tree').add(option(n, n ? '节点 ' + n : '尚未到达节点'));
for (const n of range(7, 1)) byId('day').add(option(n, '第 ' + n + ' 天'));
byId('offer').add(option('initial', '使用当前 RLV 的初始档'));
for (const o of offers) byId('offer').add(option(o.price, '$' + o.price.toFixed(2)));
for (const id of savedControls) {
  const el = byId(id);
  if (typeof saved[id] !== 'string') continue;
  if (el.tagName !== 'SELECT' || Array.from(el.options).some(o => o.value === saved[id])) el.value = saved[id];
}
function save() {
  const state = Object.fromEntries(savedControls.map(id => [id, byId(id).value]));
  try { localStorage.setItem(storageKey, JSON.stringify({...state, stage, focusNode, chosen:[...chosen]})); } catch {}
}

// Keep the player's coin unit as decimal digits so large balances retain their low-order digits.
function decimalParts(text) {
  const [whole, fraction = ''] = text.split('.');
  return {digits: BigInt(whole + fraction), scale: fraction.length};
}
function rateParts() {
  const raw = byId('rate').value.trim().replaceAll('，', ',');
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw)) return null;
  const parts = decimalParts(raw.replaceAll(',', ''));
  return parts.digits ? parts : null;
}
function coinRate() {
  return rateParts() ? Number(byId('rate').value.trim().replace(/[,，]/g, '')) : null;
}
function coinText(coefficient) {
  const rate = rateParts();
  if (!rate) return format(coefficient) + ' 刀金币';
  const normalized = Number(coefficient.toFixed(9)).toString();
  const c = decimalParts(normalized);
  const scale = c.scale + rate.scale;
  const digits = String(c.digits * rate.digits).padStart(scale + 1, '0');
  const whole = scale ? digits.slice(0, -scale) : digits;
  const tail = scale ? digits.slice(-scale).replace(/0+$/, '') : '';
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (tail ? '.' + tail : '') + ' 金币';
}
const rewardName = name => name === 'token' ? '小游戏 token' : name;
const rewardText = (name, amount) => name === '金币' ? coinText(amount) : rewardName(name) + ' × ' + format(amount);

function fillItems(id, rewards, empty) {
  const target = byId(id);
  target.replaceChildren();
  const entries = Object.entries(rewards);
  if (!entries.length) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = empty;
    target.append(p);
    return;
  }
  for (const [name, amount] of entries) {
    const row = document.createElement('div');
    row.className = 'result-item';
    const label = document.createElement('span');
    label.textContent = rewardName(name);
    const count = document.createElement('strong');
    count.textContent = name === '金币' ? coinText(amount) : '× ' + format(amount);
    row.append(label, count);
    target.append(row);
  }
}
function rows(tbody, data) {
  tbody.replaceChildren(...data.map(values => {
    const tr = document.createElement('tr');
    for (const value of values) tr.insertCell().textContent = value;
    return tr;
  }));
}
function comparison(id, current, total, {currentLabel, totalLabel, costs, empty}) {
  const table = byId(id);
  const headers = table.tHead.rows[0].cells;
  headers[1].textContent = currentLabel;
  headers[2].textContent = totalLabel;
  const body = table.tBodies[0];
  body.replaceChildren();
  function addRow(label, values, className = '') {
    const row = body.insertRow();
    row.className = className;
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    for (const text of values) row.insertCell().textContent = text;
    return row;
  }
  const names = new Set([...Object.keys(total), ...Object.keys(current)]);
  if (names.delete('金币') || costs) {
    const amounts = [current.金币, total.金币];
    const row = addRow('金币', amounts.map(value => value ? coinText(value) : '—'), 'coin-row');
    if (rateParts()) amounts.forEach((value, i) => {
      if (value) row.cells[i + 1].title = '配置 ' + format(value) + ' 刀金币';
    });
  }
  if (costs) {
    addRow('消耗小游戏 token', costs.map(format), 'cost-row');
    names.delete('new卡');
    addRow('new卡', [current, total].map(rewards => (rewards['new卡'] ?? 0) + ' 张'));
  }
  for (const name of names) {
    addRow(rewardName(name), [current, total].map(rewards => rewards[name] ? '× ' + format(rewards[name]) : '—'));
  }
  if (!body.rows.length) addRow('奖励', [empty, empty]);
}

function updateFocus() {
  const select = byId('custom-focus');
  const selected = nodeData.filter(n => chosen.has(n.id));
  if (!chosen.has(focusNode)) focusNode = selected.at(-1)?.id ?? '';
  select.replaceChildren(...selected.map(n => option(n.id, nodeLabel(n))));
  if (!selected.length) select.add(option('', '尚未勾选节点'));
  select.disabled = !selected.length;
  select.value = focusNode;
}

function picker() {
  const target = byId('node-picker');
  target.replaceChildren();
  for (const n of nodeData.filter(n => n.stage === num('custom-stage'))) {
    const label = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = chosen.has(n.id);
    check.addEventListener('change', () => {
      if (check.checked) { chosen.add(n.id); focusNode = n.id; } else chosen.delete(n.id);
      updateFocus(); renderRoute(); save();
    });
    label.append(check, nodeLabel(n));
    target.append(label);
  }
}
function renderNodeDetails(result, routeNodes) {
  const input = byId('detail-tokens');
  const raw = input.value.trim().replaceAll('，', ',');
  const start = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) ? Number(raw.replaceAll(',', '')) : NaN;
  const valid = Number.isSafeInteger(start);
  input.setAttribute('aria-invalid', String(raw !== '' && !valid));

  const plan = projectBalances(result.nodes, routeNodes, ledger.getRecords(), valid ? start : null);
  ledger.setNodes(result.nodes);
  ledger.setReceipts(plan.receipts);
  const showEntries = plan.lines.some(line => line.entries.length);
  const showReceipts = plan.purchased > 0n;
  byId('receipt-heading').hidden = !showReceipts;
  for (const th of document.querySelectorAll('#node-detail-table .ledger-column')) th.hidden = !showEntries;
  rows(byId('node-breakdown'), plan.lines.map(({node, entries, balance}) => {
    const row = [
      nodePosition(node), format(node.tokens),
      ...(showReceipts ? [entries.map(entry => receiptText(entry, plan.receipts)).join('\n') || '—'] : []),
      balance === null ? '—' : balance < 0 ? '缺 ' + format(-balance) : format(balance),
      Object.entries(node.rewards).map(([k,v]) => rewardText(k,v)).join('、') || '—',
    ];
    if (showEntries) row.push(
      entries.length ? nodePosition(node) : '—',
      entries.map(e => e.before === null ? '沿用' : format(e.before)).join('\n') || '—',
      entries.map(e => e.price === null ? '仅记录余额' : '$' + e.price.toFixed(2) + '（+' + format(e.tokens) + '）').join('\n') || '—'
    );
    return row;
  }));
  const summary = [];
  if (raw !== '' && !valid) summary.push('起始 token 请输入有效的非负整数。');
  if (plan.carryFrom) summary.push('已从' + nodePosition(plan.carryFrom) + ' 的实有余额接算。');
  if (plan.end !== null || plan.purchased > 0n) {
    let text = '本范围共消耗 ' + format(result.tokens) + ' 个 token，';
    if (plan.purchased > 0n) text += '礼包到账 ' + format(plan.purchased) + ' 个，';
    if (plan.end === null) text += '填写起始或购前余额可算出剩余数量。';
    else text += (plan.end < 0 ? '还缺 ' + format(-plan.end) : '走完剩余 ' + format(plan.end)) + ' 个。';
    summary.push(text);
  }
  byId('detail-token-summary').textContent = summary.join(' ');
}
function renderRoute() {
  const mode = byId('mode').value;
  const route = byId('route').value;
  byId('stage-controls').hidden = mode !== 'stage';
  byId('node-control').hidden = mode !== 'node';
  byId('custom-controls').hidden = mode !== 'custom';
  Array.from(byId('stages').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === stage)));
  let current, total, currentLabel, totalLabel, badge, basis = '';
  if (mode === 'stage') {
    current = stageRewards(stage, route, 'stage');
    total = stageRewards(stage, route, 'cumulative');
    currentLabel = '第 ' + stage + ' 关奖励';
    totalLabel = '至第 ' + stage + ' 关累计';
    badge = byId('route').selectedOptions[0].textContent;
    if (route === 'side') basis = '此处合计所选范围内所有支线的奖励和消耗。';
  } else if (mode === 'node') {
    const id = byId('node-id').value;
    current = summarizeNodes([id]);
    total = directRouteTo(id);
    currentLabel = '当前节点奖励';
    totalLabel = '路径累计';
    badge = '节点 ' + id;
    basis = '路径累计包含到该点的主线和所经的同一支线。走过其他支线时，可在「自选已走节点」核对实际累计。';
  } else {
    current = summarizeNodes(focusNode ? [focusNode] : []);
    total = summarizeNodes(chosen);
    currentLabel = focusNode ? '节点 ' + focusNode + ' 奖励' : '当前节点奖励';
    totalLabel = '已选节点累计';
    badge = '已选 ' + total.nodes.length + ' 个节点';
    if (!chosen.size) basis = '勾选已走节点后可对照奖励。';
  }
  byId('result-scope').textContent = badge;
  byId('route-basis').textContent = basis;
  comparison('route-comparison', current.rewards, total.rewards, {
    currentLabel, totalLabel, costs:[current.tokens, total.tokens],
  });
  byId('route-note').textContent = mode === 'stage' && route === 'required'
    ? '支线按表内必走标记统计。未标记的支线火把、气球可在自选节点中核对。' : '';
  if (byId('nodes-details').open) {
    renderNodeDetails(byId('scope').value === 'stage' ? current : total, total.nodes);
  }
}
function renderSideRewards() {
  const node = num('tree');
  const current = treeRewards(node, 'node');
  const total = treeRewards(node);
  comparison('tree-comparison', current, total, {
    currentLabel:'当前节点奖励', totalLabel:node ? '至节点 ' + node + ' 累计' : '累计奖励', empty:'暂无',
  });
  byId('tree-note').textContent = !node ? '达到节点 4、7、9 时可领取奖励。'
    : Object.keys(current).length ? '' : '节点 ' + node + ' 没有新增奖励。';
  byId('reserve').textContent = '预约成功可得 ' + coinText(1) + '。';
  const balance = num('balance'), used = num('used');
  const valid = inRange(balance, Number.MAX_SAFE_INTEGER) && inRange(used, 20);
  byId('balance').setAttribute('aria-invalid', String(!inRange(balance, Number.MAX_SAFE_INTEGER)));
  byId('used').setAttribute('aria-invalid', String(!inRange(used, 20)));
  const result = lottery(valid ? balance : 0, valid ? used : 0);
  byId('lottery-summary').textContent = valid
    ? '可再抽 ' + result.draws + ' 次，消耗 ' + format(result.spent) + ' 个 token，剩余 ' + format(result.remaining) + ' 个。'
    : '请填写非负整数，已抽次数须为 0 至 20。';
  rows(byId('draw-rows'), result.options.map(o => [rewardText(o.name, o.quantity), (o.probability*100).toFixed(2) + '%']));
}
function renderTokens() {
  const tasks = dailyTasks(rlv(), num('day'), byId('first-short').value === '1');
  const total = tasks.reduce((sum,t) => sum + t.tokens, 0);
  byId('daily-result').textContent = '当日 5 项全部完成可领 ' + total + ' 个小游戏 token。';
  rows(byId('daily-table'), tasks.map(t => [t.label, t.unit === '刀金币' ? coinText(t.target) : format(t.target) + ' ' + t.unit, t.tokens]));
  const start = initialOffer(rlv());
  const selected = byId('offer').value === 'initial' ? start : offers.find(x => x.price === num('offer'));
  byId('offer-summary').textContent = 'RLV ' + rlv() + ' 起档 $' + start.price.toFixed(2) + '，每单 ' + start.tokens + ' 个 token。';
  const attainable = selected.price >= start.price;
  byId('offer-result').textContent = '';
  if (attainable) fillItems('offer-result', {'小游戏 token':selected.tokens}, '');
  else byId('offer-result').textContent = '该价格低于此账号的初始档位。';
}
const refreshExtras = mountExtras({pass:byId('pass'),collection:byId('collection')},{coinRate,coinText,format,rlv});
const ledger = mountLedger({
  onChange:renderRoute,
  onLocate(nodeId) {
    const node = nodeData.find(node => node.id === nodeId);
    const findRow = () => Array.from(byId('node-breakdown').rows).find(row => row.cells[0].textContent === nodePosition(node));
    let row = findRow();
    if (!row) {
      stage = node.stage;
      byId('mode').value = 'stage';
      byId('scope').value = 'stage';
      if (!stageRewards(stage, byId('route').value, 'stage').nodes.includes(node)) byId('route').value = 'all';
      refresh();
      row = findRow();
    }
    if (row) {
      row.tabIndex = -1;
      row.focus();
      row.scrollIntoView({block:'center', inline:'nearest'});
    }
  },
});
function refresh() {
  const invalid = byId('rate').value.trim() !== '' && !rateParts();
  byId('rate').setAttribute('aria-invalid',String(invalid));
  byId('rate-hint').textContent = invalid ? '请输入大于 0 的金币数，当前按刀数显示' : '留空时显示配置的刀数';
  renderRoute(); renderSideRewards(); renderTokens(); refreshExtras(); save();
}
byId('custom-focus').addEventListener('change', () => {
  focusNode = byId('custom-focus').value; renderRoute(); save();
});
byId('nodes-details').addEventListener('toggle', renderRoute);
byId('pick-required').addEventListener('click', () => {
  for (const n of nodeData.filter(n => n.stage === num('custom-stage') && n.required)) chosen.add(n.id);
  picker(); updateFocus(); refresh();
});
byId('clear-stage').addEventListener('click', () => {
  for (const n of nodeData.filter(n => n.stage === num('custom-stage'))) chosen.delete(n.id);
  picker(); updateFocus(); refresh();
});
for (const id of savedControls) {
  const el = byId(id);
  el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
    if (id === 'detail-tokens' || id === 'scope') {
      renderRoute();
      save();
      return;
    }
    if (id === 'custom-stage') picker();
    refresh();
  });
}
function showTab() {
  const links = Array.from(document.querySelectorAll('.tabs a'));
  const active = links.find(a => a.hash === location.hash) || links[0];
  for (const a of links) {
    const current = a === active;
    byId(a.hash.slice(1)).hidden = !current;
    if (current) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  }
}
for (const a of document.querySelectorAll('.tabs a')) a.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== a.hash) history.pushState(null,'',a.hash);
  showTab();
});
window.addEventListener('hashchange',showTab);
picker(); updateFocus(); refresh(); showTab();
