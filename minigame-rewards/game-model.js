// 2026 圣诞节 · 小游戏，主线 B22:G97，支线 J22:Q77。
// Node tuples hold [id, token cost, rewards] and the side-route column J marker.
const mainPath = [
  ["1",3,{}],
  ["2",0,{"金币":0.5}],
  ["3",5,{}],
  ["4",0,{"火把":1}],
  ["5",0,{"deluxe bag":1}],
  ["6",8,{}],
  ["7",0,{"气球":1}],
  ["8",8,{}],
  ["9",0,{"金币":1}],
  ["10",12,{}],
  ["11",12,{}],
  ["12",0,{"frenzy pack 1星":1}],
  ["13",12,{}],
  ["14",0,{"火把":1}],
  ["15",0,{"金币":2,"deluxe bag":2}],
  ["16",15,{}],
  ["17",15,{}],
  ["18",0,{"气球":1}],
  ["19",15,{}],
  ["20",0,{"金币":2}],
  ["21",15,{}],
  ["22",0,{"random pack 5张":1}],
  ["23",0,{"火把":1}],
  ["24",15,{}],
  ["25",0,{"金币":2}],
  ["26",20,{}],
  ["27",20,{}],
  ["28",0,{"rare bag":5}],
  ["29",0,{"火把":1}],
  ["30",0,{"金币":3,"epic bag":1}],
  ["31",10,{}],
  ["32",0,{"new卡":1}],
  ["33",15,{}],
  ["34",15,{}],
  ["35",0,{"气球":1}],
  ["36",20,{}],
  ["37",20,{}],
  ["38",0,{"气球":1}],
  ["39",0,{"火把":1}],
  ["40",20,{}],
  ["41",0,{"epic bag":1}],
  ["42",20,{}],
  ["43",25,{}],
  ["44",25,{}],
  ["45",0,{"epic depot":1}],
  ["46",0,{"lounge point":1000}],
  ["47",25,{}],
  ["48",0,{"火把":1}],
  ["49",0,{"金币":5,"wild bag puzzle":20}],
  ["50",10,{}],
  ["51",0,{"气球":1}],
  ["52",15,{}],
  ["53",15,{}],
  ["54",15,{}],
  ["55",0,{"金币":3}],
  ["56",15,{}],
  ["57",0,{"deluxe bag":2}],
  ["58",20,{}],
  ["59",0,{"火把":1}],
  ["60",20,{}],
  ["61",0,{"气球":1}],
  ["62",20,{}],
  ["63",20,{}],
  ["64",25,{}],
  ["65",0,{"金币":5}],
  ["66",25,{}],
  ["67",0,{"epic bag":1}],
  ["68",25,{}],
  ["69",30,{}],
  ["70",0,{"epic depot":1}],
  ["71",30,{}],
  ["72",30,{}],
  ["73",0,{"lounge point":1500}],
  ["74",0,{"气球":1}],
  ["75",0,{"火把":1}],
  ["76",0,{"金币":10,"第二货币":300,"premium bag":1}]
];

