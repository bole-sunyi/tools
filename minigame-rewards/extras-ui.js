import {
  calculatePass, calculateCollection, collectionSpin, dailyMissionTokens, dropBlast, duplicateShop,
  guildRewards, passSpin, settlement, shopPacks, wheelOutcomes, wildOffers,
} from './extras.mjs?v=2';

const STORAGE = 'xmas-2026-rewards-extras-v1';
const TIERS = [0, 1, 2, 3].map(n => [n, 'RLVM ' + n]);

function select(name, label, options) {
  const items = options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
  return `<label class="field">${label}<select data-name="${name}">${items}</select></label>`;
}

function number(name, label, value = '0', { max, min = 0, step = 1, placeholder = '' } = {}) {
  return `<label class="field">${label}
    <input data-name="${name}" type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}"
      min="${min}" ${max === undefined ? '' : 'max="' + max + '"'} step="${step}" value="${value}" placeholder="${placeholder}">
  </label>`;
}

function check(name, label) {
  return `<label class="extra-check"><input data-name="${name}" type="checkbox"> ${label}</label>`;
}

function details(title, body, open = false) {
  return `<details class="panel extra-detail"${open ? ' open' : ''}><summary>${title}</summary><div class="extra-detail-body">${body}</div></details>`;
}

function result(id) {
  return `<div data-result="${id}"></div>`;
}

function passMarkup() {
  return `<section class="panel">
    <h2 class="section-title">Pass 进度</h2>
    <div class="controls grid2 extra-controls">
      ${select('passTier', '基础 RLVM（与 Wild 礼包共用）', TIERS)}
      ${select('paidTracks', '已解锁的奖励轨道', [[0, '免费'], [1, '免费 + Pass 1'], [2, '免费 + Pass 1 + Pass 2']])}
      ${number('points', '累计 Pass 点数')}
      ${check('superR', '符合超 R 资格')}
    </div>
    <p class="muted extra-note">Pass 使用活动开始时的 RLVM。上次节日活动购买过 Pass 且历史总付费 ≥ 5,000 时，勾选超 R。</p>
    ${result('passProgress')}
  </section>
  <section class="panel"><h2 class="section-title">Pass 节点奖励</h2>${result('passTotal')}</section>
  ${details('查看 50 个节点的奖励', result('passLevels'))}
  ${details('Pass 购买价格', result('prices'))}
  ${details('转轮奖励与抽中概率', `<div class="controls grid2 extra-controls">
    ${select('previousPass', '上次节日是否购买 Pass', [[0, '未购买'], [1, '已购买']])}
    ${select('wheelDay', '活动日期', [[1, '首日'], [0, '非首日']])}
    ${select('grandWon', '本次活动是否已中转轮大奖', [[0, '尚未抽中'], [1, '已抽中']])}
    </div>${result('wheelBasis')}<p class="muted extra-note">按实验组三层同转的配置，显示每个落点的奖励和概率。</p>${result('wheel')}`)}
  ${details('Spin 获取 Pass token', `<div class="controls grid2 extra-controls">
    ${number('betUsd', '本次 bet（美元）', '', {step:'any', placeholder:'如 1.5'})}
    ${number('dailyTokens', '今日已通过 Spin 获得的 Pass token')}
    ${number('spinAc', 'Pass 进度概率 AC', '1', {step:'any'})}
    </div>${result('spin')}`)}
  ${details('每日任务与 BC 的 Pass token', `<p class="muted">单项任务奖励（Pass token）</p><div class="extra-missions">${Object.entries(dailyMissionTokens).map(([name, tokens], i) => check('mission'+i, name + ' × ' + tokens)).join('')}</div>${result('dailyMission')}`)}
  ${details('公会挑战奖励', `<div class="controls grid2 extra-controls">
    ${number('guildTarget','公会总目标', '', {min:20, placeholder:'至少 20'})}
    ${number('guildProgress','公会当前累计贡献')}
    ${number('contribution','账号个人贡献', '0', {max:250})}
    </div>${result('guild')}`)}
  ${details('Pass 未领取道具折算', `<div class="controls grid2 extra-controls">
    ${number('miniTokens','未领取小游戏 token')}${number('unclaimedPacks','未领取材料包')}
    </div>${result('settlement')}`)}`;
}

