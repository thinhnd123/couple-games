import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  RotateCcw,
  Users,
  Bot,
  Flame,
  Copy,
  Check,
  Skull,
} from 'lucide-react';
import {
  CHAIN_LENGTH_MODES,
  STARTER_BY_MODE,
  tokenizeVi,
} from '../data/wordChainVi';

const BEST_KEY = 'couple-games:word-chain-vi-best:v3';

const BOT_CANDIDATES = [
  'yêu thương', 'thương nhớ', 'nhớ nhà', 'nhà cửa', 'cửa sổ',
  'xuân thì', 'thì thầm', 'phê pha', 'pha chế', 'xanh biếc',
  'sữa tươi', 'nhà có khách', 'yêu thương nhau', 'đêm trăng sáng',
];

function validateChainLight(candidate, previousWord, usedSet, lengthMode) {
  const parts = tokenizeVi(candidate);
  const modeCfg =
    CHAIN_LENGTH_MODES.find((m) => m.id === lengthMode) || CHAIN_LENGTH_MODES[0];

  if (parts.length < modeCfg.min || parts.length > modeCfg.max) {
    return {
      ok: false,
      reason:
        modeCfg.min === modeCfg.max
          ? `Cần đúng ${modeCfg.min} tiếng.`
          : `Cần từ ${modeCfg.min} đến ${modeCfg.max} tiếng.`,
    };
  }

  const normalized = parts.join(' ');
  if (usedSet.has(normalized)) {
    return { ok: false, reason: 'Từ này đã dùng trong ván rồi.' };
  }

  const prevParts = tokenizeVi(previousWord);
  const expectedFirst = prevParts[prevParts.length - 1];
  if (parts[0] !== expectedFirst) {
    return { ok: false, reason: `Phải bắt đầu bằng "${expectedFirst}".` };
  }

  return { ok: true, normalized };
}

