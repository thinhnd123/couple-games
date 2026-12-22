import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Delete } from 'lucide-react';
import words from '../data/wordleEn.json';

const MAX_ROWS = 6;
const WORD_LEN = 5;
const SEEN_KEY = 'couple-games:seen-wordle:v1';
const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function evaluateGuess(guess, target) {
  const res = Array(WORD_LEN).fill('absent');
  const remaining = {};

  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === target[i]) {
      res[i] = 'correct';
    } else {
      remaining[target[i]] = (remaining[target[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LEN; i++) {
    if (res[i] === 'correct') continue;
    if (remaining[guess[i]] > 0) {
      res[i] = 'present';
      remaining[guess[i]] -= 1;
    }
  }
  return res;
}

function pickNextWord() {
  try {
    const seen = new Set(JSON.parse(window.localStorage.getItem(SEEN_KEY) || '[]'));
    let pool = words.filter((w) => !seen.has(w));
    let nextSeen = [...seen];
    if (pool.length === 0) {
      pool = words;
      nextSeen = [];
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...nextSeen, chosen]));
    return chosen;
  } catch {
    return words[Math.floor(Math.random() * words.length)];
  }
}

export default function WordleCouple() {
  const [target, setTarget] = useState(pickNextWord);
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState('playing'); // playing | won | lost
  const [msg, setMsg] = useState('');

  const keyStates = useMemo(() => {
    const rank = { absent: 1, present: 2, correct: 3 };
    const map = {};
    for (const g of guesses) {
      const evals = evaluateGuess(g, target);
      for (let i = 0; i < WORD_LEN; i++) {
        const ch = g[i];
        const st = evals[i];
        if (!map[ch] || rank[st] > rank[map[ch]]) map[ch] = st;
      }
    }
    return map;
  }, [guesses, target]);

  const submitKey = (key) => {
    if (status !== 'playing') return;
    setMsg('');

    if (key === 'BACK') {
      setCurrent((c) => c.slice(0, -1));
      return;
    }
    if (key === 'ENTER') {
      if (current.length < WORD_LEN) {
        setMsg('Nhập đủ 5 chữ cái nhé!');
        return;
      }
      const next = [...guesses, current];
      setGuesses(next);
      setCurrent('');
      if (current === target) {
        setStatus('won');
        setMsg('Chuẩn luôn! Hai bạn giải mã thành công 🎉');
      } else if (next.length >= MAX_ROWS) {
        setStatus('lost');
        setMsg(`Hết lượt rồi — từ bí mật là ${target}`);
      }
      return;
    }
    if (current.length < WORD_LEN && /^[A-Z]$/.test(key)) {
      setCurrent((c) => c + key);
    }
  };

  const resetGame = () => {
    setTarget(pickNextWord());
    setGuesses([]);
    setCurrent('');
    setStatus('playing');
    setMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col p-5 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        <h2 className="font-bold text-love-dark">Giải Mã Chữ Cái</h2>
        <button onClick={resetGame} className="p-3 bg-white rounded-full shadow-sm text-love-dark">
          <RotateCcw size={20} />
        </button>
      </div>

      <div className="grid grid-rows-6 gap-2 my-auto">
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const word = guesses[r] ?? (r === guesses.length ? current : '');
          const evals = guesses[r] ? evaluateGuess(guesses[r], target) : [];
          return (
            <div key={r} className="grid grid-cols-5 gap-2">
              {Array.from({ length: WORD_LEN }).map((__, c) => {
                const ch = word[c] || '';
                const st = evals[c];
                const bg =
                  st === 'correct'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : st === 'present'
                    ? 'bg-amber-400 text-white border-amber-400'
                    : st === 'absent'
                    ? 'bg-slate-400 text-white border-slate-400'
                    : 'bg-white text-love-dark border-pink-200';
                return (
                  <div
                    key={c}
                    className={`h-12 rounded-xl border-2 font-extrabold text-xl flex items-center justify-center ${bg}`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {msg && <p className="text-center text-xs font-bold text-love-primary my-3">{msg}</p>}

      <div className="space-y-1.5 mt-4">
        {KEYBOARD_ROWS.map((row, i) => (
          <div key={i} className="flex justify-center gap-1">
            {row.map((key) => {
              const st = keyStates[key];
              const cls =
                st === 'correct'
                  ? 'bg-emerald-500 text-white'
                  : st === 'present'
                  ? 'bg-amber-400 text-white'
                  : st === 'absent'
                  ? 'bg-slate-300 text-white'
                  : 'bg-white text-love-dark';
              return (
                <button
                  key={key}
                  onClick={() => submitKey(key)}
                  className={`${key.length > 1 ? 'px-2.5 text-[11px]' : 'w-8 text-xs'} h-11 rounded-lg font-bold shadow-sm ${cls}`}
                >
                  {key === 'BACK' ? <Delete size={16} className="mx-auto" /> : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}