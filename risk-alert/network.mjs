export function privateIPv4(value) {
  const parts = String(value).split('.');
  if (parts.length !== 4 || parts.some(p => !/^\d{1,3}$/.test(p) || +p > 255)) return false;
  const [a, b] = parts.map(Number);
  return a === 10 || a === 192 && b === 168 || a === 172 && b >= 16 && b <= 31;
}

export function readerOrigin(current) {
  try {
    const url = new URL(current);
    const host = url.hostname;
    if (['http:', 'https:'].includes(url.protocol) && url.port === '18787' && (url.pathname === '/app' || url.pathname.startsWith('/app/')) && (host === 'localhost' || host === '127.0.0.1' || privateIPv4(host))) return url.origin;
  } catch {}
  return 'http://127.0.0.1:18787';
}
