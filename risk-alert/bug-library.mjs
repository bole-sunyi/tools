import {script} from './extract.mjs?v=5';
import {validateLibrary} from './search.mjs?v=5';

const key = value => String(value ?? '').toLowerCase().replace(/[\s_：:（）()【】\[\]-]/g, '');
const issueHeaders = new Set(['bug说明','bug描述','bug标题','问题描述','问题说明','问题标题','缺陷描述','缺陷说明','缺陷标题']);
const noteHeaders = new Set(['备注','问题原因','原因分析','原因','复盘','测试原因','漏测原因','规避方法','解决方法','处理方式','处理方案','重点关注','测试关注点']);
const dateHeaders = new Set(['日期','时间','反馈时间','创建时间','发现日期','发现时间']);
const statusHeaders = new Set(['状态','bug状态','问题状态','缺陷状态','处理状态']);

export function libraryFromWorkbook(workbook, XLSX, fileName, lastModified = Date.now()) {
  const records = [], sheets = [], skipped = [], warnings = [];
  let cells = 0;
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name], rows = new Map();
    for (const address of Object.keys(sheet)) {
      if (!/^[A-Z]+[1-9]\d*$/.test(address)) continue;
      const cell = sheet[address]; if (cell.v == null) continue;
      const value = String(XLSX.utils.format_cell(cell) || cell.v).trim(); if (!value) continue;
      if (++cells > 150000) throw Error('Bug 库非空单元格超过 15 万个，请拆分文件。');
      const {r, c} = XLSX.utils.decode_cell(address);
      if (!rows.has(r)) rows.set(r, new Map()); rows.get(r).set(c, value);
    }
    if (!rows.size) continue;
    const sorted = [...rows].sort((a, b) => a[0] - b[0]);
    let header, issueCol, dateCol, statusCol, noteCols;
    for (const [r, values] of sorted.slice(0, 50)) {
      const issue = [...values].find(([, value]) => issueHeaders.has(key(value)));
      if (!issue) continue;
      header = r; issueCol = issue[0];
      dateCol = [...values].find(([, v]) => dateHeaders.has(key(v)))?.[0];
      statusCol = [...values].find(([, v]) => statusHeaders.has(key(v)))?.[0];
      noteCols = [...values].filter(([, v]) => noteHeaders.has(key(v))).map(([c, title]) => ({c, title}));
      break;
    }
    if (header === undefined) { skipped.push(name); continue; }
    const merges = sheet['!merges'] || [];
    const valueAt = (r, c) => {
      if (c === undefined) return {text: '', ref: ''};
      const span = merges.find(m => m.s.r <= r && m.e.r >= r && m.s.c === c);
      return {text: rows.get(span?.s.r ?? r)?.get(c) || '', ref: span ? XLSX.utils.encode_range(span) : XLSX.utils.encode_cell({r, c})};
    };
    let found = 0, orphanNotes = 0;
    for (const [r, values] of sorted) {
      if (r <= header) continue;
      const issue = values.get(issueCol);
      const issueSpan = merges.find(m => m.s.c === issueCol && m.s.r <= r && m.e.r >= r);
      if (!issue || issueSpan && issueSpan.s.r !== r) {
        if (!issueSpan && noteCols.some(n => values.get(n.c))) orphanNotes++;
        continue;
      }
      if (issueHeaders.has(key(issue))) continue; // repeated header in long exports
      const end = issueSpan?.e.r ?? r, notes = new Map();
      for (let row = r; row <= end; row++) for (const column of noteCols) {
        const note = valueAt(row, column.c);
        if (note.text) notes.set(note.ref, {title: column.title, text: note.text});
      }
      const notesText = [...notes].map(([ref, n]) => notes.size > 1 ? `[${n.title} · ${ref}] ${n.text}` : n.text).join('\n\n');
      records.push({id: `upload:${name}:${r + 1}`, sheet: name, row: r + 1, date: valueAt(r, dateCol).text, status: valueAt(r, statusCol).text, issue, notes: notesText, issueRef: issueSpan ? XLSX.utils.encode_range(issueSpan) : XLSX.utils.encode_cell({r, c: issueCol}), notesRef: [...notes.keys()].join(' / '), sourceFile: fileName});
      if (records.length > 20000) throw Error('Bug 库问题超过 2 万条，请拆分文件。');
      found++;
    }
    if (!noteCols.length) warnings.push(`${name}未找到备注/原因列，仅匹配问题说明`);
    if (orphanNotes) warnings.push(`${name}有 ${orphanNotes} 行备注没有对应问题，未自动关联；建议上传保留合并信息的 Excel`);
    sheets.push({name, records: found});
  }
  if (!records.length) throw Error('未找到可用的 Bug 记录。请上传含「BUG说明」「问题描述」或「缺陷描述」列的汇总表；不要上传需求文件到这里。');
  return validateLibrary({schemaVersion: 1, sourceType: 'uploaded-workbook', sourceUrl: null, fileName, sourceName: fileName, fetchedAt: new Date().toISOString(), fileModifiedAt: new Date(lastModified || Date.now()).toISOString(), coverage: `已读取 ${sheets.length} 个工作表的问题说明、状态和复盘备注；不含图片/附件`, sheets, skippedSheets: skipped, warnings, records});
}

export async function importBugLibrary(file) {
  if (file.size > 30 * 1024 * 1024) throw Error('Bug 库文件超过 30 MB，请拆分。');
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'json') return validateLibrary(JSON.parse(await file.text()));
  if (!['xlsx', 'xls', 'csv'].includes(ext)) throw Error('Bug 库支持 XLSX、XLS、CSV 或 JSON。');
  const XLSX = await script(new URL('./vendor/xlsx.full.min.js', import.meta.url).href, 'XLSX');
  const buffer = await file.arrayBuffer(), bytes = new Uint8Array(buffer);
  if (ext === 'xlsx' && !(bytes[0] === 0x50 && bytes[1] === 0x4b)) throw Error('文件不是有效的 XLSX 工作簿。');
  const workbook = XLSX.read(buffer, {type: 'array', cellDates: false, codepage: ext === 'csv' ? 65001 : undefined});
  return libraryFromWorkbook(workbook, XLSX, file.name, file.lastModified);
}
