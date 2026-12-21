export const STARTER_WORDS_VI = [
  'tình yêu',
  'mùa xuân',
  'cà phê',
  'biển xanh',
  'trà sữa',
  'bầu trời',
];

export const BOT_DICT_VI = [
  'yêu thương',
  'thương nhớ',
  'nhớ nhà',
  'nhà cửa',
  'cửa sổ',
  'sổ tay',
  'tay nghề',
  'nghề nghiệp',
  'xuân thì',
  'thì thầm',
  'thầm kín',
  'phê pha',
  'pha chế',
  'chế biến',
  'xanh biếc',
  'biếc xanh',
  'sữa tươi',
  'tươi mát',
  'mát mẻ',
  'trời mây',
  'mây trắng',
];

export function tokenizeVi(phrase = '') {
  return phrase
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean);
}

export function validateChainWord(candidate, previousWord, usedSet) {
  const parts = tokenizeVi(candidate);
  if (parts.length < 2) {
    return { ok: false, reason: 'Nhập từ ghép ít nhất 2 tiếng (vd: học tập).' };
  }

  const normalized = parts.join(' ');
  if (usedSet.has(normalized)) {
    return { ok: false, reason: 'Từ này đã dùng rồi, chọn từ khác nhé!' };
  }

  const prevParts = tokenizeVi(previousWord);
  const expectedFirst = prevParts[prevParts.length - 1];
  if (parts[0] !== expectedFirst) {
    return {
      ok: false,
      reason: `Phải bắt đầu bằng tiếng "${expectedFirst}".`,
    };
  }

  return { ok: true, normalized };
}