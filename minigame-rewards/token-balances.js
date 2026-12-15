// A current-stage or single-node view can continue from a recorded balance
// earlier on the same route. A position on another route cannot set its balance.
export function projectBalances(visibleNodes, routeNodes, records, opening) {
  const visibleIds = new Set(visibleNodes.map(node => node.id));
  const byNode = new Map();
  for (const record of records) {
    if (!byNode.has(record.nodeId)) byNode.set(record.nodeId, []);
    byNode.get(record.nodeId).push(record);
  }

  const lines = [];
  let balance = null;
  let carryFrom = null;
  let purchased = 0n;
  for (const node of routeNodes) {
    if (lines.length === visibleNodes.length) break;
    const visible = visibleIds.has(node.id);
    if (visible && !lines.length && balance === null && opening !== null) balance = BigInt(opening);
    const entries = byNode.get(node.id) ?? [];
    for (const entry of entries) {
      if (entry.before !== null) {
        balance = BigInt(entry.before);
        if (!visible && !lines.length) carryFrom = node;
      }
      if (balance !== null) balance += BigInt(entry.tokens);
      if (visible) purchased += BigInt(entry.tokens);
    }
    if (balance !== null) balance -= BigInt(node.tokens);
    if (visible) lines.push({node, entries, balance});
  }
  return {lines, end:lines.length ? balance : opening, carryFrom, purchased};
}
