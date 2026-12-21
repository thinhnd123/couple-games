export const PROVERB_ORIGINS = ['all', 'vi', 'en', 'zh'];
export const PROVERB_TOPICS = ['all', 'Tình cảm', 'Đời sống', 'Học tập', 'Cảnh báo'];

const LOADERS_BY_ORIGIN = {
  vi: () => import('./vi.json'),
  en: () => import('./en.json'),
  zh: () => import('./zh.json'),
};

function dedupeProverbs(items) {
  const seenKeys = new Set();
  const result = [];

  for (const item of items) {
    if (!item || !item.id) continue;
    const viKey = String(item.answers?.vi || '').trim().toLowerCase();
    const emojiKey = String(item.displayEmojis || item.emojis || '').trim();
    const dedupeKey = `${viKey}__${emojiKey}`;

    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);
    result.push(item);
  }

  return result;
}

export async function loadProverbs(origin = 'all') {
  const targets =
    origin === 'all'
      ? Object.values(LOADERS_BY_ORIGIN)
      : [LOADERS_BY_ORIGIN[origin] || LOADERS_BY_ORIGIN.vi];

  const mods = await Promise.all(targets.map((fn) => fn()));
  const merged = mods.flatMap((m) => m.default ?? m);
  return dedupeProverbs(merged);
}