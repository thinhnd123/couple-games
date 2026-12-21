import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Send, RotateCcw, Users, Bot, Flame } from 'lucide-react';
import {
  STARTER_WORDS_VI,
  BOT_DICT_VI,
  tokenizeVi,
  validateChainWord,
} from '../data/wordChainVi';

const BEST_KEY = 'couple-games:word-chain-vi-best:v1';

function readBestStreak() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0);
  } catch {
    return 0;
  }
}

export default function WordChain() {
  const [mode, setMode] = useState('couple'); // couple | bot
  const [turn, setTurn] = useState('A'); // A | B | Bot
  const [history, setHistory] = useState(() => [
    { speaker: 'Khởi đầu', word: STARTER_WORDS_VI[0] },
  ]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(readBestStreak);

  const lastWord = history[history.length - 1]?.word || STARTER_WORDS_VI[0];
  const lastSyllable = tokenizeVi(lastWord).slice(-1)[0] || '';
  const usedSet = new Set(history.map((h) => h.word));

  useEffect(() => {
    if (mode !== 'bot' || turn !== 'Bot') return;
    const timer = setTimeout(() => {
      const candidate = BOT_DICT_VI.find(
        (w) => validateChainWord(w, lastWord, usedSet).ok
      );
      if (candidate) {
        setHistory((prev) => [...prev, { speaker: 'Bot', word: candidate }]);
        setTurn('A');
        setError('');
      } else {
        setError('Bot hết từ rồi, bạn thắng ván này! 🎉');
        setTurn('A');
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [mode, turn, lastWord, usedSet]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'bot' && turn === 'Bot') return;

    const check = validateChainWord(input, lastWord, usedSet);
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

    if (mode === 'couple') {
      setTurn((t) => (t === 'A' ? 'B' : 'A'));
    } else {
      setTurn('Bot');
    }
  };

  const resetGame = () => {
    const start =
      STARTER_WORDS_VI[Math.floor(Math.random() * STARTER_WORDS_VI.length)];
    setHistory([{ speaker: 'Khởi đầu', word: start }]);
    setTurn('A');
    setInput('');
    setError('');
    setStreak(0);
  };

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-5">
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

      <div className="flex gap-2 bg-white p-1.5 rounded-full shadow-sm mb-4">
        <button
          type="button"
          onClick={() => {
            setMode('couple');
            resetGame();
          }}
          className={`flex-1 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'couple' ? 'bg-love-primary text-white' : 'text-gray-500'
          }`}
        >
          <Users size={15} /> Hai người
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('bot');
            resetGame();
          }}
          className={`flex-1 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'bot' ? 'bg-love-primary text-white' : 'text-gray-500'
          }`}
        >
          <Bot size={15} /> Đấu Bot
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-pink-100 border-4 border-pink-100 text-center mb-4">
        <p className="text-xs font-bold text-pink-400 uppercase mb-1">
          {mode === 'couple' ? `Lượt của Người ${turn}` : turn === 'Bot' ? 'Bot đang nghĩ...' : 'Lượt của bạn'}
        </p>
        <div className="text-3xl font-bold text-love-dark">{lastWord}</div>
        <p className="text-xs text-gray-500 mt-2">
          Nối tiếp bằng tiếng: <span className="font-bold text-love-primary">"{lastSyllable}"</span>
        </p>
      </div>

      <div className="flex-1 bg-white/80 rounded-2xl p-3 border border-pink-100 overflow-y-auto max-h-60 space-y-2 mb-4">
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
          onClick={resetGame}
          className="px-3.5 rounded-2xl bg-white border border-pink-200 text-love-dark hover:bg-pink-50"
          title="Ván mới"
        >
          <RotateCcw size={20} />
        </button>
      </form>
    </div>
  );
}