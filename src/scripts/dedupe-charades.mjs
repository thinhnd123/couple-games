import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('src/data/charades');

const normalize = (val = '') =>
  String(val)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

function cleanFile(filePath) {
  const fileName = path.basename(filePath);
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  if (!Array.isArray(raw)) {
    console.warn(`[SKIP] ${fileName}: không phải mảng JSON.`);
    return;
  }

  const seenVi = new Set();
  const seenEn = new Set();
  const seenZh = new Set();
  const seenId = new Set();

  const prefix = fileName.replace(/\.json$/i, '').replace(/[^a-zA-Z0-9_-]/g, '');
  const cleaned = [];
  let removedDuplicates = 0;
  let invalidCount = 0;

  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      invalidCount++;
      continue;
    }

    const vi = String(item.vi ?? '').trim();
    const en = String(item.en ?? '').trim();
    const zh = String(item.zh ?? '').trim();
    const pinyin = String(item.pinyin ?? '').trim();
    const category = String(item.category ?? prefix).trim();

    if (!vi && !en && !zh) {
      invalidCount++;
      continue;
    }

    const kVi = normalize(vi);
    const kEn = normalize(en);
    const kZh = normalize(zh);

    const isDup =
      (kVi && seenVi.has(kVi)) ||
      (kEn && seenEn.has(kEn)) ||
      (kZh && seenZh.has(kZh));

    if (isDup) {
      removedDuplicates++;
      continue;
    }

    if (kVi) seenVi.add(kVi);
    if (kEn) seenEn.add(kEn);
    if (kZh) seenZh.add(kZh);

    let id = String(item.id ?? '').trim();
    if (!id || seenId.has(id)) {
      id = `${prefix}-${cleaned.length + 1}`;
    }
    seenId.add(id);

    cleaned.push({ id, category, vi, en, zh, pinyin });
  }

  fs.writeFileSync(filePath, `${JSON.stringify(cleaned, null, 2)}\n`, 'utf8');
  console.log(
    `[OK] ${fileName}: giữ ${cleaned.length} từ | xóa trùng ${removedDuplicates} | lỗi/rỗng ${invalidCount}`
  );
}

const files = fs
  .readdirSync(DATA_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

for (const file of files) {
  cleanFile(path.join(DATA_DIR, file));
}