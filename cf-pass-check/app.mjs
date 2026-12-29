const byId = id => document.getElementById(id);
const config = byId('config');
const season = byId('season');
const tier = byId('tier');
const group = byId('group');
const video = byId('video');
const upload = byId('upload');
const scan = byId('scan');
const stop = byId('stop');
const notice = byId('notice');
const body = byId('rows');
const findings = new Map();
let source;
let recording;
let frames = [];
let currentRows = [];
let scanning = false;
let cancelled = false;

function validate(data) {
  const requiredTiers = ['超 R', '0', '1', '2', '3'];
  const requiredGroups = ['对照组', '实验组'];
  if (typeof data?.season !== 'string' || !data.season.trim()
    || !Array.isArray(data.tiers) || data.tiers.length !== requiredTiers.length
    || !requiredTiers.every(value => data.tiers.includes(value))) return false;
  return requiredGroups.every(key => {
    const rows = data.groups?.[key];
    return Array.isArray(rows) && rows.length > 0 && rows.every(row =>
      Number.isInteger(row?.level) && row.level > 0
      && ['Free', 'Pass 1', 'Pass 2'].includes(row.track)
      && typeof row.name === 'string' && row.name.trim()
      && typeof row.source === 'string' && Array.isArray(row.amounts)
      && row.amounts.length === data.tiers.length
      && row.amounts.every(amount => /^\d+(?:\.\d+)?$/.test(amount) && Number.isFinite(Number(amount))));
  });
}

function result(row) {
  if (row.observed.wrong) return '不一致';
  if (row.observed.amount === '') return '待核对';
  return Number(row.observed.amount) === Number(row.amount) ? '一致' : '不一致';
}

function countResults() {
  const counts = { 一致: 0, 不一致: 0, 待核对: 0 };
  for (const row of currentRows) counts[result(row)]++;
  byId('counts').textContent = currentRows.length
    ? `共 ${currentRows.length} 项（含 OCR 初判 ${currentRows.filter(row => row.observed.auto).length} 项） · 一致 ${counts.一致} · 不一致 ${counts.不一致} · 待核对 ${counts.待核对}`
    : source && season.value.trim() && season.value.trim() !== source.season
      ? `此配置适用于「${source.season}」。请检查赛季末或选择对应配置。`
      : '请导入配置并输入赛季末、选择 RLVM 和奖励组。';
}

function button(text, action) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  element.addEventListener('click', action);
  return element;
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;
}

function jump(seconds) {
  video.pause();
  video.currentTime = Math.min(seconds, video.duration);
  video.scrollIntoView({ block: 'center' });
}

function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

// Only compare a complete, unambiguous level + lane + item + quantity line.
function matchScan(row) {
  const matches = [];
  for (const frame of frames) {
    for (const line of frame.text.split(/\r?\n/)) {
      const parts = line.normalize('NFKC').trim().match(/^(?:level|lv\.?|等级)\s*(\d+)\s*(?:级)?\s*[|:·-]?\s*(free|pass\s*[12])\s*[|:·-]?\s*(.+?)\s*[x×*]\s*(\d+(?:\.\d+)?)$/i);
      if (!parts || Number(parts[1]) !== row.level || normalize(parts[2]) !== normalize(row.track)
        || normalize(parts[3]) !== normalize(row.name)) continue;
      matches.push({ amount: parts[4], time: frame.time });
    }
  }
  if (matches.length && matches.every(hit => Number(hit.amount) === Number(matches[0].amount))) {
    return matches[0];
  }
}

