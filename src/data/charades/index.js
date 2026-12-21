export const CHARADES_TOPICS = [
  {
    id: 'all',
    label: 'Tất cả',
    countLabel: '4.000+ từ',
    loaders: [
      () => import('./love-1000.json'),
      () => import('./food-1000.json'),
      () => import('./actions-1000.json'),
      () => import('./feelings-1000.json'),
    ],
  },
  {
    id: 'love',
    label: 'Tình yêu',
    countLabel: '1.000 từ',
    loaders: [() => import('./love-1000.json')],
  },
  {
    id: 'food',
    label: 'Đồ ăn',
    countLabel: '1.000 từ',
    loaders: [() => import('./food-1000.json')],
  },
  {
    id: 'actions',
    label: 'Hành động',
    countLabel: '1.000 từ',
    loaders: [() => import('./actions-1000.json')],
  },
  {
    id: 'feelings',
    label: 'Cảm xúc',
    countLabel: '1.000 từ',
    loaders: [() => import('./feelings-1000.json')],
  },
];

export async function loadCharadesWords(topicId) {
  const topic = CHARADES_TOPICS.find((t) => t.id === topicId) || CHARADES_TOPICS[0];
  const modules = await Promise.all(topic.loaders.map((fn) => fn()));
  return modules.flatMap((mod) => mod.default ?? mod);
}