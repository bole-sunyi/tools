// Classic worker: SheetJS exposes XLSX to this worker, never to a remote service.
self.onmessage = async ({data: {file, task}}) => {
  const progress = message => self.postMessage({type: 'progress', message});
  try {
    progress('正在后台读取文件…');
    const ext = file.name.split('.').pop().toLowerCase();
    let value;
    if (task === 'library' && ext === 'json') {
      const {validateLibrary} = await import('./search.mjs?v=6');
      value = validateLibrary(JSON.parse(await file.text()));
    } else {
      if (!['xlsx', 'xls', 'csv'].includes(ext)) throw Error('不支持此表格格式。');
      importScripts('vendor/xlsx.full.min.js');
      const bytes = await file.arrayBuffer(), head = new Uint8Array(bytes);
      if (ext === 'xlsx' && !(head[0] === 0x50 && head[1] === 0x4b)) throw Error('文件不是有效的 XLSX 工作簿。');
      progress('正在后台解析工作表（Excel 内嵌图片不参与匹配）…');
      const workbook = XLSX.read(bytes, {type: 'array', cellDates: false, cellStyles: false, bookFiles: false, bookVBA: false, codepage: ext === 'csv' ? 65001 : undefined});
      if (task === 'library') {
        const {libraryFromWorkbook} = await import('./bug-library.mjs?v=6');
        progress('正在整理 Bug 原文、备注与来源行号…');
        value = libraryFromWorkbook(workbook, XLSX, file.name, file.lastModified);
      } else {
        const {excelText} = await import('./extract.mjs?v=6');
        value = {kind: 'excel', text: excelText(workbook, XLSX), hint: `${workbook.SheetNames.length} 个工作表（仅提取单元格文字与缓存值，不读取内嵌图片）`};
      }
    }
    self.postMessage({type: 'result', value});
  } catch (error) { self.postMessage({type: 'error', message: error.message || '文件解析失败。'}); }
};
