// Keep Excel/JSON decoding off the UI thread, without a fixed file-size/time cap.
export function spreadsheetTask(file, task, progress = () => {}, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new DOMException('已取消读取', 'AbortError')); return; }
    let worker, settled = false;
    function finish(error, value) {
      if (settled) return; settled = true;
      signal?.removeEventListener('abort', abort);
      worker?.terminate();
      if (error) reject(error); else resolve(value);
    }
    function abort() { finish(new DOMException('已取消读取', 'AbortError')); }
    try {
      worker = new Worker(new URL('./spreadsheet-worker.js?v=6', import.meta.url));
      worker.onmessage = ({data}) => {
        if (data.type === 'progress') progress(data.message);
        else if (data.type === 'result') finish(null, data.value);
        else if (data.type === 'error') finish(Error(data.message));
      };
      worker.onerror = event => { event.preventDefault(); finish(Error('后台解析失败，请重试；请使用支持 Web Worker 的现代浏览器。')); };
      worker.onmessageerror = () => finish(Error('解析结果读取失败，请重试。'));
      signal?.addEventListener('abort', abort, {once: true});
      worker.postMessage({file, task});
    } catch { finish(Error('无法启动后台解析，请检查浏览器是否支持 Web Worker。')); }
  });
}