function collectionMarkup() {
  const albumOptions = Array.from({length:6}, (_, i) => [i+1, '第 ' + (i+1) + ' 册']);
  return `<section class="panel"><h2 class="section-title">收集册奖励</h2>
    <p class="muted extra-note">勾选账号已集齐的收集册。集齐六本后追加 ALL CLEAR 奖励。</p>
    <div class="extra-albums" data-result="albumChoices"></div>
    <div class="controls grid2 extra-controls">
      ${select('currentChapter','本次核对的收集册', [['', '选择已完成的一册'], ...albumOptions])}
      ${select('lastChapter','实际最后完成的收集册', [['', '请选择'], ...albumOptions])}
    </div>
    ${result('collectionTotal')}
    ${result('allClear')}
  </section>
  <section class="panel"><h2 class="section-title">收集排行榜</h2>
    <div class="controls grid2 extra-controls">${number('openedPacks','已开启材料包数')}
    ${number('rank','结算名次', '', {min:1,placeholder:'输入名次'})}</div>${result('ranking')}
  </section>
  ${details('商店购买赠送材料包', `<div class="controls grid2 extra-controls">
    ${select('shopKind','商店类型',[['daily','Daily'],['upgrade','活动 Upgrade']])}
    ${number('shopPrice','购买价格（美元）','',{step:0.01,placeholder:'如 24.99'})}
    </div>${result('shop')}`)}
  ${details('Wild 二选一礼包', `<div class="controls grid2 extra-controls">
    ${select('wildTier','基础 RLVM（与 Pass 共用）',TIERS)}
    ${number('wildPurchases','此前已购买该礼包次数')}
    ${number('missingCards','还缺多少种徽章','48',{max:48})}
    </div>${result('wild')}`)}
  ${details('Spin 掉落材料包', `<div class="controls grid2 extra-controls">
    ${number('dailyPacks','今日已通过 Spin 获得的材料包')}
    </div>${result('collectionSpin')}`)}
  ${details('Drop Blast 节点奖励', `<div class="controls grid2 extra-controls">
    ${number('nodes','本轮已完成的奖励节点数','0',{max:8})}
    ${number('dropAc','材料包数量 AC','1',{step:'any'})}
    </div>${result('drop')}<p class="muted extra-note">累计材料包按所有已完成节点使用同一 AC 计算，每个节点分别向上取整。</p>`)}
  ${details('重复材料兑换', `<div class="controls grid2 extra-controls">${number('duplicates','当前重复材料数量')}</div>${result('duplicateShop')}`)}`;
}

