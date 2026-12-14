// Pass 实验组配置。每行依次为等级、本级点数、免费、Pass 1、Pass 2。
// 分档数量数组依次为超 R、RLVM 0、1、2、3。单个数值代表各档一致。
const passConfig = [
  [1, 5, {"金币": [4, 3, 2, 1, 0.5]}, {"金币": [7, 5, 3, 2, 2], "epic bag": [3, 2, 1, 1, 1], "第二货币": [200, 150, 100, 75, 75], "中层钥匙": 1}, {"金币": [15, 10, 8, 6, 5], "wild bag puzzle": [40, 30, 20, 20, 20], "第二货币": [300, 250, 150, 100, 100], "外层钥匙": 1}],
  [2, 5, {}, {"common bag": [15, 10, 10, 5, 5]}, {"common bag": [30, 20, 20, 10, 10]}],
  [3, 10, {"rare bag": [7, 5, 3, 2, 1]}, {"rare bag": [10, 7, 5, 3, 2]}, {"rare bag": [15, 10, 8, 6, 5]}],
  [4, 5, {}, {"rare depot": [10, 7, 5, 3, 2]}, {"rare depot": [15, 10, 8, 6, 5]}],
  [5, 10, {"第二货币": [150, 100, 75, 50, 50]}, {"第二货币": [200, 150, 100, 75, 75]}, {"第二货币": [300, 250, 150, 100, 100]}],
  [6, 5, {}, {"lounge points": 500}, {"lounge points": 1000}],
  [7, 15, {"random pack": [4, 3, 2, 1, 1]}, {"random pack": [7, 5, 3, 2, 2]}, {"random pack": [10, 7, 5, 3, 3]}],
  [8, 10, {}, {"rare depot": [10, 7, 5, 3, 2]}, {"rare depot": [15, 10, 8, 6, 5]}],
  [9, 10, {}, {"第二货币": [150, 100, 75, 50, 50]}, {"第二货币": [200, 150, 100, 75, 75]}],
  [10, 25, {"epic bag": [3, 2, 1, 1, 1]}, {"epic bag": [4, 3, 2, 2, 2]}, {"epic bag": [5, 4, 3, 3, 3]}],
  [11, 15, {}, {"rare depot": [5, 4, 3, 2, 2]}, {"rare depot": [7, 5, 4, 3, 3]}],
  [12, 30, {"金币": [2, 1.5, 1, 0.5, 0.5]}, {"金币": [4, 2.5, 1.5, 1, 1]}, {"金币": [5, 3.5, 2.5, 1.5, 1.5]}],
  [13, 15, {}, {"random pack 5张": [4, 3, 2, 1, 1]}, {"frenzy pack 1 star": 1}],
  [14, 30, {"材料包": 2}, {"材料包": 2}, {"材料包": 2}],
  [15, 20, {}, {"frenzy pack 1 star": 1}, {"frenzy pack 2 star": 1}],
  [16, 40, {"第二货币": [150, 100, 75, 50, 50]}, {"第二货币": [200, 150, 100, 75, 75]}, {"第二货币": [300, 250, 150, 100, 100]}],
  [17, 20, {}, {"金币": [4, 2.5, 1.5, 1, 1]}, {"金币": [5, 3.5, 2.5, 1.5, 1.5]}],
  [18, 40, {"deluxe bag": [3, 2, 1, 1, 1]}, {"deluxe bag": [4, 3, 2, 2, 2]}, {"deluxe bag": [5, 4, 3, 3, 3]}],
  [19, 20, {}, {"soc 普通版": 1}, {"pachinko普通版": 1}],
  [20, 40, {"epic bag": [3, 2, 1, 1, 1]}, {"epic bag": [4, 3, 2, 2, 2]}, {"epic bag": [5, 4, 3, 3, 3]}],
  [21, 20, {}, {"random pack 5张": [4, 3, 2, 1, 1]}, {"frenzy pack 1 star": 1}],
  [22, 30, {"金币": [2, 1.5, 1, 0.5, 0.5]}, {"金币": [4, 3, 2, 1, 1]}, {"金币": [7, 5, 3, 2, 2]}],
  [23, 50, {"rare depot": [10, 7, 5, 3, 2]}, {"epic depot": [3, 2, 1, 1, 1]}, {"epic depot": [4, 3, 2, 2, 2]}],
  [24, 30, {}, {"frenzy pack 1 star": 1}, {"frenzy pack 2 star": 1}],
  [25, 50, {"deluxe bag": [3, 2, 1, 1, 1]}, {"epic bag": [3, 2, 1, 1, 1]}, {"epic bag": [4, 3, 2, 2, 2]}],
  [26, 30, {}, {"金币": [4, 2.5, 1.5, 1, 1]}, {"金币": [5, 3.5, 2.5, 1.5, 1.5]}],
  [27, 50, {"第二货币": [150, 100, 75, 50, 50]}, {"第二货币": [200, 150, 100, 75, 75]}, {"第二货币": [300, 250, 150, 100, 100]}],
  [28, 70, {"材料包": 2}, {"材料包": 2}, {"材料包": 2}],
  [29, 50, {}, {"epic bag": [4, 3, 2, 1, 1]}, {"epic bag": [5, 4, 3, 2, 2]}],
  [30, 80, {"premium bag": 1}, {"legendery depot0": 1}, {"wild bag": 1}],
  [31, 75, {}, {"金币": [1, 1, 0.75, 0.5, 0.5]}, {"材料包": 1}],
  [32, 75, {}, {}, {"材料包": 1}],
  [33, 75, {}, {"小游戏token": 10}, {"材料包": 1}],
  [34, 75, {}, {}, {"材料包": 1}],
  [35, 75, {}, {"金币": [1, 1, 0.75, 0.5, 0.5]}, {"材料包": 1}],
  [36, 75, {}, {}, {"材料包": 1}],
  [37, 75, {}, {"小游戏token": 10}, {"材料包": 1}],
  [38, 75, {}, {}, {"材料包": 1}],
  [39, 75, {}, {"金币": [1, 1, 0.75, 0.5, 0.5]}, {"材料包": 1}],
  [40, 75, {}, {}, {"材料包": 1}],
  [41, 75, {}, {"小游戏token": 15}, {"材料包": 1}],
  [42, 75, {}, {}, {"材料包": 1}],
  [43, 75, {}, {"金币": [1, 1, 0.75, 0.5, 0.5]}, {"材料包": 1}],
  [44, 75, {}, {}, {"材料包": 1}],
  [45, 75, {}, {"小游戏token": 15}, {"材料包": 1}],
  [46, 75, {}, {}, {"材料包": 1}],
  [47, 75, {}, {"金币": [1, 1, 0.75, 0.5, 0.5]}, {"材料包": 1}],
  [48, 75, {}, {}, {"材料包": 1}],
  [49, 75, {}, {"小游戏token": 20}, {"材料包": 1}],
  [50, 75, {}, {}, {"材料包": 1}],
];

