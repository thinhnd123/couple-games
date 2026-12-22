export const TRIVIA_TOPICS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'landmark', label: 'Địa danh' },
  { id: 'celebrity', label: 'Người nổi tiếng' },
  { id: 'movie', label: 'Phim ảnh' },
  { id: 'singer', label: 'Ca sĩ' },
];

export const TRIVIA_ORIGINS = [
  { id: 'all', label: 'Khắp nơi' },
  { id: 'vn', label: '🇻🇳 Việt Nam' },
  { id: 'intl', label: '🌍 Quốc tế' },
];

const LOADERS_BY_TOPIC = {
  landmark: () => import('./landmarks.json'),
  celebrity: () => import('./celebrities.json'),
  movie: () => import('./movies.json'),
  singer: () => import('./singers.json'),
};

function dedupeTrivia(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

export async function loadTrivia(topic = 'all') {
  const targets =
    topic === 'all'
      ? Object.values(LOADERS_BY_TOPIC)
      : [LOADERS_BY_TOPIC[topic] || LOADERS_BY_TOPIC.landmark];

  const mods = await Promise.all(targets.map((fn) => fn()));
  const merged = mods.flatMap((m) => m.default ?? m);
  return dedupeTrivia(merged);
}