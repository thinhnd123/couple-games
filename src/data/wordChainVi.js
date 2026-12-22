export const CHAIN_LENGTH_MODES = [
  { id: '2', label: '2 tiếng', min: 2, max: 2 },
  { id: '3', label: '3 tiếng', min: 3, max: 3 },
  { id: 'free', label: 'Tự do (2–4)', min: 2, max: 4 },
];

export const STARTER_BY_MODE = {
  '2': ['tình yêu', 'mùa xuân', 'cà phê', 'biển xanh'],
  '3': ['ăn cơm nhà', 'yêu thương nhau', 'đêm trăng sáng'],
  free: ['trà sữa', 'mùa hè rực rỡ', 'cà phê sữa đá'],
};

export function tokenizeVi(phrase = '') {
  return phrase
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean);
}

export function validateChainStrict({
  candidate,
  previousWord,
  usedSet,
  lengthMode,
  dictionarySet,
  customAcceptedSet,
}) {
  const parts = tokenizeVi(candidate);
  const modeCfg =
    CHAIN_LENGTH_MODES.find((m) => m.id === lengthMode) || CHAIN_LENGTH_MODES[0];

  if (parts.length < modeCfg.min || parts.length > modeCfg.max) {
    return {
      ok: false,
      code: 'LENGTH',
      reason:
        modeCfg.min === modeCfg.max
          ? `Chế độ này bắt buộc đúng ${modeCfg.min} tiếng.`
          : `Nhập từ từ ${modeCfg.min} đến ${modeCfg.max} tiếng.`,
    };
  }

  const normalized = parts.join(' ');
  if (usedSet.has(normalized)) {
    return {
      ok: false,
      code: 'DUPLICATE',
      reason: 'Từ này đã xuất hiện trong ván rồi.',
    };
  }

  const prevParts = tokenizeVi(previousWord);
  const expectedFirst = prevParts[prevParts.length - 1];
  if (parts[0] !== expectedFirst) {
    return {
      ok: false,
      code: 'MISMATCH',
      reason: `Phải bắt đầu bằng tiếng "${expectedFirst}".`,
    };
  }

  const inDict =
    dictionarySet?.has(normalized) || customAcceptedSet?.has(normalized);

  if (!inDict) {
    return {
      ok: false,
      code: 'UNKNOWN_MEANING',
      normalized,
      reason: `"${normalized}" chưa có trong từ điển — hai bạn xác nhận có nghĩa hay từ chối?`,
    };
  }

  return { ok: true, normalized };
}