const passPrices = [
  [14.99, 29.99, 19.99, 34.99],
  [9.99, 19.99, 14.99, 24.99],
  [7.99, 14.99, 9.99, 17.99],
  [4.99, 9.99, 7.99, 12.99],
  [2.99, 4.99, 3.99, 6.99],
];

function check(value, name, { max = Infinity, integer = false, min = 0 } = {}) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new RangeError(name + ' 超出范围');
  }
  return value;
}

function tier(value, name) {
  return check(value, name, { integer: true, max: 3 });
}

function addRewards(target, entries) {
  for (const [name, quantity] of Object.entries(entries)) {
    target[name] = Math.round(((target[name] ?? 0) + quantity) * 1e6) / 1e6;
  }
  return target;
}

function forTier(entries, index) {
  return Object.fromEntries(Object.entries(entries).map(([name, qty]) =>
    [name, Array.isArray(qty) ? qty[index] : qty]
  ));
}

export function calculatePass({ rlvm, superR = false, points = 0, paidTracks = 0 }) {
  tier(rlvm, 'RLVM');
  check(points, '累计 Pass 点数', { integer: true });
  check(paidTracks, '付费轨道', { integer: true, max: 2 });
  const index = superR ? 0 : rlvm + 1;
  const [pass1, both, upgrade, list] = passPrices[index];
  const totals = {};
  let level = 0;
  let currentRewards = {};
  let threshold = 0;
  const levels = passConfig.map(([number, cost, freeItems, pass1Items, pass2Items]) => {
    threshold += cost;
    const [free, track1, track2] = [freeItems, pass1Items, pass2Items].map(items => forTier(items, index));
    if (threshold <= points) {
      level = number;
      currentRewards = [free, track1, track2].slice(0, paidTracks + 1).reduce(addRewards, {});
      addRewards(totals, currentRewards);
    }
    return { level: number, cost, points: threshold, free, pass1: track1, pass2: track2 };
  });
  return { level, nextPoints: levels[level]?.points ?? null, prices: { pass1, both, upgrade, list }, currentRewards, totals, levels };
}

