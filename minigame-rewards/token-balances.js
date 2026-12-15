// Record each purchase at the instant it lands, before the node charges its cost.
function applyRecords(entries, balance, receipts) {
  for (const entry of entries) {
    if (entry.before !== null) balance = BigInt(entry.before);
    if (balance !== null) balance += BigInt(entry.tokens);
    if (entry.price !== null) receipts.set(entry.id, balance);
  }
  return balance;
}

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
  const receipts = new Map();
  let balance = null;
  let carryFrom = null;
  let purchased = 0n;
  for (const node of routeNodes) {
    if (lines.length === visibleNodes.length) break;
    const visible = visibleIds.has(node.id);
    if (visible && !lines.length && balance === null && opening !== null) balance = BigInt(opening);
    const entries = byNode.get(node.id) ?? [];
    if (entries.length) {
      balance = applyRecords(entries, balance, receipts);
      if (!visible && !lines.length && entries.some(entry => entry.before !== null)) carryFrom = node;
      if (visible) {
        for (const entry of entries) purchased += BigInt(entry.tokens);
      }
      byNode.delete(node.id);
    }
    if (balance !== null) balance -= BigInt(node.tokens);
    if (visible) lines.push({node, entries, balance});
  }
  // History also shows purchases outside this view. Only their own checkpoints
  // and preceding purchases at the same node can establish a receipt balance.
  for (const entries of byNode.values()) applyRecords(entries, null, receipts);
  return {lines, end:lines.length ? balance : opening, carryFrom, purchased, receipts};
}