export default function WordChain() {
  const [lengthMode, setLengthMode] = useState('2');
  const [mode, setMode] = useState('couple');
  const [turn, setTurn] = useState('A');
  const [history, setHistory] = useState(() => [
    { speaker: 'Khởi đầu', word: STARTER_BY_MODE['2'][0] },
  ]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [streak, setStreak] = useState(0);
  const [losses, setLosses] = useState({ A: 0, B: 0, Bot: 0 });
  const [bestStreak, setBestStreak] = useState(() => {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const lastWord = history[history.length - 1]?.word || STARTER_BY_MODE['2'][0];
  const lastSyllable = tokenizeVi(lastWord).slice(-1)[0] || '';
  const usedSet = new Set(history.map((h) => h.word));

  const resetRound = (nextLength = lengthMode, nextMode = mode) => {
    const starters = STARTER_BY_MODE[nextLength] || STARTER_BY_MODE['2'];
    const start = starters[Math.floor(Math.random() * starters.length)];
    setHistory([{ speaker: 'Khởi đầu', word: start }]);
    setTurn('A');
    setInput('');
    setError('');
    setStreak(0);
    setLengthMode(nextLength);
    setMode(nextMode);
  };

  useEffect(() => {
    if (mode !== 'bot' || turn !== 'Bot') return;
    const timer = setTimeout(() => {
      const candidate = BOT_CANDIDATES.find(
        (w) => validateChainLight(w, lastWord, usedSet, lengthMode).ok
      );
      if (candidate) {
        setHistory((prev) => [...prev, { speaker: 'Bot', word: candidate }]);
        setTurn('A');
        setError('');
      } else {
        setLosses((prev) => ({ ...prev, Bot: prev.Bot + 1 }));
        setError('Bot hết từ — xử thua Bot vòng này! 🎉');
        resetRound(lengthMode, mode);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [mode, turn, lastWord, usedSet, lengthMode]);

  const handleCopyWord = async () => {
    const target = (input.trim() || lastWord).trim();
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setError('Trình duyệt chặn copy tự động, hãy bôi đen từ để sao chép.');
    }
  };

  const handleForfeitTurn = () => {
    const loser = mode === 'couple' ? turn : 'A';
    setLosses((prev) => ({ ...prev, [loser]: (prev[loser] || 0) + 1 }));
    setStreak(0);
    setError(
      mode === 'couple'
        ? `Xử thua vòng này cho Người ${loser}! Bắt đầu chuỗi mới.`
        : 'Xử thua vòng này! Bắt đầu chuỗi mới.'
    );
    const starters = STARTER_BY_MODE[lengthMode] || STARTER_BY_MODE['2'];
    const start = starters[Math.floor(Math.random() * starters.length)];
    setHistory([{ speaker: 'Khởi đầu', word: start }]);
    setTurn('A');
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'bot' && turn === 'Bot') return;

    const check = validateChainLight(input, lastWord, usedSet, lengthMode);
    if (!check.ok) {
      setError(check.reason);
      return;
    }

    const nextStreak = streak + 1;
    setStreak(nextStreak);
    if (nextStreak > bestStreak) {
      setBestStreak(nextStreak);
      try {
        window.localStorage.setItem(BEST_KEY, String(nextStreak));
      } catch {
        // Bỏ qua nếu bị chặn storage
      }
    }

    const speakerLabel = mode === 'couple' ? `Người ${turn}` : 'Bạn';
    setHistory((prev) => [...prev, { speaker: speakerLabel, word: check.normalized }]);
    setInput('');
    setError('');
    setTurn(mode === 'couple' ? (turn === 'A' ? 'B' : 'A') : 'Bot');
  };

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="bg-amber-100 text-amber-700 px-3 py-2 rounded-full inline-flex items-center gap-1">
            <Flame size={14} /> Chuỗi {streak}
          </span>
          <span className="bg-white px-3 py-2 rounded-full border border-pink-100 text-love-dark">
            Kỷ lục: {bestStreak}
          </span>
        </div>
      </div>

      {/* Chọn độ dài */}
      <div className="flex gap-1.5 bg-white p-1 rounded-full shadow-sm mb-3">
        {CHAIN_LENGTH_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => resetRound(m.id, mode)}
            className={`flex-1 py-1.5 rounded-full text-xs font-bold ${
              lengthMode === m.id ? 'bg-purple-500 text-white' : 'text-gray-500'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Chế độ chơi */}
      <div className="flex gap-2 bg-white p-1.5 rounded-full shadow-sm mb-4">
        <button
          type="button"
          onClick={() => resetRound(lengthMode, 'couple')}
          className={`flex-1 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'couple' ? 'bg-love-primary text-white' : 'text-gray-500'
          }`}
        >
          <Users size={15} /> Hai người
        </button>
        <button
          type="button"
          onClick={() => resetRound(lengthMode, 'bot')}
          className={`flex-1 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'bot' ? 'bg-love-primary text-white' : 'text-gray-500'
          }`}
        >
          <Bot size={15} /> Đấu Bot
        </button>
      </div>

      {/* Thẻ từ hiện tại + nút kiểm tra copy & xử thua */}
      <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-pink-100 border-4 border-pink-100 text-center mb-3">
        <p className="text-xs font-bold text-pink-400 uppercase mb-1">
          {mode === 'couple' ? `Lượt của Người ${turn}` : turn === 'Bot' ? 'Bot đang nghĩ...' : 'Lượt của bạn'}
        </p>
        <div className="text-3xl font-bold text-love-dark">{lastWord}</div>
        <p className="text-xs text-gray-500 mt-1.5">
          Nối bằng: <span className="font-bold text-love-primary">"{lastSyllable}"</span>
        </p>

        <div className="flex items-center justify-center gap-2 mt-4">
          <button
            type="button"
            onClick={handleCopyWord}
            className="px-3.5 py-2 rounded-xl bg-pink-50 text-love-dark text-xs font-bold inline-flex items-center gap-1.5 hover:bg-pink-100"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Đã copy từ' : 'Copy kiểm tra từ'}
          </button>
          <button
            type="button"
            onClick={handleForfeitTurn}
            className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-100"
          >
            <Skull size={14} /> Xử thua vòng
          </button>
        </div>

        <p className="text-[11px] text-gray-400 mt-2.5">
          Thua vòng — {mode === 'couple' ? `A: ${losses.A} • B: ${losses.B}` : `Bạn: ${losses.A} • Bot: ${losses.Bot}`}
        </p>
      </div>

      {/* Lịch sử */}
      <div className="flex-1 bg-white/80 rounded-2xl p-3 border border-pink-100 overflow-y-auto max-h-48 space-y-2 mb-3">
        {history.slice().reverse().map((item, idx) => (
          <div
            key={`${item.word}-${idx}`}
            className="flex items-center justify-between text-sm bg-white px-3.5 py-2 rounded-xl border border-pink-50"
          >
            <span className="text-xs font-bold text-pink-400">{item.speaker}</span>
            <span className="font-bold text-love-dark">{item.word}</span>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-xs font-semibold text-rose-500 mb-2 text-center">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          disabled={mode === 'bot' && turn === 'Bot'}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Nhập từ bắt đầu bằng "${lastSyllable}"...`}
          className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-pink-200 bg-white font-semibold focus:outline-none focus:border-love-primary"
        />
        <button
          type="submit"
          disabled={mode === 'bot' && turn === 'Bot'}
          className="px-4 rounded-2xl bg-love-primary text-white font-bold shadow-md active:scale-95"
        >
          <Send size={20} />
        </button>
        <button
          type="button"
          onClick={() => resetRound(lengthMode, mode)}
          className="px-3.5 rounded-2xl bg-white border border-pink-200 text-love-dark hover:bg-pink-50"
          title="Ván mới"
        >
          <RotateCcw size={20} />
        </button>
      </form>
    </div>
  );
}