const sidePath = [
  ["2_1_1",3,{},0],
  ["2_1_2",0,{"rare bag":2},0],
  ["2_2_1",3,{},0],
  ["2_2_2",0,{"new卡":1},0],
  ["5_1_1",5,{},0],
  ["5_1_2",0,{"rare depot":1},0],
  ["5_2_1",5,{},0],
  ["5_2_2",5,{},0],
  ["5_2_3",0,{"random pack 5张":1},0],
  ["5_2_4",0,{"new卡":1},0],
  ["9_1_1",20,{"金币":1,"rare bag":2,"lounge point":500,"rare depot":2,"第二货币":50},0],
  ["12_1_1",8,{},1],
  ["12_1_2",0,{"火把":1},0],
  ["17_1_1",10,{},0],
  ["17_1_2",0,{"token":20},0],
  ["19_1_1",10,{},0],
  ["19_1_2",0,{"金币":2},0],
  ["20_1_1",10,{},0],
  ["20_1_2",30,{"金币":2,"rare bag":3,"rare depot":3,"random pack 5张":1,"第二货币":50},0],
  ["24_1_1",10,{},1],
  ["24_1_2",10,{},1],
  ["24_1_3",0,{"气球":1},0],
  ["24_1_4",15,{},1],
  ["24_1_5",0,{"火把":1},0],
  ["32_1_1",10,{},0],
  ["32_1_2",0,{"金币":2},0],
  ["32_2_1",10,{},0],
  ["32_2_2",10,{},0],
  ["32_2_3",0,{"第二货币":100},0],
  ["41_1_1",15,{},0],
  ["41_1_2",40,{"金币":3,"deluxe bag":1,"rare depot":4,"frenzy pack 2星":1,"第二货币":50},0],
  ["45_1_1",15,{},1],
  ["45_1_2",0,{"气球":1},0],
  ["45_1_3",0,{"火把":1},0],
  ["52_1_1",0,{"金币":2},0],
  ["52_1_2",10,{},0],
  ["52_1_3",0,{"token":20},0],
  ["55_1_1",10,{},0],
  ["55_1_2",10,{},0],
  ["55_1_3",0,{"第二货币":100},0],
  ["55_1_4",10,{},0],
  ["55_1_5",0,{"epic bag":1},0],
  ["61_1_1",15,{},0],
  ["61_1_2",80,{"金币":3,"epic depot":1,"epic bag":1,"frenzy pack 2星":1,"第二货币":50},0],
  ["67_1_1",20,{},1],
  ["67_1_1_1_1",20,{},0],
  ["67_1_1_1_2",0,{"frenzy pack 3星":1},0],
  ["67_1_2",20,{},1],
  ["67_1_3",20,{},1],
  ["67_1_4",20,{},0],
  ["67_1_5",0,{"火把":1},0],
  ["67_2_1",25,{},0],
  ["67_2_2",0,{"epic depot":1},0],
  ["74_1_1",25,{},0],
  ["74_1_2",25,{},0],
  ["74_1_3",0,{"epic bag":1},0]
];

const stageEnds = [5, 15, 30, 49, 76];

function asNode([id, tokens, rewards, marked], path) {
  const junction = Number(id.split('_')[0]);
  // The side roads at the exit of stage 1 belong to stage 2 (row 3 of the sheet).
  const position = path === 'side' && junction === 5 ? 6 : junction;
  return {
    id, stage: stageEnds.findIndex(end => position <= end) + 1, path,
    required: path === 'main' || marked === 1, tokens, rewards,
  };
}

// Both columns are in sheet order. Visit all rows of a junction (including
// nested branches) before advancing to the next main node.
const branchesByJunction = new Map();
for (const row of sidePath) {
  const junction = row[0].split('_')[0];
  if (!branchesByJunction.has(junction)) branchesByJunction.set(junction, []);
  branchesByJunction.get(junction).push(asNode(row, 'side'));
}
export const nodeData = mainPath.flatMap(row => [
  asNode(row, 'main'), ...(branchesByJunction.get(row[0]) ?? []),
]);

export function nodePosition(node) {
  return (node.path === 'main' ? '主线 ' : '支线 ') + node.id;
}

function addRewards(total, rewards) {
  for (const [name, quantity] of Object.entries(rewards)) {
    total[name] = (total[name] || 0) + quantity;
  }
  return total;
}

function summarize(nodes) {
  const rewards = {};
  let tokens = 0;
  for (const node of nodes) {
    tokens += node.tokens;
    addRewards(rewards, node.rewards);
  }
  return { tokens, rewards, nodes };
}

// Custom selection counts each selected node just once, without assuming a route.
export function summarizeNodes(ids) {
  const selected = new Set(Array.from(ids, String));
  return summarize(nodeData.filter(node => selected.has(node.id)));
}

// For a branch lookup, follow the main line to its junction and each branch
// segment up to its fork or destination. Sibling detours have no known history.
export function directRouteTo(id) {
  const parts = id.split('_');
  const junction = Number(parts[0]);
  const branches = new Map();
  for (let i = 2; i < parts.length; i += 2) {
    branches.set(parts.slice(0, i).join('_'), Number(parts[i]));
  }
  return summarize(nodeData.filter(node => {
    if (node.path === 'main') return Number(node.id) <= junction;
    const split = node.id.lastIndexOf('_');
    const end = branches.get(node.id.slice(0, split));
    return end !== undefined && Number(node.id.slice(split + 1)) <= end;
  }));
}

