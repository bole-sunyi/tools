import {SOURCE, validateLibrary, createIndex, search} from './search.mjs?v=6';
import {extract, stopOcr} from './extract.mjs?v=6';
import {importBugLibrary} from './bug-library.mjs?v=6';
import {generateCaseFocus} from './case-focus.mjs?v=1';

const $ = id => document.getElementById(id);
let library = null, index = null, documents = [], selected = 0;
let results = [], caseFocus = [], shown = 0, view = 'history', report = '', parsing = false, generation = 0, libraryVersion = 0;
let libraryFileUrl = null, libraryFileName = '', libraryAbort = null;
const el = (tag, text, cls) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (cls) node.className = cls; return node; };
function status(id, message, error = false) { $(id).textContent = message; $(id).classList.toggle('error', error); }
function step(current) { ['upload', 'review', 'results'].forEach((name, i) => { $('step-' + name).className = i === current ? 'active' : i < current ? 'done' : ''; }); }
function saveEditor() { if (documents[selected]) documents[selected].text = $('query').value; }
function content() { return documents.map(d => d.text).filter(Boolean).join('\n\n'); }
function count() { $('char-count').textContent = `${documents.length} 个文件 · ${content().length.toLocaleString('zh-CN')} 字`; }
function invalidate() {
  results = []; report = ''; shown = 0;
  $('results').replaceChildren(); $('export').disabled = true; $('more').hidden = true;
  $('result-panel').hidden = true;
  step(index ? 1 : 0);
}
function showDocument(n) {
  selected = n;
  const d = documents[n]; if (!d) return;
  $('query').value = d.text; $('file-select').value = String(n);
  $('ocr-options').hidden = d.kind !== 'image';
  $('ocr-layout').value = d.layout || 'paragraph';
  $('review-note').textContent = d.hint || (d.kind === 'image' ? '已按文字位置整理段落，保留列表。可切换查看原始换行；切换会恢复对应解析版本。' : d.kind === 'excel' ? '按工作表和原始行号提取。多行单元格保留换行。' : '核对内容后可直接修改，再点击重新匹配。');
  count();
}
function refreshDocuments() {
  $('file-select').replaceChildren(...documents.map((d, i) => { const option = el('option', d.name); option.value = String(i); return option; }));
  $('review-panel').hidden = !documents.length;
  $('reset').hidden = !documents.length;
  $('upload-panel').classList.toggle('compact', !!documents.length);
  if (documents.length) showDocument(Math.min(selected, documents.length - 1));
}
$('file-select').onchange = e => { saveEditor(); showDocument(+e.target.value); };
$('query').oninput = () => { saveEditor(); count(); invalidate(); };
$('mode').onchange = () => { if (index && documents.length && !parsing) match(); };
$('ocr-layout').onchange = e => { const d = documents[selected]; if (!d || d.kind !== 'image') return; d.layout = e.target.value; d.text = d.layout === 'original' ? d.original : d.formatted; showDocument(selected); invalidate(); };

function loadLibrary(data, file = null) {
  library = validateLibrary(data); index = createIndex(library.records);
  if (file) { if (libraryFileUrl) URL.revokeObjectURL(libraryFileUrl); libraryFileUrl = URL.createObjectURL(file); libraryFileName = file.name; }
  $('library-dot').classList.add('ready');
  status('library-status', `已导入 ${libraryFileName || library.fileName || library.sourceName || '反馈问题库'} · ${library.records.length} 条问题`);
  $('clear-library').disabled = false;
  $('coverage').textContent = `${library.coverage || '使用导入的问题记录'}。本页有效，更换 Bug 库后会重新匹配。`;
  const notes = [...(library.skippedSheets?.length ? ['未识别的工作表：' + library.skippedSheets.join('、')] : []), ...(library.warnings || [])];
  $('library-notes').textContent = notes.join('；'); $('library-notes').hidden = !notes.length;
  invalidate();
  if (documents.length && !parsing) { status('extract-status', '需求内容已解析，已使用当前 Bug 库匹配。'); match(); }
}
function unsetLibrary() {
  library = index = null; invalidate();
  if (libraryFileUrl) URL.revokeObjectURL(libraryFileUrl);
  libraryFileUrl = null; libraryFileName = '';
  $('library-dot').classList.remove('ready'); $('clear-library').disabled = true;
  status('library-status', '尚未上传 Bug 库');
  $('coverage').textContent = '支持 Excel（XLSX / XLS）、CSV 和已有的问题库 JSON。';
  $('library-notes').textContent = ''; $('library-notes').hidden = true;
}
async function uploadLibrary(file) {
  if (!file) return;
  const version = ++libraryVersion;
  libraryAbort?.abort(); libraryAbort = new AbortController();
  unsetLibrary(); status('library-status', '正在解析 Bug 库：' + file.name + '…');
  try {
    const data = await importBugLibrary(file, message => { if (version === libraryVersion) status('library-status', file.name + ' · ' + message); }, libraryAbort.signal);
    if (version === libraryVersion) loadLibrary(data, file);
  } catch (error) { if (version === libraryVersion) status('library-status', 'Bug 库导入失败：' + error.message, true); }
  finally { if (version === libraryVersion) $('library').value = ''; }
}
$('library').onchange = e => uploadLibrary(e.target.files[0]);
$('clear-library').onclick = () => { ++libraryVersion; libraryAbort?.abort(); unsetLibrary(); $('library').value = ''; };

