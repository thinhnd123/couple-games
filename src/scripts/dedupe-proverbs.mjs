import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve('src/data/proverbs');
const files = ['vi.json', 'en.json', 'zh.json'];

const seenVi = new Set();
const seenEmoji = new Set();

for (const file of files) {
  const filePath = path.join(DIR, file);
  if (!fs.existsSync(filePath)) continue;

  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const cleaned = [];
  let removed = 0;

  for (const item of raw) {
    const viKey = String(item.answers?.vi || '').trim().toLowerCase();
    const emojiKey = String(item.displayEmojis || item.emojis || '').trim();

    if ((viKey && seenVi.has(viKey)) || (emojiKey && seenEmoji.has(emojiKey))) {
      removed++;
      continue;
    }
    if (viKey) seenVi.add(viKey);
    if (emojiKey) seenEmoji.add(emojiKey);
    cleaned.push(item);
  }

  fs.writeFileSync(filePath, `${JSON.stringify(cleaned, null, 2)}\n`, 'utf8');
  console.log(`[OK] ${file}: giữ ${cleaned.length} | xóa trùng ${removed}`);
}