const chapterCounts = [7, 7, 8, 8, 9, 9];
const chapterCoins = [
  [2, 2, 3, 3, 4, 5, 80],
  [1.6, 1.6, 2.4, 2.4, 3.2, 4, 64],
  [1.2, 1.2, 1.8, 1.8, 2.4, 3, 48],
  [1.2, 1.2, 1.8, 1.8, 2.4, 3, 48],
];
const leaderboard = [
  [1, { 'bonus stamp': 1, 'wild bag': 1, 金币: 300 }],
  [2, { 'bonus stamp': 1, 'wild bag': 1, 金币: 200 }],
  [3, { 'bonus stamp': 1, 'wild bag': 1, 金币: 100 }],
  [10, { 'ordinary bonus stamp': 1, 'premium bag': 1, 金币: 50 }],
  [30, { 'premium bag': 1, 金币: 30 }],
  [60, { 第二货币: 1000, 金币: 20 }],
  [100, { 第二货币: 500, 金币: 10 }],
];

export function calculateCollection({ rlv, chapters = [], currentChapter = null, lastChapter = null, rank = null, openedPacks = 0 }) {
  tier(rlv, 'RLV');
  check(openedPacks, '已开材料包', { integer: true });
  if (rank !== null && rank !== undefined && rank !== '') check(rank, '排行榜名次', { integer: true, min: 1 });
  const completed = new Set(chapters);
  for (const chapter of completed) check(chapter, '收集册编号', { integer: true, min: 1, max: 6 });
  const coins = chapterCoins[rlv];
  const chapterRewards = {};
  const albums = chapterCounts.map((count, index) => {
    const chapter = index + 1;
    if (completed.has(chapter)) addRewards(chapterRewards, { 金币: coins[index] });
    return { chapter, count, coin: coins[index], completed: completed.has(chapter) };
  });
  const allClear = completed.size === 6;
  const allClearRewards = { 金币: coins[6], 'wild bag': 1 };
  if (allClear) addRewards(chapterRewards, allClearRewards);
  // Chapters can finish in any order. Only an explicitly identified last completion
  // can be credited with the all-clear reward in the single-completion column.
  const currentRewards = completed.has(currentChapter) ? { 金币: coins[currentChapter - 1] } : {};
  if (allClear && completed.has(currentChapter) && currentChapter === lastChapter) addRewards(currentRewards, allClearRewards);
  const rankEligible = openedPacks >= 3;
  const rankingRewards = (rankEligible && rank && leaderboard.find(([max]) => rank <= max)?.[1]) || {};
  return { albums, allClear, currentRewards, chapterRewards, allClearRewards, rankEligible, rankingRewards: { ...rankingRewards } };
}