function render() {
  currentRows = [];
  body.replaceChildren();
  if (source && season.value.trim() === source.season && tier.value && group.value) {
    const key = JSON.stringify([season.value.trim(), tier.value, group.value]);
    if (!findings.has(key)) findings.set(key, source.groups[group.value].map(() => ({ amount: '', time: null, wrong: false })));
    currentRows = source.groups[group.value].map((row, index) => ({
      ...row, amount: row.amounts[source.tiers.indexOf(tier.value)], observed: findings.get(key)[index],
    }));
  }

  for (const row of currentRows) {
    if (!row.observed.manual) {
      const hit = matchScan(row);
      row.observed.amount = hit?.amount ?? '';
      row.observed.time = hit?.time ?? null;
      row.observed.auto = Boolean(hit);
    }
    const tr = body.insertRow();
    for (const value of [row.level, row.track, row.name, row.amount]) tr.insertCell().textContent = value;
    const ref = document.createElement('small');
    ref.textContent = row.source;
    tr.cells[2].append(document.createElement('br'), ref);
    const observed = tr.insertCell();
    const amount = document.createElement('input');
    amount.type = 'number';
    amount.min = '0';
    amount.step = 'any';
    amount.value = row.observed.amount;
    amount.disabled = !recording;
    amount.setAttribute('aria-label', `等级 ${row.level} ${row.track} ${row.name} 实测数量`);
    const label = document.createElement('label');
    const wrong = document.createElement('input');
    wrong.type = 'checkbox';
    wrong.checked = row.observed.wrong;
    wrong.disabled = !recording;
    label.append(wrong, ' 类型不符');
    observed.append(amount, label);
    const evidence = tr.insertCell();
    const candidates = document.createElement('div');
    const mark = button('记当前时间', () => {
      row.observed.manual = true;
      row.observed.time = video.currentTime;
      stamp.textContent = formatTime(row.observed.time);
      stamp.hidden = false;
    });
    mark.disabled = !recording;
    const stamp = button(row.observed.time === null ? '' : formatTime(row.observed.time), () => jump(row.observed.time));
    stamp.hidden = row.observed.time === null;
    const find = button('找片段', () => {
      candidates.replaceChildren();
      const name = normalize(row.name);
      const hits = frames.flatMap(frame => {
        const lines = frame.text.split(/\r?\n/).filter(line => normalize(line).includes(name));
        return lines.length ? [{ ...frame, lines }] : [];
      });
      if (!hits.length) candidates.textContent = '未找到同名文字';
      for (const frame of hits) {
        const line = document.createElement('div');
        line.append(button(formatTime(frame.time), () => jump(frame.time)), document.createTextNode(frame.lines.join(' / ')));
        candidates.append(line);
      }
    });
    find.disabled = !frames.length;
    evidence.append(mark, stamp, find, candidates);
    const status = tr.insertCell();
    const update = () => {
      status.dataset.result = result(row);
      status.textContent = (row.observed.auto ? 'OCR 初判 ' : '') + result(row);
      countResults();
    };
    amount.addEventListener('input', () => {
      row.observed.manual = true;
      row.observed.auto = false;
      row.observed.amount = amount.validity.valid ? amount.value : '';
      update();
    });
    wrong.addEventListener('change', () => {
      row.observed.manual = true;
      row.observed.auto = false;
      row.observed.wrong = wrong.checked;
      update();
    });
    status.dataset.result = result(row);
    status.textContent = (row.observed.auto ? 'OCR 初判 ' : '') + result(row);
  }
  byId('table').hidden = byId('instructions').hidden = !currentRows.length;
  byId('export').disabled = !currentRows.length;
  countResults();
}

config.addEventListener('change', async () => {
  const file = config.files[0];
  source = undefined;
  findings.clear();
  render();
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (file !== config.files[0]) return;
    if (!validate(data)) throw new Error('配置缺少赛季、档位或奖励字段');
    source = data;
    notice.textContent = `已导入「${source.season}」配置。`;
  } catch (error) {
    if (file !== config.files[0]) return;
    notice.textContent = `配置无法读取。 ${error.message}`;
  }
  render();
});
for (const field of [season, tier, group]) field.addEventListener('input', render);

function syncControls() {
  upload.disabled = scanning;
  stop.disabled = !scanning;
  scan.disabled = scanning || !recording || !Number.isFinite(video.duration) || video.duration <= 0;
}

upload.addEventListener('change', () => {
  if (recording) URL.revokeObjectURL(recording);
  const file = upload.files[0];
  recording = file ? URL.createObjectURL(file) : undefined;
  video.hidden = !recording;
  if (recording) video.src = recording;
  else video.removeAttribute('src');
  video.load();
  frames = [];
  findings.clear();
  byId('frames').replaceChildren();
  byId('ocr').hidden = true;
  notice.textContent = '';
  syncControls();
  render();
});
video.addEventListener('loadedmetadata', syncControls);
video.addEventListener('error', () => {
  notice.textContent = '浏览器无法播放此录屏。请尝试 H.264 编码的 MP4。';
  syncControls();
});

