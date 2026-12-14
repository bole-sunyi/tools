import {nodeData, summarizeNodes, stageRewards, treeRewards, lottery, dailyTasks, offers, initialOffer} from './game-model.js';
import {mountExtras} from './extras-ui.js';

const byId = id => document.getElementById(id);
const format = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 6}).format;
const stages = [1, 2, 3, 4, 5];
const storageKey = 'tools.xmas26.game.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let stage = stages.includes(saved.stage) ? saved.stage : 1;
const chosen = new Set(nodeData.filter(n => Array.isArray(saved.chosen) && saved.chosen.includes(n.id)).map(n => n.id));
const savedControls = ['rlv','rate','mode','route','scope','node-id','custom-stage','tree','balance','used','day','first-short','offer'];
const option = (value, label) => new Option(label, value);
const range = (length, start = 0) => Array.from({length}, (_, i) => i + start);
const rlv = () => Number(byId('rlv').value);
const num = id => byId(id).value === '' ? NaN : Number(byId(id).value);
const inRange = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;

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
    group.append(option(n.id, (n.path === 'main' ? '主线 ' : '支线 ') + n.id));
  }
  byId('node-id').append(group);
}
for (const n of range(10)) byId('tree').add(option(n, n ? '累计至节点 ' + n : '尚未到达奖励节点'));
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
  try { localStorage.setItem(storageKey, JSON.stringify({...state, stage, chosen:[...chosen]})); } catch {}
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
function picker() {
  const target = byId('node-picker');
  target.replaceChildren();
  for (const n of nodeData.filter(n => n.stage === num('custom-stage'))) {
    const label = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = chosen.has(n.id);
    check.addEventListener('change', () => {
      if (check.checked) chosen.add(n.id); else chosen.delete(n.id);
      renderRoute(); save();
    });
    label.append(check, (n.path === 'main' ? '主线 ' : '支线 ') + n.id);
    target.append(label);
  }
}
function renderRoute() {
  const mode = byId('mode').value;
  const route = byId('route').value;
  const cumulative = byId('scope').value === 'cumulative';
  byId('stage-controls').hidden = mode !== 'stage';
  byId('node-control').hidden = mode !== 'node';
  byId('custom-controls').hidden = mode !== 'custom';
  Array.from(byId('stages').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === stage)));
  let result, scope;
  if (mode === 'stage') {
    result = stageRewards(stage, route, byId('scope').value);
    scope = (cumulative ? '累计至第 ' : '单关 · 第 ') + stage + ' 关';
  } else if (mode === 'node') {
    result = summarizeNodes([byId('node-id').value]);
    scope = '节点 ' + byId('node-id').value;
  } else {
    result = summarizeNodes(chosen);
    scope = '已选 ' + result.nodes.length + ' 个节点';
  }
  const {金币:coins = 0, ...items} = result.rewards;
  byId('result-scope').textContent = scope;
  byId('result-coins').textContent = coinText(coins).split(' ')[0];
  byId('coin-note').textContent = rateParts() ? '金币 · 配置 ' + format(coins) + ' 刀' : '刀金币 · 填写账号参数可换算';
  byId('result-tokens').textContent = format(result.tokens);
  fillItems('result-items', items, '当前选择没有道具奖励。');
  byId('node-count').textContent = '（' + result.nodes.length + ' 个）';
  byId('route-note').textContent = mode === 'stage' && route === 'required'
    ? '支线按表内必走标记统计。未标记的支线火把、气球可在自选节点中核对。' : '';
  if (items['new卡']) {
    byId('new-card-note').textContent = 'new卡优先补未拥有的低级或中级卡，两类均集齐后可重复。';
  } else { byId('new-card-note').textContent = ''; }
  if (byId('nodes-details').open) {
    rows(byId('node-breakdown'), result.nodes.map(n => [
      (n.path === 'main' ? '主线 ' : '支线 ') + n.id, format(n.tokens),
      Object.entries(n.rewards).map(([k,v]) => rewardText(k,v)).join('、') || '—'
    ]));
  }
}
function renderSideRewards() {
  fillItems('tree-result', treeRewards(num('tree')), '达到节点 4、7、9 时可领取奖励。');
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
function refresh() {
  const invalid = byId('rate').value.trim() !== '' && !rateParts();
  byId('rate').setAttribute('aria-invalid',String(invalid));
  byId('rate-hint').textContent = invalid ? '请输入大于 0 的金币数，当前按刀数显示' : '留空时显示配置的刀数';
  renderRoute(); renderSideRewards(); renderTokens(); refreshExtras(); save();
}
byId('nodes-details').addEventListener('toggle', renderRoute);
byId('pick-required').addEventListener('click', () => {
  for (const n of nodeData.filter(n => n.stage === num('custom-stage') && n.required)) chosen.add(n.id);
  picker(); refresh();
});
byId('clear-stage').addEventListener('click', () => {
  for (const n of nodeData.filter(n => n.stage === num('custom-stage'))) chosen.delete(n.id);
  picker(); refresh();
});
for (const id of savedControls) {
  const el = byId(id);
  el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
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
picker(); refresh(); showTab();