function checkInteger(value, min, max, name) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(name + ' out of range');
  }
}

export function stageRewards(stage, route = 'required', scope = 'cumulative') {
  checkInteger(stage, 1, 5, 'stage');
  if (!['required', 'all', 'main', 'side'].includes(route)) throw new RangeError('Unknown route');
  if (!['stage', 'cumulative'].includes(scope)) throw new RangeError('Unknown scope');
  const nodes = nodeData.filter(node => {
    const inStage = scope === 'stage' ? node.stage === stage : node.stage <= stage;
    const inRoute = route === 'all' || (route === 'required' ? node.required : node.path === route);
    return inStage && inRoute;
  });
  return summarize(nodes);
}

const treeMilestones = [
  [4, {'金币': 2}],
  [7, {'epic bag': 1}],
  [9, {'金币': 5, 'wild bag': 1}],
];

export function treeRewards(node, scope = 'cumulative') {
  checkInteger(node, 0, 9, 'tree node');
  if (!['node', 'cumulative'].includes(scope)) throw new RangeError('Unknown scope');
  const rewards = {};
  for (const [level, items] of treeMilestones) {
    if ((scope === 'node' && node === level) || (scope === 'cumulative' && node >= level)) {
      addRewards(rewards, items);
    }
  }
  return rewards;
}

const drawTable = [
  ['金币', 2, 10], ['deluxe bag', 1, 10], ['epic bag', 1, 3],
  ['epic depot', 1, 3], ['rare depot', 5, 10],
];
const totalWeight = drawTable.reduce((sum, row) => sum + row[2], 0);

export function lottery(balance, used = 0) {
  checkInteger(balance, 0, Number.MAX_SAFE_INTEGER, 'token balance');
  checkInteger(used, 0, 20, 'used draws');
  const draws = Math.min(Math.floor(balance / 50), 20 - used);
  const spent = draws * 50;
  const options = drawTable.map(([name, quantity, weight]) => {
    const probability = weight / totalWeight;
    return { name, quantity, weight, probability, expected: draws * probability * quantity };
  });
  return { draws, spent, remaining: balance - spent, options };
}

const taskConfig = [
  ['每日登录', '次', [1, 1, 1, 1]],
  ['赢取金币', '刀金币', [1000, 350, 64, 8]],
  ['消耗金币', '刀金币', [1200, 400, 80, 10]],
  ['完成 BC 任务', '个', [5, 3, 2, 2]],
  ['获得邮票包', '个', [10, 8, 5, 5]],
  ['获得 depot', '个', [20, 15, 10, 10]],
  ['获得 bag', '个', [15, 10, 6, 6]],
  ['获取 MP 点数', '点', [1500, 1000, 500, 200]],
  ['获得 lucky loot', '个', [200, 100, 40, 30]],
];
const dayTasks = [
  [1, 4, 6, 7, 8], [1, 2, 4, 6, 7], [1, 3, 4, 5, 6],
  [1, 2, 3, 6, 7], [1, 2, 3, 6, 9], [1, 3, 6, 8, 9], [1, 2, 3, 5, 6],
];

export function dailyTasks(rlv, day, firstShort = true) {
  checkInteger(rlv, 0, 3, 'RLV');
  checkInteger(day, 1, dayTasks.length, 'day');
  return dayTasks[day - 1].map(id => {
    const [label, unit, targets] = taskConfig[id - 1];
    const short = id === 1;
    return { id, type: short ? '短线' : '长线', label, target: targets[rlv], unit,
      tokens: short ? (firstShort ? 20 : 10) : 15 };
  });
}

export const offers = [
  [0.99, 30], [1.99, 45], [2.99, 60], [4.99, 75], [7.99, 120], [9.99, 150],
  [11.99, 180], [14.99, 225], [17.99, 270], [19.99, 300], [24.99, 375], [29.99, 450],
].map(([price, tokens]) => ({ price, tokens }));

export function initialOffer(rlv) {
  checkInteger(rlv, 0, 3, 'RLV');
  return offers[3 - rlv];
}