let ocrLibrary;
function loadOcr() {
  if (!ocrLibrary) {
    ocrLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => {
        script.remove();
        ocrLibrary = undefined;
        reject(new Error('OCR 组件加载失败'));
      };
      document.head.append(script);
    });
  }
  return ocrLibrary;
}

function seek(media, time) {
  if (media.currentTime === time && media.readyState >= 2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const events = new AbortController();
    const finish = error => {
      clearTimeout(timeout);
      events.abort();
      if (error) reject(error);
      else resolve();
    };
    const timeout = setTimeout(() => finish(new Error('视频定位超时')), 10000);
    const options = { signal: events.signal, once: true };
    media.addEventListener('seeked', () => finish(), options);
    media.addEventListener('error', () => finish(new Error('视频无法解码')), options);
    media.currentTime = time;
  });
}

stop.addEventListener('click', () => {
  cancelled = true;
  stop.disabled = true;
});

scan.addEventListener('click', async () => {
  const interval = byId('interval');
  if (!interval.reportValidity() || !interval.value) return;
  const seconds = Number(interval.value);
  scanning = true;
  cancelled = false;
  frames = [];
  syncControls();
  byId('frames').replaceChildren();
  byId('ocr').hidden = true;
  render();
  notice.textContent = '正在加载 OCR 字库…';
  const media = document.createElement('video');
  media.muted = true;
  media.preload = 'auto';
  let worker;
  try {
    const library = await loadOcr();
    if (cancelled) return;
    worker = await library.createWorker('chi_sim+eng');
    if (cancelled) return;
    media.src = recording;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const total = Math.ceil(video.duration / seconds);
    for (let index = 0; index < total && !cancelled; index++) {
      const time = Math.min(index * seconds + 0.05, Math.max(0, video.duration - 0.01));
      notice.textContent = `正在识别第 ${index + 1} / ${total} 帧…`;
      // Wait for the first decoded frame before seeking within the recording.
      if (index === 0 && media.readyState < 2) {
        await new Promise((resolve, reject) => {
          const events = new AbortController();
          const finish = error => {
            clearTimeout(timeout);
            events.abort();
            if (error) reject(error);
            else resolve();
          };
          const timeout = setTimeout(() => finish(new Error('视频载入超时')), 10000);
          media.addEventListener('loadeddata', () => finish(), { signal: events.signal });
          media.addEventListener('error', () => finish(new Error('视频无法解码')), { signal: events.signal });
        });
      }
      await seek(media, time);
      const scale = Math.min(1, 1600 / Math.max(media.videoWidth, media.videoHeight));
      canvas.width = Math.max(1, Math.round(media.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(media.videoHeight * scale));
      context.drawImage(media, 0, 0, canvas.width, canvas.height);
      const { data } = await worker.recognize(canvas);
      const text = data.text.trim();
      if (!text) continue;
      frames.push({ time, text });
      const line = document.createElement('p');
      line.append(button(formatTime(time), () => jump(time)), ' ', text);
      byId('frames').append(line);
      byId('ocr').hidden = false;
    }
    notice.textContent = `已完成扫描。识别到 ${frames.length} 个有文字的片段。`;
  } catch (error) {
    notice.textContent = `扫描中断。 ${error.message}。可直接播放录屏继续核对。`;
  } finally {
    media.removeAttribute('src');
    media.load();
    try {
      await worker?.terminate();
    } finally {
      if (cancelled) notice.textContent = `扫描已停止，保留 ${frames.length} 个片段。`;
      scanning = false;
      syncControls();
      render();
    }
  }
});

byId('export').addEventListener('click', () => {
  const header = ['赛季末', 'RLVM', '奖励组', '等级', '轨道', '奖励', '预期数量', '实测数量', '类型不符', '视频时间（秒）', '结论', '单元格'];
  const lines = [header, ...currentRows.map(row => [
    source.season, tier.value, group.value, row.level, row.track, row.name, row.amount, row.observed.amount,
    row.observed.wrong ? '是' : '', row.observed.time?.toFixed(3) ?? '', (row.observed.auto ? 'OCR 初判 ' : '') + result(row), row.source,
  ])];
  const csv = lines.map(line => line.map(value => {
    const text = String(value);
    const safe = /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'CF-Pass-奖励核对.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