function fileRow(name, state, failed = false) {
  const row = el('li', undefined, failed ? 'error' : ''); row.append(el('span', name), el('span', state)); $('file-list').append(row); return row;
}
async function upload(files) {
  if (parsing || !files.length) return;
  if (files.length > 12) { status('extract-status', '每次最多 12 个文件，请分批上传。', true); return; }
  const run = ++generation;
  parsing = true; documents = []; selected = 0; invalidate(); refreshDocuments();
  $('file-list').replaceChildren(); $('requirements').disabled = true; $('search').disabled = true;
  let failures = 0;
  for (const file of files) {
    const row = fileRow(file.name, '解析中…');
    try {
      status('extract-status', `正在解析 ${file.name}…`);
      const parsed = await extract(file, message => { if (run === generation) status('extract-status', file.name + ' · ' + message); });
      if (run !== generation) return;
      parsed.text = parsed.text.trim();
      if (!parsed.text) throw Error('未提取到文字；扫描 PDF 请转成截图');
      documents.push({...parsed, name: file.name});
      row.lastChild.textContent = `${parsed.text.length.toLocaleString('zh-CN')} 字 · 已解析`;
    } catch (error) {
      if (run !== generation) return;
      failures++; row.className = 'error'; row.lastChild.textContent = '解析失败'; row.firstChild.textContent = file.name + '：' + error.message;
    }
  }
  if (run !== generation) return;
  parsing = false; $('requirements').disabled = false; $('requirements').value = ''; $('search').disabled = false;
  refreshDocuments(); step(index ? 1 : 0);
  status('extract-status', `已解析 ${documents.length} 个文件${failures ? `，${failures} 个失败（未参与匹配）` : ''}。` + (documents.length && !index ? '加载问题库后会自动匹配。' : ''), !!failures);
  if (documents.length && index) match();
}
$('requirements').onchange = e => upload([...e.target.files]);
for (const type of ['dragover', 'dragleave', 'drop']) $('dropzone').addEventListener(type, event => {
  event.preventDefault(); $('dropzone').classList.toggle('dragover', type === 'dragover');
  if (type === 'drop') upload([...event.dataTransfer.files]);
});
$('manual').onclick = () => { if (parsing) return; saveEditor(); documents.push({name: '手动补充内容', kind: 'text', text: ''}); selected = documents.length - 1; refreshDocuments(); invalidate(); $('query').focus(); };
$('reset').onclick = async () => {
  ++generation; documents = []; selected = 0; parsing = false;
  $('requirements').disabled = false; $('requirements').value = ''; $('search').disabled = false;
  $('query').value = ''; $('file-list').replaceChildren(); status('extract-status', '选择新文件后会重新解析。');
  invalidate(); refreshDocuments(); await stopOcr();
};