// 三层同一 index。轮盘层数与已解锁轨道对应，单次抽中结果和权重分开展示。
const wheelConfig = [
  [1, 1, 0, { 'deluxe bag': 2 }, { 'premium bag': 1 }, { 'ordinary bonus stamp': 1 }],
  [1, 0, 10, { 'random pack 5张': 1 }, { 'rare bag': 3 }, { 'deluxe bag': 2 }],
  [8, 0, 1, { 'rare depot': 2 }, { 'epic depot': 1 }, { 金币: 5 }],
  [5, 0, 8, { 'common bag': 2 }, { 'rare depot': 5 }, { 'epic depot': 1 }],
  [8, 0, 0, { 'deluxe bag': 1 }, { 'epic bag': 1 }, { 'epic bag': 2 }],
  [1, 0, 10, { 'frenzy pack 1 star': 1 }, { 金币: 1 }, { 'rare bag': 5 }],
  [8, 0, 2, { 'rare bag': 2 }, { 'deluxe bag': 2 }, { 'epic bag': 1 }],
  [6, 0, 2, { 金币: 0.5 }, { 'lounge points': 1000 }, { '公会卡包': 1 }],
];

export function wheelOutcomes({ rlv, previousPass = false, firstDay = true, grandWon = false, paidTracks = 0 }) {
  tier(rlv, 'RLV');
  check(paidTracks, '付费轨道', { integer: true, max: 2 });
  const weightColumn = !previousPass && rlv !== 0 ? (firstDay ? 1 : 2) : 0;
  const weights = wheelConfig.map((row, i) => i === 0 && grandWon ? 0 : row[weightColumn]);
  const total = weights.reduce((a, b) => a + b, 0);
  return wheelConfig.map((row, i) => {
    const rewards = {};
    for (const layer of row.slice(3, 4 + paidTracks)) addRewards(rewards, layer);
    return { index: i + 1, probability: total > 0 ? weights[i] / total : null, rewards };
  });
}

export function settlement({ miniTokens = 0, packs = 0 }) {
  check(miniTokens, '未领取小游戏 token', { integer: true });
  check(packs, '未领取材料包', { integer: true });
  return (miniTokens * 20 + packs * 8) / 1000;
}

export function dropBlast({ nodes = 0, ac = 1 }) {
  check(nodes, 'Drop Blast 节点数', { integer: true, max: 8 });
  check(ac, '材料包 AC 系数');
  const points = [12, 20, 30, 40, 60, 60, 60, 80];
  const passTokens = points.slice(0, nodes).reduce((sum, value) => sum + value, 0);
  const packsPerNode = Math.ceil(4 * ac);
  const currentRewards = nodes ? { 'Pass token': points[nodes-1], 材料包: packsPerNode } : {};
  return { passTokens, packs: nodes * packsPerNode, currentRewards };
}

export function guildRewards({ target, progress, contribution }) {
  check(target, '公会总目标', { integer: true, min: 20 });
  check(progress, '公会进度', { integer: true });
  check(contribution, '个人贡献', { integer: true, max: 250 });
  const eligible = contribution >= 4;
  const totals = {};
  const goals = [
    [20, { 金币: 0.5, 'rare bag': 1 }],
    [50, { 金币: 1, 'epic bag': 1 }],
    [100, { 金币: 1.5, 材料包: 1 }],
  ].map(([percent, rewards]) => {
    const required = Math.ceil(target * percent / 100);
    const achieved = progress >= required;
    if (eligible && achieved) addRewards(totals, rewards);
    return { percent, required, rewards, achieved };
  });
  return { eligible, goals, totals };
}

export const dailyMissionTokens = { dm1: 5, dm2: 7, dm3: 10, dm4: 10, dm5: 10, 'honor mission': 10, BC: 5 };

