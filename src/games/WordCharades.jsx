import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, X, RotateCcw, Trophy, Loader2 } from 'lucide-react';
import { CHARADES_TOPICS, loadCharadesWords } from '../data/charades/index.js';

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function WordCharades() {
  const [gameState, setGameState] = useState('start'); // start | loading | playing | finished
  const [topicId, setTopicId] = useState('love');
  const [lang, setLang] = useState('vi'); // vi | en | zh
  const [words, setWords] = useState([]);
  const [seenIds, setSeenIds] = useState(() => new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (timeLeft <= 0) {
      setGameState('finished');
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const startGame = async () => {
    setErrorMsg('');
    setGameState('loading');
    try {
      const rawWords = await loadCharadesWords(topicId);
      // Ưu tiên từ chưa chơi; nếu hết sạch kho thì reset lại từ đầu
      let unseen = rawWords.filter((w) => !seenIds.has(w.id));
      if (unseen.length === 0) {
        unseen = rawWords;
        setSeenIds(new Set());
      }
      const deck = shuffleArray(unseen);
      setWords(deck);
      setScore(0);
      setCurrentIndex(0);
      setTimeLeft(60);
      setGameState('playing');
    } catch {
      setErrorMsg('Không tải được file từ vựng. Kiểm tra lại đường dẫn JSON nhé.');
      setGameState('start');
    }
  };

  const handleAnswer = (isCorrect) => {
    const current = words[currentIndex];
    if (current) {
      setSeenIds((prev) => {
        const next = new Set(prev);
        next.add(current.id);
        return next;
      });
    }
    if (isCorrect) setScore((s) => s + 1);

    if (currentIndex + 1 < words.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      setGameState('finished');
    }
  };

  const currentWord = words[currentIndex];
  console.log('lang:', lang, 'currentWord:', currentWord);

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-8">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        {gameState === 'playing' && (
          <div className="flex gap-3 font-bold">
            <span className="bg-white px-4 py-2 rounded-full shadow-sm text-love-primary">
              ⏱ {timeLeft}s
            </span>
            <span className="bg-love-primary text-white px-4 py-2 rounded-full shadow-sm">
              ⭐ {score}
            </span>
          </div>
        )}
      </div>

      {gameState === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl font-bold mb-2">Diễn Tả Từ</h2>
          <p className="text-gray-500 mb-6 px-4">
            Chọn chủ đề (mỗi gói ~1.000 từ) và ngôn ngữ rồi bắt đầu nhé!
          </p>

          {/* Chọn chủ đề */}
          <div className="w-full grid grid-cols-2 gap-2.5 mb-5">
            {CHARADES_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => setTopicId(topic.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  topicId === topic.id
                    ? 'bg-love-primary text-white border-love-primary shadow-md'
                    : 'bg-white text-love-dark border-pink-100 hover:bg-pink-50'
                }`}
              >
                <div className="font-bold text-sm">{topic.label}</div>
                <div className={`text-xs ${topicId === topic.id ? 'text-white/85' : 'text-gray-400'}`}>
                  {topic.countLabel}
                </div>
              </button>
            ))}
          </div>

          {/* Chọn ngôn ngữ */}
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

          {errorMsg && <p className="text-rose-500 text-sm font-semibold mb-4">{errorMsg}</p>}

          <button
            onClick={startGame}
            className="bg-love-primary text-white text-xl font-bold px-12 py-4 rounded-full shadow-lg shadow-pink-300 active:scale-95 transition-transform"
          >
            Bắt đầu ngay!
          </button>
        </div>
      )}

      {gameState === 'loading' && (
        <div className="flex-1 flex flex-col items-center justify-center text-love-primary gap-3">
          <Loader2 size={40} className="animate-spin" />
          <p className="font-bold">Đang tải kho từ vựng...</p>
        </div>
      )}

      {gameState === 'playing' && currentWord && (
        <div className="flex-1 flex flex-col justify-between pb-6">
          <div className="flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentWord.id}
                initial={{ scale: 0.8, opacity: 0, rotate: -3 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.8, opacity: 0, x: 50 }}
                transition={{ duration: 0.2 }}
                className="w-full bg-white rounded-[2.5rem] p-10 shadow-xl shadow-pink-100 text-center border-4 border-pink-100"
              >
                <span className="inline-block bg-pink-100 text-love-primary text-sm font-bold px-4 py-1 rounded-full mb-6">
                  {currentWord.category}
                </span>

                <h1 className="text-4xl font-bold text-love-dark leading-tight">
                  {currentWord[lang]}
                </h1>

                {lang === 'zh' && currentWord.pinyin && (
                  <p className="text-xl text-pink-400 font-semibold mt-3">
                    {currentWord.pinyin}
                  </p>
                )}

                {lang !== 'vi' && (
                  <p className="text-sm text-gray-400 mt-4">({currentWord.vi})</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <button
              onClick={() => handleAnswer(false)}
              className="bg-rose-100 text-rose-500 py-5 rounded-3xl flex flex-col items-center gap-1 font-bold active:scale-95 transition-transform"
            >
              <X size={32} /> Bỏ qua
            </button>
            <button
              onClick={() => handleAnswer(true)}
              className="bg-emerald-400 text-white py-5 rounded-3xl flex flex-col items-center gap-1 font-bold shadow-lg shadow-emerald-200 active:scale-95 transition-transform"
            >
              <Check size={32} /> Đúng rồi!
            </button>
          </div>
        </div>
      )}

      {gameState === 'finished' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="bg-amber-100 p-6 rounded-full text-amber-500 mb-6">
            <Trophy size={64} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Hết giờ rồi!</h2>
          <p className="text-xl text-love-primary font-bold mb-8">
            Hai bạn đoán đúng {score} từ 🎉
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setGameState('start')}
              className="bg-white text-love-dark text-base font-bold px-6 py-4 rounded-full shadow-sm border border-pink-100"
            >
              Đổi chủ đề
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