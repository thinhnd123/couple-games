import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  RotateCcw,
  Trophy,
  Brain,
  Lightbulb,
  Trash2,
  Loader2,
} from 'lucide-react';
import {
  loadTrivia,
  TRIVIA_TOPICS,
  TRIVIA_ORIGINS,
} from '../data/trivia';

const TOTAL_ROUNDS = 6;
const STEP_MS = 3500;
const MAX_CLUE_STEPS = 3; // 0: 3x, 1: 2x, 2: 1x
const STORAGE_PREFIX = 'couple-games:seen-trivia:v1';

const TOPIC_LABELS = {
  landmark: 'Địa danh',
  celebrity: 'Người nổi tiếng',
  movie: 'Phim ảnh',
  singer: 'Ca sĩ',
};

const getStorageKey = (topic, origin) => `${STORAGE_PREFIX}:${topic}:${origin}`;

function readSeenIds(topic, origin) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(topic, origin));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSeenIds(topic, origin, ids) {
  try {
    window.localStorage.setItem(
      getStorageKey(topic, origin),
      JSON.stringify([...new Set(ids)])
    );
  } catch {
    // Bỏ qua nếu bị chặn storage
  }
}

function clearSeenIds(topic, origin) {
  try {
    window.localStorage.removeItem(getStorageKey(topic, origin));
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

function getMultiplier(clueStep) {
  if (clueStep === 0) return 3;
  if (clueStep === 1) return 2;
  return 1;
}

export default function PixelReveal() {
  const [gameState, setGameState] = useState('start'); // start | loading | playing | finished
  const [topicFilter, setTopicFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState('all');
  const [pool, setPool] = useState([]);
  const [loadingPool, setLoadingPool] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [clueStep, setClueStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [resetNotice, setResetNotice] = useState(false);
  const [seenCount, setSeenCount] = useState(() => readSeenIds('all', 'all').length);

  useEffect(() => {
    let active = true;
    setLoadingPool(true);
    setErrorMsg('');

    loadTrivia(topicFilter)
      .then((data) => {
        if (active) setPool(data);
      })
      .catch(() => {
        if (active) setErrorMsg('Không tải được bộ câu hỏi chủ đề này.');
      })
      .finally(() => {
        if (active) setLoadingPool(false);
      });

    return () => {
      active = false;
    };
  }, [topicFilter]);

  const filteredPool = useMemo(() => {
    if (originFilter === 'all') return pool;
    return pool.filter((item) => item.origin === originFilter);
  }, [pool, originFilter]);

  useEffect(() => {
    setSeenCount(readSeenIds(topicFilter, originFilter).length);
    setResetNotice(false);
  }, [topicFilter, originFilter]);

  const current = deck[index];

  // Tự mở thêm gợi ý theo thời gian, giảm hệ số điểm dần (3x -> 2x -> 1x)
  useEffect(() => {
    if (gameState !== 'playing' || picked !== null) return;
    if (clueStep >= MAX_CLUE_STEPS - 1) return;

    const timer = setTimeout(() => {
      setClueStep((s) => Math.min(s + 1, MAX_CLUE_STEPS - 1));
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [gameState, picked, clueStep, index]);

  const startGame = async () => {
    setErrorMsg('');
    setGameState('loading');

    try {
      const latestPool = pool.length > 0 ? pool : await loadTrivia(topicFilter);
      if (pool.length === 0) setPool(latestPool);

      const byOrigin =
        originFilter === 'all'
          ? latestPool
          : latestPool.filter((item) => item.origin === originFilter);
      const source = byOrigin.length > 0 ? byOrigin : latestPool;

      if (source.length === 0) {
        setErrorMsg('Chưa có câu hỏi nào trong bộ lọc này.');
        setGameState('start');
        return;
      }

      const seen = new Set(readSeenIds(topicFilter, originFilter));
      let unseen = source.filter((item) => !seen.has(item.id));
      let didReset = false;

      if (unseen.length < Math.min(TOTAL_ROUNDS, source.length)) {
        unseen = source;
        didReset = true;
      }

      const pickedDeck = shuffle(unseen).slice(
        0,
        Math.min(TOTAL_ROUNDS, unseen.length)
      );
      const nextSeen = didReset
        ? pickedDeck.map((x) => x.id)
        : [...seen, ...pickedDeck.map((x) => x.id)];

      writeSeenIds(topicFilter, originFilter, nextSeen);
      setSeenCount(nextSeen.length);
      setResetNotice(didReset);

      setDeck(pickedDeck);
      setIndex(0);
      setClueStep(0);
      setScore(0);
      setPicked(null);
      setGameState('playing');
    } catch {
      setErrorMsg('Lỗi tải dữ liệu câu hỏi, vui lòng thử lại.');
      setGameState('start');
    }
  };

  const handleAnswer = (option) => {
    if (picked !== null || !current) return;
    setPicked(option);
    if (option === current.answer) {
      setScore((s) => s + getMultiplier(clueStep));
    }
  };

  const handleNext = () => {
    setPicked(null);
    setClueStep(0);
    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
    } else {
      setGameState('finished');
    }
  };

  const visibleClues = current ? current.clues.slice(0, clueStep + 1) : [];

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50"
        >
          <ArrowLeft size={24} />
        </Link>
        {gameState === 'playing' && (
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="bg-amber-100 text-amber-700 px-3 py-2 rounded-full">
              ⚡ {getMultiplier(clueStep)}x
            </span>
            <span className="bg-white px-3 py-2 rounded-full shadow-sm text-love-dark">
              {index + 1}/{deck.length}
            </span>
            <span className="bg-love-primary text-white px-3 py-2 rounded-full">
              ⭐ {score}
            </span>
          </div>
        )}
      </div>

      {gameState === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-sky-100 text-sky-600 p-4 rounded-3xl mb-4">
            <Brain size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Đố Vui Kiến Thức</h2>
          <p className="text-gray-500 mb-5">
            Địa danh, người nổi tiếng, phim ảnh & ca sĩ. Trả lời sớm ăn 3x sao!
          </p>

          <div className="flex flex-wrap justify-center gap-2 mb-3">
            {TRIVIA_TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTopicFilter(t.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border ${
                  topicFilter === t.id
                    ? 'bg-love-primary text-white border-love-primary'
                    : 'bg-white text-love-dark border-pink-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {TRIVIA_ORIGINS.map((o) => (
              <button
                key={o.id}
                onClick={() => setOriginFilter(o.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border ${
                  originFilter === o.id
                    ? 'bg-sky-500 text-white border-sky-500'
                    : 'bg-white text-love-dark border-pink-100'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 mb-6">
            <span className="bg-white px-3.5 py-1.5 rounded-full border border-pink-100">
              {loadingPool
                ? 'Đang tải...'
                : `Đã chơi: ${Math.min(seenCount, filteredPool.length)}/${filteredPool.length}`}
            </span>
            {seenCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearSeenIds(topicFilter, originFilter);
                  setSeenCount(0);
                }}
                className="inline-flex items-center gap-1 text-rose-500 hover:underline"
              >
                <Trash2 size={14} /> Xóa lịch sử
              </button>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-500 mb-4">{errorMsg}</p>
          )}

          <button
            onClick={startGame}
            disabled={loadingPool}
            className="bg-love-primary text-white text-xl font-bold px-12 py-4 rounded-full shadow-lg shadow-pink-300 active:scale-95 transition-transform disabled:opacity-60"
          >
            Bắt đầu ngay!
          </button>
        </div>
      )}

      {gameState === 'loading' && (
        <div className="flex-1 flex flex-col items-center justify-center text-love-primary gap-3">
          <Loader2 size={40} className="animate-spin" />
          <p className="font-bold">Đang tải câu hỏi...</p>
        </div>
      )}

      {gameState === 'playing' && current && (
        <div className="flex-1 flex flex-col justify-between pb-4">
          {resetNotice && index === 0 && (
            <div className="text-center mb-2">
              <span className="inline-block bg-pink-100 text-love-primary text-xs font-bold px-3.5 py-1 rounded-full">
                Đã chơi hết bộ lọc — tự làm mới!
              </span>
            </div>
          )}

          <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-pink-100 border-4 border-pink-100">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-xs font-bold text-love-primary bg-pink-50 px-3 py-1 rounded-full">
                {TOPIC_LABELS[current.topic] || current.topic}
              </span>
              <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                {current.origin === 'vn' ? '🇻🇳 Việt Nam' : '🌍 Quốc tế'}
              </span>
            </div>

            <h3 className="text-xl font-bold text-love-dark text-center leading-snug mb-4">
              {current.question}
            </h3>

            <div className="space-y-2">
              {visibleClues.map((clue, i) => (
                <p
                  key={i}
                  className="text-xs font-semibold text-amber-800 bg-amber-50 px-3.5 py-2.5 rounded-xl"
                >
                  💡 Manh mối {i + 1}: {clue}
                </p>
              ))}
            </div>

            {picked === null && clueStep < MAX_CLUE_STEPS - 1 && (
              <div className="text-center mt-3">
                <button
                  type="button"
                  onClick={() =>
                    setClueStep((s) => Math.min(s + 1, MAX_CLUE_STEPS - 1))
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-love-primary hover:underline"
                >
                  <Lightbulb size={14} /> Mở thêm manh mối (giảm hệ số)
                </button>
              </div>
            )}

            {picked !== null && current.funFact && (
              <p className="mt-4 text-xs text-emerald-800 bg-emerald-50 px-3.5 py-2.5 rounded-xl font-medium">
                ✨ {current.funFact}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 mt-5">
            {current.options.map((opt) => {
              const isCorrect = opt === current.answer;
              const isPicked = opt === picked;
              let style = 'bg-white text-love-dark border-pink-100 hover:bg-pink-50';
              if (picked !== null) {
                if (isCorrect) style = 'bg-emerald-400 text-white border-emerald-400';
                else if (isPicked) style = 'bg-rose-400 text-white border-rose-400';
                else style = 'bg-white/60 text-gray-400 border-pink-50';
              }
              return (
                <button
                  key={opt}
                  disabled={picked !== null}
                  onClick={() => handleAnswer(opt)}
                  className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-left transition-all ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <button
              onClick={handleNext}
              className="mt-4 w-full py-3.5 rounded-2xl bg-love-primary text-white font-bold shadow-md"
            >
              {index + 1 < deck.length ? 'Câu tiếp theo' : 'Xem kết quả'}
            </button>
          )}
        </div>
      )}

      {gameState === 'finished' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-amber-100 p-6 rounded-full text-amber-500 mb-6">
            <Trophy size={64} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Xuất sắc!</h2>
          <p className="text-xl text-love-primary font-bold mb-8">
            Tổng điểm: {score} sao ⭐
          </p>
          <button
            onClick={startGame}
            className="flex items-center gap-2 bg-love-primary text-white text-lg font-bold px-8 py-4 rounded-full shadow-lg"
          >
            <RotateCcw size={20} /> Chơi lại
          </button>
        </div>
      )}
    </div>
  );
}