function table(headers, rows, className = '') {
  return `<div class="table-wrap extra-table"><table class="data-table ${className}"><thead><tr>${headers.map(header => '<th scope="col">' + header + '</th>').join('')}</tr></thead>
    <tbody>${rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
}

function note(text) {
  return `<p class="muted extra-note">${text}</p>`;
}

function status(text) {
  return `<p class="extra-status">${text}</p>`;
}

export function mountExtras({pass, collection}, context) {
  const fmt = context.format || (v => new Intl.NumberFormat('zh-CN',{maximumFractionDigits:6}).format(v));
  const coinText = context.coinText || (amount => context.coinRate() ? fmt(amount * context.coinRate()) + ' 金币' : fmt(amount) + ' 刀金币');
  pass.innerHTML = passMarkup();
  collection.innerHTML = collectionMarkup();
  const results = {};
  for (const area of [pass,collection]) {
    for (const element of area.querySelectorAll('[data-result]')) results[element.dataset.result] = element;
  }
  results.albumChoices.innerHTML = Array.from({length:6}, (_, i) => `<label class="extra-album">
    <input data-name="album${i+1}" type="checkbox">
    <span><strong>第 ${i+1} 册</strong><small data-album="${i+1}"></small></span></label>`).join('');

  const fields = {};
  for (const area of [pass,collection]) {
    for (const item of area.querySelectorAll('[data-name]')) fields[item.dataset.name] = item;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    if (saved && typeof saved === 'object') {
      for (const [key, value] of Object.entries(saved)) {
        const field = fields[key];
        if (!Object.hasOwn(fields, key)) continue;
        if (field.type === 'checkbox') field.checked = value === true;
        else if (field.tagName === 'SELECT' && Array.from(field.options).some(o => o.value === value)) field.value = value;
        else if (field.type === 'number' && typeof value === 'string') field.value = value;
      }
      if (saved.passTier === 'super') {
        fields.superR.checked = true;
        fields.passTier.value = fields.wildTier.value;
      }
    }
  } catch {}
  fields.wildTier.value = fields.passTier.value;
  const n = key => {
    const field = fields[key];
    if (field.value === '' || !field.validity.valid) return null;
    const value = Number(field.value);
    if (!Number.isFinite(value) || (field.step === '1' && !Number.isSafeInteger(value))) return null;
    return value;
  };
  function set(key, html) {
    if (results[key].innerHTML !== html) results[key].innerHTML = html;
  }
  function amount(name, value) {
    return name === '金币' ? coinText(value) : name + ' × ' + fmt(value);
  }
  function rewardText(items, fallback = '—') {
    const entries = Object.entries(items).filter(([,qty]) => qty !== 0);
    return entries.length ? entries.map(([name,qty]) => amount(name,qty)).join('、') : fallback;
  }
  function rewardList(items, empty) {
    const entries = Object.entries(items).filter(([,qty]) => qty !== 0);
    if (!entries.length) return note(empty);
    return '<ul class="extra-rewards">' + entries.map(([name,value]) => {
      const qty = name === '金币' ? coinText(value) : '× ' + fmt(value);
      return `<li><span>${name}</span><strong>${qty}</strong></li>`;
    }).join('') + '</ul>';
  }
  function rewardComparison(currentLabel, current, totalLabel, totals, empty) {
    const names = new Set([...Object.keys(current ?? {}), ...Object.keys(totals)]);
    const qty = (name, value) => name === '金币' ? coinText(value) : fmt(value);
    const rows = Array.from(names, name => [
      name, current === null ? '待选' : qty(name, current[name] ?? 0), qty(name, totals[name] ?? 0),
    ]);
    if (!names.size) rows.push(['—','暂无奖励','暂无奖励']);
    return table(['奖励', currentLabel, totalLabel], rows, 'extra-comparison') + (names.size ? '' : note(empty));
  }
  function formValues(names) {
    const data = Object.fromEntries(names.map(key => [key, n(key)]));
    return Object.values(data).every(v => v !== null) ? data : null;
  }
  function renderPass() {
    const tier = fields.passTier.value;
    const superR = fields.superR.checked;
    const points = n('points');
    const paidTracks = n('paidTracks');
    const passData = calculatePass({rlvm:Number(tier),superR,points:points ?? 0,paidTracks});
    const {level,nextPoints,prices,levels} = passData;
    const progress = points === null ? '请输入有效的累计 Pass 点数。'
      : '已达 ' + level + ' 级' + (nextPoints === null ? ' · 已达最高配置等级' : ' · 距 ' + (level + 1) + ' 级还差 ' + fmt(nextPoints - points) + ' 点');
    set('passProgress',status(progress));
    const levelName = level ? '（第 ' + level + ' 级）' : '';
    set('passTotal',points === null ? note('请输入有效的累计 Pass 点数。') :
      rewardComparison('当前等级奖励' + levelName, passData.currentRewards, '累计应得奖励', passData.totals,
        '达到第 1 级（5 点）后即可获得首个节点奖励。'));
    set('prices',table(['购买方式','价格（美元）'], [
      ['单买 Pass 1',prices.pass1],['同时购买 Pass 1 + 2',prices.both],['已有 Pass 1，补购 Pass 2',prices.upgrade],['配置划线价',prices.list],
    ]));
    set('passLevels',table(['等级','累计点数','免费','Pass 1','Pass 2'],levels.map(row => [
      row.level,row.points,rewardText(row.free),rewardText(row.pass1),rewardText(row.pass2),
    ])));
    fields.previousPass.closest('label').hidden = superR;
    set('wheelBasis',superR ? note('超 R 已满足上次购买 Pass 的条件，此处按已购买计算。') : '');
    const wheel = wheelOutcomes({rlv:context.rlv(),previousPass:superR || !!n('previousPass'),firstDay:!!n('wheelDay'),grandWon:!!n('grandWon'),paidTracks});
    set('wheel',wheel.every(row => row.probability === null) ? note('当前条件下配置权重合计为 0，无法确定落点。')
      : table(['落点','概率','已解锁轨道奖励'],wheel.map(row=>[row.index,fmt(Math.round(row.probability*10000)/100)+'%',rewardText(row.rewards)])));
    const spinFields = formValues(['betUsd','dailyTokens','spinAc']);
    if (spinFields && spinFields.betUsd > 0) {
      try {
        const data = passSpin({rlv:context.rlv(),betUsd:spinFields.betUsd,dailyTokens:spinFields.dailyTokens,ac:spinFields.spinAc});
        set('spin',status('每次 Spin 有 ' + fmt(data.probability * 100) + '% 概率增加 ' + fmt(data.progressPercent) + '% 进度。每满一管发放 ' + data.tokensPerBar + ' 个 Pass token，保留溢出进度。'));
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        set('spin',note('按该 AC 计算的概率超过 100%，请核对 AC。'));
      }
    } else set('spin',note('填写大于 0 的 bet 和有效参数后可查看本次 Spin 的掉落规则。'));
    const missionCount = Object.values(dailyMissionTokens).reduce((total, tokens, i) => total + (fields['mission'+i].checked ? tokens : 0), 0);
    set('dailyMission',status('所选任务合计　Pass token × '+fmt(missionCount)));
    const guildFields = formValues(['guildTarget','guildProgress','contribution']);
    if (guildFields) {
      const data = guildRewards({target:guildFields.guildTarget,progress:guildFields.guildProgress,contribution:guildFields.contribution});
      const lastGoal = data.goals.filter(row => row.achieved).at(-1);
      const current = data.eligible && lastGoal ? lastGoal.rewards : {};
      const goalName = lastGoal ? '（' + lastGoal.percent + '%）' : '';
      set('guild', table(['节点','所需公会贡献','奖励'],data.goals.map(row=>[fmt(row.percent) + '%',fmt(row.required),rewardText(row.rewards)])) +
        rewardComparison('当前节点奖励' + goalName, current, '累计应得奖励', data.totals,
          data.eligible ? '公会尚未达到首个奖励节点。' : '个人贡献达到 4 后可获得已达成的节点奖励。'));
    } else set('guild',note('请输入有效的公会总目标、进度与个人贡献。'));
    const inventory = formValues(['miniTokens','unclaimedPacks']);
    set('settlement',inventory ? status(coinText(settlement({miniTokens:inventory.miniTokens,packs:inventory.unclaimedPacks}))) :
      note('请输入未领取道具的非负整数数量。'));
  }
  function renderCollection() {
    const chapters = Array.from({length:6},(_,i)=>i+1).filter(i=>fields['album'+i].checked);
    for (const item of fields.currentChapter.options) {
      item.disabled = item.value !== '' && !chapters.includes(Number(item.value));
    }
    if (!chapters.includes(Number(fields.currentChapter.value))) {
      fields.currentChapter.value = chapters.length === 1 ? String(chapters[0]) : '';
    }
    fields.currentChapter.disabled = !chapters.length;
    fields.lastChapter.closest('label').hidden = chapters.length !== 6;
    if (chapters.length !== 6) fields.lastChapter.value = '';
    const currentChapter = n('currentChapter');
    const lastChapter = n('lastChapter');
    const rank = n('rank');
    const openedPacks = n('openedPacks');
    const rlv = context.rlv();
    const data = calculateCollection({rlv,chapters,currentChapter,lastChapter,rank,openedPacks:openedPacks ?? 0});
    for (const album of data.albums) {
      const caption = results.albumChoices.querySelector('[data-album="' + album.chapter + '"]');
      caption.textContent = album.count + ' 枚徽章 · ' + coinText(album.coin);
    }
    const albumName = currentChapter ? '（第 ' + currentChapter + ' 册）' : '';
    set('collectionTotal',status('已完成 ' + chapters.length + ' / 6 册') +
      rewardComparison('本次完成奖励' + albumName, currentChapter ? data.currentRewards : null, '已完成册累计奖励',
        data.chapterRewards, '勾选已集齐的收集册后可查看奖励。'));
    let allClearHint = '六册集齐时发放';
    if (data.allClear) {
      allClearHint = lastChapter ? '已计入累计，并归入第 ' + lastChapter + ' 册的本次完成奖励'
        : '已计入累计。请选择实际最后完成的收集册，以核对当次追加奖励';
    }
    set('allClear',note('ALL CLEAR 追加奖励　' + rewardText(data.allClearRewards) + '（' + allClearHint + '）'));
    if (openedPacks === null) set('ranking',note('请输入有效的已开启材料包数量。'));
    else if (!data.rankEligible) set('ranking',status('还需开启 ' + (3-openedPacks) + ' 个材料包才能进入排行榜。'));
    else if (rank === null) set('ranking',note('已达到排行榜开启门槛。输入结算名次查看对应奖励。'));
    else set('ranking',rewardList(data.rankingRewards,'该名次没有配置奖励。'));
    const price = n('shopPrice');
    const given = price === null ? null : shopPacks({price,kind:fields.shopKind.value});
    if (price === null) set('shop',note('输入商品价格后查看赠送数量。'));
    else if (fields.shopKind.value === 'upgrade' && price >= 499.99) {
      set('shop',note('该档数量待确认。Upgrade 的 $399.99 明细为 45 包，与“$199.99 以上每增加 $100 加 5 包”不一致，表中未列出 $499.99 及更高档的数量。'));
    } else set('shop',given === null ? note('该价格没有对应的赠送档位。') : status('普通材料包 × ' + fmt(given)));
    const wild = formValues(['wildTier','wildPurchases','missingCards']);
    const offers = wild ? wildOffers({rlvm:wild.wildTier,purchases:wild.wildPurchases,missingCards:wild.missingCards}) : [];
    set('wild',offers.length ? table(['选项','价格（美元）','奖励'],offers.map((offer,i)=>[i+1,offer.price,coinText(offer.coin)+'、Wild 材料包 × '+fmt(offer.wild)]))
      : note(wild ? '购买次数已超出表内的价格档位。' : '请输入有效的购买次数和缺少徽章数。'));
    const dailyPacks = n('dailyPacks');
    if (dailyPacks !== null) {
      const spin = collectionSpin({rlv,dailyPacks});
      set('collectionSpin',status('下一个材料包需要 ' + fmt(spin.requiredSpins) + ' 次达标 Spin。') +
        note('达标 bet 为 bet list[' + spin.betIndex + '] 与 max bet 的较小值。bet list 从 0 开始编号。'));
    } else set('collectionSpin',note('请输入有效的当日材料包数量。'));
    const dropFields = formValues(['nodes','dropAc']);
    if (dropFields) {
      const drop = dropBlast({nodes:dropFields.nodes,ac:dropFields.dropAc});
      const nodeName = dropFields.nodes ? '（第 ' + dropFields.nodes + ' 个）' : '';
      const totals = dropFields.nodes ? { 'Pass token': drop.passTokens, 材料包: drop.packs } : {};
      set('drop',rewardComparison('当前节点奖励' + nodeName, drop.currentRewards, '本轮累计奖励', totals, '本轮尚未完成奖励节点。'));
    } else set('drop',note('请输入 0–8 个已完成节点和有效的 AC。'));
    const stock = n('duplicates');
    set('duplicateShop',stock === null ? note('请输入有效的重复材料数量。') :
      table(['可兑换道具','所需材料','当前材料'],duplicateShop.map(row=>[row.name,row.cost,stock>=row.cost?'可兑换':'还差 '+fmt(row.cost-stock)])));
  }
  function refresh() {
    renderPass();
    renderCollection();
  }
  function update(event) {
    const field = event.target;
    if (!field.matches('[data-name]')) return;
    if (field.checked && /^album[1-6]$/.test(field.dataset.name)) {
      fields.currentChapter.value = field.dataset.name.slice(5);
      fields.lastChapter.value = fields.currentChapter.value;
    }
    if (field === fields.passTier || field === fields.wildTier) {
      fields.passTier.value = field.value;
      fields.wildTier.value = field.value;
      refresh();
    } else if (pass.contains(field)) renderPass();
    else renderCollection();
    try {
      const state = Object.fromEntries(Object.entries(fields).map(([name,field])=>[name,field.type === 'checkbox' ? field.checked : field.value]));
      localStorage.setItem(STORAGE,JSON.stringify(state));
    } catch {}
  }
  for (const area of [pass,collection]) area.addEventListener('input', update);
  refresh();
  return refresh;
}
