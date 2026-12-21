import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Globe2, Trash2 } from 'lucide-react';
import { flagsData, FLAG_REGIONS, getFlagUrl } from '../data/flags';

const TOTAL_ROUNDS = 10;
const ROUND_TIME = 15;
const STORAGE_PREFIX = 'couple-games:seen-flags:v1';

const getStorageKey = (region) => `${STORAGE_PREFIX}:${region}`;

function readSeenCodes(region) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(region));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSeenCodes(region, codes) {
  try {
    window.localStorage.setItem(
      getStorageKey(region),
      JSON.stringify([...new Set(codes)])
    );
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

function clearSeenCodes(region) {
  try {
    window.localStorage.removeItem(getStorageKey(region));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function buildQuestions(region, seenCodes) {
  const pool =
    region === 'all'
      ? flagsData
      : flagsData.filter((item) => item.region === region);

  const source = pool.length >= 4 ? pool : flagsData;
  const seenSet = new Set(seenCodes);

  // Ưu tiên cờ chưa chơi; nếu không đủ cho 1 ván thì reset lại lịch sử vùng đó
  let unseen = source.filter((item) => !seenSet.has(item.code));
  let didReset = false;

  if (unseen.length < Math.min(TOTAL_ROUNDS, source.length)) {
    unseen = source;
    didReset = true;
  }

  const targets = shuffleArray(unseen).slice(
    0,
    Math.min(TOTAL_ROUNDS, unseen.length)
  );

  const questions = targets.map((correct) => {
    const distractors = shuffleArray(
      flagsData.filter((item) => item.code !== correct.code)
    ).slice(0, 3);

    const options = shuffleArray([correct, ...distractors]);
    return { correct, options };
  });

  const nextSeenCodes = didReset
    ? targets.map((t) => t.code)
    : [...seenSet, ...targets.map((t) => t.code)];

  return { questions, nextSeenCodes, didReset };
}

export default function GuessFlag() {
  const [gameState, setGameState] = useState('start'); // start | playing | finished
  const [region, setRegion] = useState('all');
  const [lang, setLang] = useState('vi'); // vi | en | zh
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedCode, setSelectedCode] = useState(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [imgStage, setImgStage] = useState(0);

  const [seenCount, setSeenCount] = useState(() => readSeenCodes('all').length);
  const [resetNotice, setResetNotice] = useState(false);

  const regionPoolSize = useMemo(() => {
    if (region === 'all') return flagsData.length;
    return flagsData.filter((item) => item.region === region).length;
  }, [region]);

  useEffect(() => {
    setSeenCount(readSeenCodes(region).length);
    setResetNotice(false);
  }, [region]);

  const currentQuestion = questions[currentIndex];

  const goNext = useCallback(() => {
    setSelectedCode(null);
    setImgStage(0);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(ROUND_TIME);
    } else {
      setGameState('finished');
    }
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (gameState !== 'playing' || selectedCode !== null) return;
    if (timeLeft <= 0) {
      setStreak(0);
      setSelectedCode('TIMEOUT');
      const t = setTimeout(goNext, 900);
      return () => clearTimeout(t);
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [gameState, selectedCode, timeLeft, goNext]);

  const startGame = () => {
    const existingSeen = readSeenCodes(region);
    const { questions: deck, nextSeenCodes, didReset } = buildQuestions(
      region,
      existingSeen
    );

    writeSeenCodes(region, nextSeenCodes);
    setSeenCount(nextSeenCodes.length);
    setResetNotice(didReset);

    setQuestions(deck);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedCode(null);
    setImgStage(0);
    setTimeLeft(ROUND_TIME);
    setGameState('playing');
  };

  const handleClearHistory = () => {
    clearSeenCodes(region);
    setSeenCount(0);
    setResetNotice(false);
  };

  const handleSelect = (code) => {
    if (selectedCode !== null || !currentQuestion) return;
    setSelectedCode(code);

    const isCorrect = code === currentQuestion.correct.code;
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }

    setTimeout(goNext, 950);
  };

  const handleImgError = () => {
    setImgStage((prev) => Math.min(prev + 1, 3));
  };

  const getFlagSrcByStage = (code, stage) => {
    if (stage === 0) return getFlagUrl(code, 'w320');
    if (stage === 1) return getFlagUrl(code, 'w640');
    if (stage === 2) return `https://flagcdn.com/svg/${code}.svg`;
    return '';
  };

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50"
        >
          <ArrowLeft size={24} />
        </Link>

        {gameState === 'playing' && (
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="bg-white px-3.5 py-2 rounded-full shadow-sm text-love-primary">
              ⏱ {timeLeft}s
            </span>
            <span className="bg-white px-3.5 py-2 rounded-full shadow-sm text-love-dark">
              {currentIndex + 1}/{questions.length}
            </span>
            <span className="bg-love-primary text-white px-3.5 py-2 rounded-full shadow-sm">
              ⭐ {score}
            </span>
          </div>
        )}
      </div>

      {/* Start screen */}
      {gameState === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-amber-100 text-amber-500 p-4 rounded-3xl mb-4">
            <Globe2 size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Đoán Cờ Các Nước</h2>
          <p className="text-gray-500 mb-5 px-2">
            Kho 195 quốc gia & vùng lãnh thổ. Chọn châu lục và ngôn ngữ để bắt đầu!
          </p>

          <div className="w-full flex flex-wrap justify-center gap-2 mb-4">
            {FLAG_REGIONS.map((item) => (
              <button
                key={item}
                onClick={() => setRegion(item)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all ${
                  region === item
                    ? 'bg-love-primary text-white border-love-primary shadow-sm'
                    : 'bg-white text-love-dark border-pink-100 hover:bg-pink-50'
                }`}
              >
                {item === 'all' ? 'Tất cả' : item}
              </button>
            ))}
          </div>

          {/* Tiến độ chống lặp + nút xóa lịch sử */}
          <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 mb-5">
            <span className="bg-white px-3.5 py-1.5 rounded-full border border-pink-100">
              Đã chơi: {Math.min(seenCount, regionPoolSize)}/{regionPoolSize} cờ
            </span>
            {seenCount > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1 text-rose-500 hover:underline"
              >
                <Trash2 size={14} /> Xóa lịch sử
              </button>
            )}
          </div>

          <div className="flex gap-2 bg-white p-1.5 rounded-full shadow-sm mb-7">
            {[
              { id: 'vi', label: '🇻🇳 Việt' },
              { id: 'en', label: '🇬🇧 Anh' },
              { id: 'zh', label: '🇨🇳 Trung' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setLang(item.id)}
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all ${
                  lang === item.id
                    ? 'bg-love-primary text-white shadow-sm'
                    : 'text-gray-500 hover:bg-pink-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={startGame}
            className="bg-love-primary text-white text-xl font-bold px-12 py-4 rounded-full shadow-lg shadow-pink-300 active:scale-95 transition-transform"
          >
            Bắt đầu ngay!
          </button>
        </div>
      )}

      {/* Playing screen */}
      {gameState === 'playing' && currentQuestion && (
        <div className="flex-1 flex flex-col justify-between pb-4">
          <div>
            {resetNotice && currentIndex === 0 && (
              <div className="text-center mb-2">
                <span className="inline-block bg-pink-100 text-love-primary text-xs font-bold px-3.5 py-1 rounded-full">
                  Đã chơi hết vòng — tự làm mới lịch sử vùng này!
                </span>
              </div>
            )}

            {streak >= 2 && (
              <div className="text-center mb-3">
                <span className="inline-block bg-amber-100 text-amber-600 text-xs font-bold px-3.5 py-1 rounded-full">
                  🔥 Chuỗi đúng {streak} câu liên tiếp!
                </span>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.correct.code}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-[2rem] p-6 shadow-xl shadow-pink-100 border-4 border-pink-100 flex flex-col items-center"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400 mb-3">
                  {currentQuestion.correct.region}
                </span>

                {imgStage < 3 ? (
                  <img
                    src={getFlagSrcByStage(currentQuestion.correct.code, imgStage)}
                    alt={`Quốc kỳ ${currentQuestion.correct.vi}`}
                    onError={handleImgError}
                    className="w-64 h-40 object-cover rounded-2xl shadow-md border border-pink-50"
                  />
                ) : (
                  <div className="w-64 h-40 rounded-2xl bg-pink-50 border-2 border-dashed border-pink-200 flex flex-col items-center justify-center text-center px-4">
                    <span className="text-xs font-bold text-pink-400 mb-1">
                      Không tải được ảnh cờ
                    </span>
                    <span className="text-2xl font-bold text-love-dark">
                      {currentQuestion.correct.code.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      Gợi ý: {currentQuestion.correct.region}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 gap-3 mt-6">
            {currentQuestion.options.map((opt) => {
              const isCorrect = opt.code === currentQuestion.correct.code;
              const isPicked = opt.code === selectedCode;

              let btnStyle =
                'bg-white text-love-dark border-pink-100 hover:bg-pink-50';
              if (selectedCode !== null) {
                if (isCorrect) {
                  btnStyle =
                    'bg-emerald-400 text-white border-emerald-400 shadow-md shadow-emerald-200';
                } else if (isPicked) {
                  btnStyle = 'bg-rose-400 text-white border-rose-400';
                } else {
                  btnStyle = 'bg-white/60 text-gray-400 border-pink-50';
                }
              }

              return (
                <button
                  key={opt.code}
                  disabled={selectedCode !== null}
                  onClick={() => handleSelect(opt.code)}
                  className={`w-full py-4 px-5 rounded-2xl border-2 font-bold text-lg text-left flex items-center justify-between transition-all active:scale-[0.98] ${btnStyle}`}
                >
                  <span>{opt[lang]}</span>
                  {lang !== 'vi' && (
                    <span className="text-xs opacity-80 font-semibold">
                      {opt.vi}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Finished screen */}
      {gameState === 'finished' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-amber-100 p-6 rounded-full text-amber-500 mb-6">
            <Trophy size={64} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Hoàn thành!</h2>
          <p className="text-xl text-love-primary font-bold mb-8">
            Hai bạn đúng {score}/{questions.length} lá cờ 🎉
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setGameState('start')}
              className="bg-white text-love-dark text-base font-bold px-6 py-4 rounded-full shadow-sm border border-pink-100"
            >
              Đổi chế độ
            </button>
            <button
              onClick={startGame}
              className="flex items-center gap-2 bg-love-primary text-white text-base font-bold px-8 py-4 rounded-full shadow-lg shadow-pink-300 active:scale-95 transition-transform"
            >
              <RotateCcw size={20} /> Chơi lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
}