export function passSpin({ rlv, betUsd, dailyTokens, ac = 1 }) {
  tier(rlv, 'RLV');
  check(betUsd, 'Bet 美元数');
  if (betUsd <= 0) throw new RangeError('Bet 必须大于零');
  check(dailyTokens, '当天 spin 已获 Pass token', { integer: true });
  check(ac, 'Pass AC 系数');
  const tokenRanges = [
    [120, [0.1, 0.15, 0.25, 0.3]],
    [180, [0.05, 0.05, 0.075, 0.1]],
    [240, [0.025, 0.025, 0.0375, 0.05]],
    [300, [0.015, 0.015, 0.0225, 0.03]],
    [Infinity, [0.01, 0.01, 0.01, 0.01]],
  ];
  const base = betUsd < 0.2 ? 0.01 : tokenRanges.find(([upper]) => dailyTokens < upper)[1][rlv];
  const betLevels = [[0.2,5],[1,10],[2,15],[3,20],[5,25],[7,30],[10,35],[15,40],[Infinity,50]];
  const progressPercent = betLevels.find(([upper]) => betUsd < upper)[1];
  const probability = base * ac;
  if (probability > 1) throw new RangeError('获得进度概率超过 100%，请核对 AC 系数');
  return { probability, progressPercent, tokensPerBar: 5 };
}

export function collectionSpin({ rlv, dailyPacks }) {
  tier(rlv, 'RLV');
  check(dailyPacks, '当天已获卡包', { integer: true });
  const rules = [
    [3, 50], [6, rlv === 0 ? 75 : 50], [9, 100], [12, 200],
    [15, 300], [21, rlv === 3 ? 1000 : 500], [26, 2000], [Infinity, 4000],
  ];
  return { betIndex: [12, 11, 10, 10][rlv], requiredSpins: rules.find(([upper]) => dailyPacks < upper)[1] };
}

export const duplicateShop = [
  { name: '材料包', cost: 50 },
  { name: 'ordinary stamp pack 2 star', cost: 100 },
  { name: 'epic bag', cost: 150 },
  { name: 'wild材料包', cost: 300 },
];

export function shopPacks({ price, kind }) {
  check(price, '商店价格');
  if (kind !== 'daily' && kind !== 'upgrade') throw new RangeError('未知商店类型');
  const tiers = [
    [999,2,3], [1999,3,4], [2999,5,6], [4999,8,12], [6999,10,15],
    [9999,15,25], [19999,20,30], [29999,25,35], [39999,30,45],
  ];
  const cents = Math.round(price * 100);
  if (cents < tiers[0][0]) return null;
  const selected = tiers.filter(([minimum]) => minimum <= cents).at(-1);
  const column = kind === 'daily' ? 1 : 2;
  // 高档明细优先于文字增量。Upgrade 的 399.99 明细与“每100刀多5个”冲突，
  // 更高的未列整档不推断；daily 两项配置相符，可继续按增量计算。
  const extra = Math.floor((cents - selected[0]) / 10000);
  if (cents >= 49999 && kind === 'upgrade') return null;
  return selected[column] + 5 * extra;
}

export function wildOffers({ rlvm, purchases = 0, missingCards = 48 }) {
  tier(rlvm, 'RLVM');
  check(purchases, '已购次数', { integer: true });
  check(missingCards, '缺少徽章数', { integer: true, max: 48 });
  const prices = [2.99,4.99,7.99,9.99,14.99,19.99,24.99,29.99,39.99,49.99,59.99];
  const coins = [3,5,8,12,15,22,30,35,45,60,75];
  const single = [3, 2, 1, 0][rlvm] + purchases;
  if (single >= 10) return [];
  const minDouble = missingCards <= 3 ? [5, 4, 3, 3][rlvm] : 0;
  const double = Math.max(single + 1, minDouble);
  return [
    { price: prices[single], coin: coins[single], wild: 1 },
    { price: prices[double], coin: coins[double], wild: 2 },
  ];
}
