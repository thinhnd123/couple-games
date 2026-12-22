import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, HeartHandshake, Eye, RotateCcw, Trash2 } from 'lucide-react';
import questions from '../data/coupleSync.json';

const SEEN_KEY = 'couple-games:seen-sync:v1';
const TOTAL_ROUNDS = 4;

function readSeen() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeSeen(ids) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // Bỏ qua nếu bị chặn storage
  }
}

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function CoupleSync() {
  const [phase, setPhase] = useState('start'); // start | pickA | pickB | reveal | finished
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [pickA, setPickA] = useState(null);
  const [pickB, setPickB] = useState(null);
  const [matched, setMatched] = useState(0);
  const [seenIds, setSeenIds] = useState(readSeen);

  const current = deck[index];

  const startSession = () => {
    const seen = new Set(seenIds);
    let pool = questions.filter((q) => !seen.has(q.id));
    let nextSeen = seenIds;

    if (pool.length < Math.min(TOTAL_ROUNDS, questions.length)) {
      pool = questions;
      nextSeen = [];
    }

    const picked = shuffle(pool).slice(0, Math.min(TOTAL_ROUNDS, pool.length));
    const updatedSeen = [...nextSeen, ...picked.map((x) => x.id)];
    writeSeen(updatedSeen);
    setSeenIds(updatedSeen);

    setDeck(picked);
    setIndex(0);
    setPickA(null);
    setPickB(null);
    setMatched(0);
    setPhase('pickA');
  };

  const selectForA = (opt) => {
    setPickA(opt);
    setPhase('pickB');
  };

  const selectForB = (opt) => {
    setPickB(opt);
    if (opt === pickA) setMatched((m) => m + 1);
    setPhase('reveal');
  };

  const nextQuestion = () => {
    setPickA(null);
    setPickB(null);
    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
      setPhase('pickA');
    } else {
      setPhase('finished');
    }
  };

  const syncPercent = useMemo(() => {
    if (!deck.length) return 0;
    return Math.round((matched / deck.length) * 100);
  }, [matched, deck.length]);

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        {phase !== 'start' && phase !== 'finished' && (
          <span className="bg-white px-3.5 py-2 rounded-full shadow-sm text-xs font-bold text-love-dark">
            Câu {index + 1}/{deck.length} • Hợp ý {matched}
          </span>
        )}
      </div>

      {phase === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-rose-100 text-rose-500 p-4 rounded-3xl mb-4">
            <HeartHandshake size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Ai Hiểu Nhau Hơn</h2>
          <p className="text-gray-500 mb-5">
            Hai người chọn đáp án về nhau rồi lật bài đồng loạt.
          </p>
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-6">
            <span>Đã hỏi: {seenIds.length}/{questions.length}</span>
            {seenIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  window.localStorage.removeItem(SEEN_KEY);
                  setSeenIds([]);
                }}
                className="inline-flex items-center gap-1 text-rose-500 font-bold hover:underline"
              >
                <Trash2 size={14} /> Xóa lịch sử
              </button>
            )}
          </div>
          <button
            onClick={startSession}
            className="bg-love-primary text-white text-xl font-bold px-10 py-4 rounded-full shadow-lg"
          >
            Bắt đầu!
          </button>
        </div>
      )}

      {current && (phase === 'pickA' || phase === 'pickB') && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border-4 border-pink-100 text-center">
            <span className="text-xs font-bold text-love-primary bg-pink-50 px-3 py-1 rounded-full">
              {phase === 'pickA' ? 'Lượt Người A đoán' : 'Lượt Người B khóa đáp án'}
            </span>
            <h3 className="text-xl font-bold text-love-dark mt-4">{current.question}</h3>
            <p className="text-xs text-gray-400 mt-2">
              {phase === 'pickB' ? 'Che màn hình khi đưa máy cho Người B nhé!' : 'Chọn đáp án bạn nghĩ đối phương sẽ chọn'}
            </p>
          </div>
          <div className="space-y-2.5 mt-5">
            {current.options.map((opt) => (
              <button
                key={opt}
                onClick={() => (phase === 'pickA' ? selectForA(opt) : selectForB(opt))}
                className="w-full py-3.5 px-4 rounded-2xl bg-white border-2 border-pink-100 font-bold text-left text-love-dark hover:bg-pink-50"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {current && phase === 'reveal' && (
        <div className="flex-1 flex flex-col justify-center text-center">
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border-4 border-pink-100 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
              <Eye size={14} /> Đã lật bài
            </div>
            <h3 className="text-lg font-bold text-love-dark">{current.question}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-pink-50 p-3.5 rounded-2xl">
                <p className="text-xs text-pink-400 font-bold">Người A</p>
                <p className="font-bold text-love-dark mt-1">{pickA}</p>
              </div>
              <div className="bg-sky-50 p-3.5 rounded-2xl">
                <p className="text-xs text-sky-500 font-bold">Người B</p>
                <p className="font-bold text-love-dark mt-1">{pickB}</p>
              </div>
            </div>
            <p className={`text-sm font-bold ${pickA === pickB ? 'text-emerald-600' : 'text-amber-600'}`}>
              {pickA === pickB ? '💖 Tâm đầu ý hợp! +1 điểm' : '😅 Lệch sóng nhẹ, giải thích đi nào!'}
            </p>
          </div>
          <button
            onClick={nextQuestion}
            className="mt-6 w-full py-4 rounded-2xl bg-love-primary text-white font-bold shadow-md"
          >
            {index + 1 < deck.length ? 'Câu tiếp theo' : 'Xem tổng kết'}
          </button>
        </div>
      )}

      {phase === 'finished' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl font-bold mb-2">Độ ăn ý: {syncPercent}%</h2>
          <p className="text-gray-500 mb-8">Khớp {matched}/{deck.length} câu hỏi.</p>
          <button
            onClick={startSession}
            className="inline-flex items-center gap-2 bg-love-primary text-white font-bold px-8 py-4 rounded-full shadow-lg"
          >
            <RotateCcw size={20} /> Chơi lại
          </button>
        </div>
      )}
    </div>
  );
}