import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  RotateCcw,
  Trophy,
  Sparkles,
  Lightbulb,
  Trash2,
  Send,
  SkipForward,
} from 'lucide-react';
import { proverbsData, PROVERB_TOPICS } from '../data/proverbs';

const TOTAL_ROUNDS = 8;
const ROUND_TIME = 30;
const STORAGE_PREFIX = 'couple-games:seen-proverbs:v1';

const getStorageKey = (topic) => `${STORAGE_PREFIX}:${topic}`;

function readSeenIds(topic) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(topic));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSeenIds(topic, ids) {
  try {
    window.localStorage.setItem(
      getStorageKey(topic),
      JSON.stringify([...new Set(ids)])
    );
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

function clearSeenIds(topic) {
  try {
    window.localStorage.removeItem(getStorageKey(topic));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

const normalizeAnswer = (text = '') =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function buildQuestions(topic, seenIds) {
  const pool =
    topic === 'all'
      ? proverbsData
      : proverbsData.filter((item) => item.topic === topic);

  const source = pool.length >= 4 ? pool : proverbsData;
  const seenSet = new Set(seenIds);

  let unseen = source.filter((item) => !seenSet.has(item.id));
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
      proverbsData.filter((item) => item.id !== correct.id)
    ).slice(0, 3);
    return {
      correct,
      options: shuffleArray([correct, ...distractors]),
    };
  });

  const nextSeenIds = didReset
    ? targets.map((t) => t.id)
    : [...seenSet, ...targets.map((t) => t.id)];

  return { questions, nextSeenIds, didReset };
}

export default function GuessProverb() {
  const [gameState, setGameState] = useState('start'); // start | playing | finished
  const [topic, setTopic] = useState('all');
  const [mode, setMode] = useState('choice'); // choice | type
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);

  const [showHint, setShowHint] = useState(false);
  const [typedValue, setTypedValue] = useState('');
  const [result, setResult] = useState(null); // null | { status: 'correct' | 'wrong' | 'timeout', pickedId? }
  const [seenCount, setSeenCount] = useState(() => readSeenIds('all').length);
  const [resetNotice, setResetNotice] = useState(false);

  const topicPoolSize = useMemo(() => {
    if (topic === 'all') return proverbsData.length;
    return proverbsData.filter((item) => item.topic === topic).length;
  }, [topic]);

  useEffect(() => {
    setSeenCount(readSeenIds(topic).length);
    setResetNotice(false);
  }, [topic]);

  const currentQuestion = questions[currentIndex];

  const goNext = useCallback(() => {
    setResult(null);
    setShowHint(false);
    setTypedValue('');
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(ROUND_TIME);
    } else {
      setGameState('finished');
    }
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (gameState !== 'playing' || result !== null) return;
    if (timeLeft <= 0) {
      setResult({ status: 'timeout' });
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [gameState, result, timeLeft]);

  const startGame = () => {
    const existingSeen = readSeenIds(topic);
    const { questions: deck, nextSeenIds, didReset } = buildQuestions(
      topic,
      existingSeen
    );

    writeSeenIds(topic, nextSeenIds);
    setSeenCount(nextSeenIds.length);
    setResetNotice(didReset);

    setQuestions(deck);
    setCurrentIndex(0);
    setScore(0);
    setTimeLeft(ROUND_TIME);
    setShowHint(false);
    setTypedValue('');
    setResult(null);
    setGameState('playing');
  };

  const handleClearHistory = () => {
    clearSeenIds(topic);
    setSeenCount(0);
    setResetNotice(false);
  };

  const handleChoice = (option) => {
    if (result !== null || !currentQuestion) return;
    const isCorrect = option.id === currentQuestion.correct.id;
    if (isCorrect) setScore((s) => s + 1);
    setResult({
      status: isCorrect ? 'correct' : 'wrong',
      pickedId: option.id,
    });
  };

  const handleSubmitTyped = (e) => {
    e.preventDefault();
    if (result !== null || !currentQuestion || !typedValue.trim()) return;
    const isCorrect =
      normalizeAnswer(typedValue) ===
      normalizeAnswer(currentQuestion.correct.answer);
    if (isCorrect) setScore((s) => s + 1);
    setResult({ status: isCorrect ? 'correct' : 'wrong' });
  };

  const handleSkip = () => {
    if (result !== null) return;
    setResult({ status: 'timeout' });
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
          <div className="bg-purple-100 text-purple-500 p-4 rounded-3xl mb-4">
            <Sparkles size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Đuổi Hình Bắt Chữ</h2>
          <p className="text-gray-500 mb-5 px-2">
            Nhìn chuỗi emoji và đoán đúng câu ca dao, tục ngữ Việt Nam!
          </p>

          {/* Chủ đề */}
          <div className="w-full flex flex-wrap justify-center gap-2 mb-4">
            {PROVERB_TOPICS.map((item) => (
              <button
                key={item}
                onClick={() => setTopic(item)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all ${
                  topic === item
                    ? 'bg-love-primary text-white border-love-primary shadow-sm'
                    : 'bg-white text-love-dark border-pink-100 hover:bg-pink-50'
                }`}
              >
                {item === 'all' ? 'Tất cả' : item}
              </button>
            ))}
          </div>

          {/* Tiến độ chống lặp */}
          <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 mb-5">
            <span className="bg-white px-3.5 py-1.5 rounded-full border border-pink-100">
              Đã chơi: {Math.min(seenCount, topicPoolSize)}/{topicPoolSize} câu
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

          {/* Chế độ chơi */}
          <div className="flex gap-2 bg-white p-1.5 rounded-full shadow-sm mb-7">
            {[
              { id: 'choice', label: 'Trắc nghiệm' },
              { id: 'type', label: 'Tự gõ đáp án' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setMode(item.id)}
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all ${
                  mode === item.id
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
                  Đã chơi hết vòng — tự làm mới chủ đề này!
                </span>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.correct.id}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-[2rem] p-7 shadow-xl shadow-pink-100 border-4 border-pink-100 text-center"
              >
                <span className="inline-block bg-purple-100 text-purple-600 text-xs font-bold px-3.5 py-1 rounded-full mb-5">
                  {currentQuestion.correct.topic}
                </span>

                <div className="text-5xl leading-relaxed tracking-wider my-4 select-none">
                  {currentQuestion.correct.displayEmojis ||
                    currentQuestion.correct.emojis}
                </div>

                {showHint && (
                  <p className="text-xs text-amber-600 bg-amber-50 px-3.5 py-2 rounded-2xl mt-4 font-semibold">
                    💡 Gợi ý: {currentQuestion.correct.hint}
                  </p>
                )}

                {result === null && (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-love-primary hover:underline"
                  >
                    <Lightbulb size={15} /> {showHint ? 'Đang hiện gợi ý' : 'Xem gợi ý'}
                  </button>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Giải thích đáp án sau khi trả lời */}
            {result && (
              <motion.div
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`mt-4 p-4 rounded-2xl border-2 text-sm ${
                  result.status === 'correct'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <div className="font-bold text-base mb-1">
                  {result.status === 'correct'
                    ? 'Chính xác! 🎉'
                    : result.status === 'timeout'
                    ? 'Hết giờ / Bỏ qua!'
                    : 'Chưa đúng rồi!'}
                </div>
                <div className="font-bold text-love-dark">
                  Đáp án: {currentQuestion.correct.answer}
                </div>
                <p className="text-xs opacity-90 mt-1">
                  {currentQuestion.correct.meaning}
                </p>
                <button
                  onClick={goNext}
                  className="mt-3 w-full bg-love-primary text-white font-bold py-3 rounded-xl active:scale-[0.98] transition-transform"
                >
                  {currentIndex + 1 < questions.length
                    ? 'Câu tiếp theo'
                    : 'Xem kết quả'}
                </button>
              </motion.div>
            )}
          </div>

          {/* Khu vực trả lời */}
          {!result && mode === 'choice' && (
            <div className="grid grid-cols-1 gap-2.5 mt-5">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleChoice(opt)}
                  className="w-full py-3.5 px-4 rounded-2xl border-2 border-pink-100 bg-white text-love-dark font-bold text-base text-left hover:bg-pink-50 active:scale-[0.98] transition-all"
                >
                  {opt.answer}
                </button>
              ))}
            </div>
          )}

          {!result && mode === 'type' && (
            <form onSubmit={handleSubmitTyped} className="mt-5 space-y-2.5">
              <input
                type="text"
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value)}
                placeholder="Gõ câu ca dao, tục ngữ (không dấu cũng được)..."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-pink-200 bg-white text-love-dark font-semibold focus:outline-none focus:border-love-primary"
              />
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="col-span-1 py-3.5 rounded-2xl bg-rose-100 text-rose-500 font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-transform"
                >
                  <SkipForward size={18} /> Bỏ qua
                </button>
                <button
                  type="submit"
                  className="col-span-2 py-3.5 rounded-2xl bg-love-primary text-white font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-pink-200 active:scale-95 transition-transform"
                >
                  <Send size={18} /> Trả lời
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Finished screen */}
      {gameState === 'finished' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-amber-100 p-6 rounded-full text-amber-500 mb-6">
            <Trophy size={64} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Xong rồi!</h2>
          <p className="text-xl text-love-primary font-bold mb-8">
            Hai bạn đoán đúng {score}/{questions.length} câu 🎉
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