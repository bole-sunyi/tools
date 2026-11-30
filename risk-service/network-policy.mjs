import {networkInterfaces} from 'node:os';
import {privateIPv4} from '../risk-alert/network.mjs';
export const PORT = 18787;
export function lanAddresses(interfaces = networkInterfaces()) {
  return [...new Set(Object.entries(interfaces).sort(([a], [b]) => Number(!/^en/.test(a)) - Number(!/^en/.test(b))).flatMap(([, values]) => values.filter(x => !x.internal && (x.family === 'IPv4' || x.family === 4) && privateIPv4(x.address)).map(x => x.address)))];
}
export function networkPolicy(addresses = lanAddresses()) {
  const hosts = new Set(['127.0.0.1', 'localhost', ...addresses].map(host => `${host}:${PORT}`));
  const origins = new Set(['https://bole-sunyi.github.io', ...[...hosts].map(host => 'http://' + host)]);
  return {hosts, origins, lanUrls: addresses.map(host => `http://${host}:${PORT}/app/`)};
}
export function privatePeer(address) {
  const ip = String(address || '').replace(/^::ffff:/, '');
  return ip === '127.0.0.1' || ip === '::1' || privateIPv4(ip);
}