function evidence(result) {
  return [...(result.matches.length ? ['原文词：' + result.matches.join('、')] : []), ...result.aliases.map(a => `${a.input} → ${a.source}`), ...result.typos.map(a => `拼写近似：${a.input} → ${a.source}`)].join('；');
}
function visibleResults() { return view === 'focus' ? results.filter(r => r.record.notes.trim()) : view === 'case' ? caseFocus : results; }
function sourceRefs(record) { return [record.issueRef || 'B' + record.row, record.notesRef || (library.sourceUrl === SOURCE ? 'I' + record.row : '')].filter(Boolean).join(' / '); }
function issueText(issue) { return issue.match(/【问题描述】\s*([\s\S]*)/)?.[1]?.trim() || issue; }
function renderMore() {
  const list = visibleResults();
  for (const result of list.slice(shown, shown + 10)) {
    if (view === 'case') { const card=el('article',undefined,'result case-focus-card'); const top=el('div',undefined,'record-top'); top.append(el('span',result.priority,'priority '+result.priority.toLowerCase()),el('span',result.title,'record-meta')); card.append(top,el('h3',result.reason),el('p',`依据关键词：${result.matched.length ? result.matched.join('、') : 'skill 通用覆盖规则'}`,'evidence')); const list=el('ol',undefined,'case-list'); result.cases.forEach(item=>list.append(el('li',item))); card.append(list); $('results').append(card); continue; }
    const record = result.record, card = el('article', undefined, 'result');
    const top = el('div', undefined, 'record-top');
    top.append(el('span', result.label, 'badge'), el('span', `${record.date || '日期未填'} · ${record.status || '状态未填'}`, 'record-meta'));
    card.append(top);
    if (view === 'focus') card.append(el('p', issueText(record.issue), 'issue-context'));
    card.append(el('pre', view === 'focus' ? record.notes : issueText(record.issue), view === 'focus' ? 'focus-text' : ''));
    const detail = el('details');
    detail.append(el('summary', view === 'focus' ? '查看对应的历史问题与匹配依据' : '查看原表复盘与匹配依据'));
    if (view === 'focus') detail.append(el('pre', record.issue));
    else {
      if (issueText(record.issue) !== record.issue) detail.append(el('pre', record.issue));
      if (record.notes.trim()) detail.append(el('pre', record.notes));
    }
    detail.append(el('p', evidence(result), 'evidence')); card.append(detail);
    const source = el('div', undefined, 'source');
    source.append(el('span', `${record.sheet} · 第 ${record.row} 行 · ${record.issueRef || 'B' + record.row}${record.notesRef ? ' / ' + record.notesRef : ''}`));
    const link = el('a', library.sourceUrl === SOURCE ? '查看反馈原表 ↗' : '下载原始 Bug 库');
    link.href = library.sourceUrl === SOURCE ? SOURCE : libraryFileUrl;
    if (library.sourceUrl === SOURCE) { link.target = '_blank'; link.rel = 'noopener'; } else { link.download = libraryFileName || library.fileName || 'Bug库.xlsx'; }
    link.title = `${sourceRefs(record)}，按原始行号和单元格查找`;
    source.append(link); card.append(source); $('results').append(card);
  }
  shown = Math.min(shown + 10, list.length); $('more').hidden = shown >= list.length;
}
function switchView(next) {
  view = next; shown = 0; $('results').replaceChildren();
  for (const name of ['history', 'focus', 'case']) { $('tab-' + name).classList.toggle('selected', name === view); $('tab-' + name).setAttribute('aria-selected', String(name === view)); }
  $('results').setAttribute('aria-labelledby', 'tab-' + view);
  $('view-description').textContent = view === 'focus' ? '引用匹配记录中的原因、漏测复盘与处理备注，作为本次重点核查的依据。' : view === 'case' ? '依据本机用例生成 skill 的覆盖规则筛选 P0/P1 用例重点；这是测试关注建议，不是历史 Bug。' : '以下为反馈表中的历史问题，按与本次内容的相关程度排序。';
  if (!visibleResults().length) $('results').append(el('div', view === 'focus' && results.length ? '命中的历史问题未填写备注，可切换查看已经出现过的问题。' : view === 'case' ? '未识别到可筛选的功能机制，仍应按 skill 的通用覆盖顺序检查开启、入口、玩法、结束、异常、边界、历史数据和多语言。' : '汇总表中未检索到相关记录。可补充功能名称或扩大匹配范围；未命中不代表不存在风险。', 'empty'));
  renderMore();
}
$('tab-history').onclick = () => switchView('history'); $('tab-focus').onclick = () => switchView('focus'); $('tab-case').onclick = () => switchView('case');
for (const name of ['history', 'focus', 'case']) $('tab-' + name).onkeydown = e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); const names=['history','focus','case'], next=names[(names.indexOf(name)+(e.key==='ArrowRight'?1:2))%3]; switchView(next); $('tab-' + next).focus(); } };
$('more').onclick = renderMore;
function match() {
  saveEditor();
  if (parsing) return;
  if (!index) { status('extract-status', '需求已解析。请先上传 Bug 汇总库，上传后自动匹配。'); $('library-panel').scrollIntoView({behavior: 'smooth'}); return; }
  const text = content().trim();
  if (text.length < 2) { status('extract-status', '请输入至少两个字的需求内容。', true); return; }
  results = search(index, text, $('mode').value);
  caseFocus = generateCaseFocus(text);
  $('result-panel').hidden = false; step(2);
  $('history-count').textContent = results.length; $('focus-count').textContent = results.filter(r => r.record.notes.trim()).length;
  $('case-count').textContent = caseFocus.length;
  status('result-status', `基于 ${documents.length} 个文件的解析内容 · 命中 ${results.length} 条历史记录 · Bug 库：${libraryFileName || library.fileName || library.sourceName || '反馈问题库'}`);
  switchView('history');
  report = `# 历史反馈风险提示\n\n来源：${library.sourceUrl || ('上传文件：' + (libraryFileName || library.fileName))}\n问题库导入/快照时间：${library.fetchedAt}\n匹配范围：${$('mode').selectedOptions[0].text}\n历史记录需结合本次需求确认。\n\n## 本次解析内容\n` + documents.map(d => `### ${d.name}\n${d.text}`).join('\n\n') + '\n\n' + (results.length ? results.map(r => `## 已经出现过的问题\n${r.record.issue}\n\n重点关注依据（反馈表原备注）：\n${r.record.notes || '原表未填写备注'}\n\n来源：${r.record.sheet}，第 ${r.record.row} 行（${sourceRefs(r.record)}）\n匹配依据：${evidence(r)}\n`).join('\n') : '汇总表中未检索到相关记录，不代表不存在风险。');
  $('export').disabled = false;
}
$('search').onclick = match;
$('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([report], {type: 'text/markdown;charset=utf-8'}));
  const link = el('a'); link.href = url; link.download = '历史反馈风险提示.md'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
