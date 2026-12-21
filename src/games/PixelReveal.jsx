import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Trophy, ScanSearch, Lightbulb, Trash2 } from 'lucide-react';
import { pixelItems, PIXEL_TYPES, PIXEL_ORIGINS } from '../data/pixelReveal';

const TOTAL_ROUNDS = 6;
const PIXEL_STEPS = [36, 24, 16, 10, 5, 1];
const STORAGE_PREFIX = 'couple-games:seen-pixel:v1';

const getStorageKey = (type, origin) => `${STORAGE_PREFIX}:${type}:${origin}`;

function readSeenIds(type, origin) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(type, origin));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSeenIds(type, origin, ids) {
  try {
    window.localStorage.setItem(
      getStorageKey(type, origin),
      JSON.stringify([...new Set(ids)])
    );
  } catch {
    // Bỏ qua nếu bị chặn storage
  }
}

function clearSeenIds(type, origin) {
  try {
    window.localStorage.removeItem(getStorageKey(type, origin));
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

function getMultiplier(stepIndex) {
  if (stepIndex <= 1) return 3;
  if (stepIndex <= 3) return 2;
  return 1;
}

export default function PixelReveal() {
  const [gameState, setGameState] = useState('start'); // start | playing | finished
  const [typeFilter, setTypeFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState('all');
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [picked, setPicked] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [seenCount, setSeenCount] = useState(() => readSeenIds('all', 'all').length);

  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const filteredPool = useMemo(() => {
    return pixelItems.filter((item) => {
      const okType = typeFilter === 'all' || item.type === typeFilter;
      const okOrigin = originFilter === 'all' || item.origin === originFilter;
      return okType && okOrigin;
    });
  }, [typeFilter, originFilter]);

  useEffect(() => {
    setSeenCount(readSeenIds(typeFilter, originFilter).length);
  }, [typeFilter, originFilter]);

  const current = deck[index];

  const drawPixelated = useCallback((pixelSize) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    if (pixelSize <= 1) {
      ctx.imageSmoothingEnabled = true;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      return;
    }

    const scaledW = Math.max(1, Math.floor(w / pixelSize));
    const scaledH = Math.max(1, Math.floor(h / pixelSize));

    const off = document.createElement('canvas');
    off.width = scaledW;
    off.height = scaledH;
    const offCtx = off.getContext('2d');
    offCtx.drawImage(img, 0, 0, scaledW, scaledH);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(off, 0, 0, scaledW, scaledH, 0, 0, w, h);
  }, []);

  useEffect(() => {
    if (gameState !== 'playing' || !current) return;
    setImgFailed(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = current.image;
    img.onload = () => {
      imgRef.current = img;
      drawPixelated(picked ? 1 : PIXEL_STEPS[stepIndex]);
    };
    img.onerror = () => {
      setImgFailed(true);
    };
  }, [gameState, current, drawPixelated, picked, stepIndex]);

  useEffect(() => {
    if (gameState !== 'playing' || picked !== null || imgFailed) return;
    if (stepIndex >= PIXEL_STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setStepIndex((s) => Math.min(s + 1, PIXEL_STEPS.length - 1));
    }, 1500);
    return () => clearTimeout(timer);
  }, [gameState, picked, imgFailed, stepIndex]);

  const startGame = () => {
    const source = filteredPool.length > 0 ? filteredPool : pixelItems;
    const seen = new Set(readSeenIds(typeFilter, originFilter));
    let unseen = source.filter((item) => !seen.has(item.id));
    let didReset = false;

    if (unseen.length < Math.min(TOTAL_ROUNDS, source.length)) {
      unseen = source;
      didReset = true;
    }

    const pickedDeck = shuffle(unseen).slice(0, Math.min(TOTAL_ROUNDS, unseen.length));
    const nextSeen = didReset
      ? pickedDeck.map((x) => x.id)
      : [...seen, ...pickedDeck.map((x) => x.id)];

    writeSeenIds(typeFilter, originFilter, nextSeen);
    setSeenCount(nextSeen.length);

    setDeck(pickedDeck);
    setIndex(0);
    setStepIndex(0);
    setScore(0);
    setShowHint(false);
    setPicked(null);
    setGameState('playing');
  };

  const handleAnswer = (option) => {
    if (picked !== null || !current) return;
    setPicked(option);
    if (option === current.name) {
      setScore((s) => s + getMultiplier(stepIndex));
    }
  };

  const handleNext = () => {
    setPicked(null);
    setShowHint(false);
    setStepIndex(0);
    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
    } else {
      setGameState('finished');
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        {gameState === 'playing' && (
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="bg-amber-100 text-amber-700 px-3 py-2 rounded-full">
              ⚡ {getMultiplier(stepIndex)}x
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
            <ScanSearch size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Pixel Reveal</h2>
          <p className="text-gray-500 mb-5">
            Ảnh vỡ ô vuông sẽ nét dần. Đoán càng sớm điểm càng cao!
          </p>

          <div className="flex flex-wrap justify-center gap-2 mb-3">
            {PIXEL_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTypeFilter(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border ${
                  typeFilter === t.id
                    ? 'bg-love-primary text-white border-love-primary'
                    : 'bg-white text-love-dark border-pink-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {PIXEL_ORIGINS.map((o) => (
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
              Đã chơi: {Math.min(seenCount, filteredPool.length)}/{filteredPool.length}
            </span>
            {seenCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearSeenIds(typeFilter, originFilter);
                  setSeenCount(0);
                }}
                className="inline-flex items-center gap-1 text-rose-500 hover:underline"
              >
                <Trash2 size={14} /> Xóa lịch sử
              </button>
            )}
          </div>

          <button
            onClick={startGame}
            className="bg-love-primary text-white text-xl font-bold px-12 py-4 rounded-full shadow-lg shadow-pink-300 active:scale-95 transition-transform"
          >
            Bắt đầu ngay!
          </button>
        </div>
      )}

      {gameState === 'playing' && current && (
        <div className="flex-1 flex flex-col justify-between pb-4">
          <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-pink-100 border-4 border-pink-100 text-center">
            <span className="inline-block text-xs font-bold text-love-primary bg-pink-50 px-3 py-1 rounded-full mb-3">
              {current.type === 'landmark' ? 'Địa danh' : 'Nhân vật'} •{' '}
              {current.origin === 'vn' ? 'Việt Nam' : 'Quốc tế'}
            </span>

            {!imgFailed ? (
              <canvas
                ref={canvasRef}
                width={320}
                height={220}
                className="w-full h-56 object-cover rounded-2xl bg-pink-50 mx-auto"
              />
            ) : (
              <div className="w-full h-56 rounded-2xl bg-pink-50 flex flex-col items-center justify-center p-4">
                <p className="text-sm font-bold text-love-dark mb-1">Ảnh đang lỗi tải</p>
                <p className="text-xs text-gray-500">{current.hint}</p>
              </div>
            )}

            {showHint && (
              <p className="mt-3 text-xs font-semibold text-amber-700 bg-amber-50 p-2.5 rounded-xl">
                💡 {current.hint}
              </p>
            )}

            {picked === null && (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-love-primary hover:underline"
              >
                <Lightbulb size={14} /> Xem gợi ý
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 mt-5">
            {current.options.map((opt) => {
              const isCorrect = opt === current.name;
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