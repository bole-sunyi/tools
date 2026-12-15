// A current-stage or single-node view can continue from a recorded balance
// earlier on the same route. A position on another route cannot set its balance.
const nodeOrder = new Intl.Collator('en', {numeric: true});

export function projectBalances(visibleNodes, routeNodes, records, opening) {
  const visibleIds = new Set(visibleNodes.map(node => node.id));
  const byNode = new Map();
  for (const record of records) {
    if (!byNode.has(record.nodeId)) byNode.set(record.nodeId, []);
    byNode.get(record.nodeId).push(record);
  }

  let path = visibleNodes;
  let hasRecords = false;
  if (routeNodes.some(node => byNode.has(node.id)) && visibleNodes.length) {
    // Visit side nodes at their junction, before moving on to the next main node.
    const ordered = [...routeNodes].sort((a,b) => a.stage - b.stage || nodeOrder.compare(a.id,b.id));
    const last = ordered.findLastIndex(node => visibleIds.has(node.id));
    const prefix = ordered.slice(0, last + 1);
    hasRecords = prefix.some(node => byNode.has(node.id));
    if (hasRecords) path = prefix;
  }

  const lines = [];
  let balance = null;
  let carryFrom = null;
  let purchased = 0n;
  for (const node of path) {
    const visible = visibleIds.has(node.id);
    if (visible && !lines.length && balance === null && opening !== null) balance = BigInt(opening);
    const entries = byNode.get(node.id) ?? [];
    for (const entry of entries) {
      if (entry.before !== null) {
        balance = BigInt(entry.before);
        if (!visible && !lines.length) carryFrom = node.id;
      }
      if (balance !== null) balance += BigInt(entry.tokens);
      if (visible) purchased += BigInt(entry.tokens);
    }
    if (balance !== null) balance -= BigInt(node.tokens);
    if (visible) lines.push({node, entries, balance});
  }
  return {lines, end:lines.length ? balance : opening, carryFrom, purchased, hasRecords};
}
