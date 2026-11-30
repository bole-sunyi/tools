import {readerOrigin} from './network.mjs?v=4';
export const LOCAL_READER = readerOrigin(typeof location === 'undefined' ? '' : location.href);
async function read(path, timeout, headers = {}) {
  let response;
  try { response = await fetch(LOCAL_READER + path, {method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'error', headers, signal: AbortSignal.timeout(timeout)}); }
  catch { throw Error('未连接到读取服务，请确认共享电脑已启动服务并连接同一网络。'); }
  const value = await response.json();
  if (!response.ok) throw Error(value.error || '本机读取失败，请检查服务窗口。');
  return value;
}
export async function localHealth() {
  const value = await read('/health', 4000);
  if (value.service !== 'local-risk-reader' || value.version !== 1) throw Error('本机读取端口被其他程序占用。');
  return value;
}
export async function readLocalLibrary(force = false) { return read('/library' + (force ? '?refresh=1' : ''), 180000, {'X-Risk-Reader': '1'}); }
