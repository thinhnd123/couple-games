import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Dices, RotateCcw } from 'lucide-react';
import cards from '../data/dateRoulette.json';

const MOODS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'cute', label: 'Cute' },
  { id: 'fun', label: 'Lầy lội' },
  { id: 'deep', label: 'Tình cảm' },
];

export default function DateRoulette() {
  const [mood, setMood] = useState('all');
  const [drawnIds, setDrawnIds] = useState([]);
  const [current, setCurrent] = useState(null);
  const [spinning, setSpinning] = useState(false);

  const pool = useMemo(() => {
    if (mood === 'all') return cards;
    return cards.filter((c) => c.mood === mood);
  }, [mood]);

  const drawCard = () => {
    setSpinning(true);
    setTimeout(() => {
      const seen = new Set(drawnIds);
      let candidates = pool.filter((c) => !seen.has(c.id));
      let nextDrawn = drawnIds;
      if (candidates.length === 0) {
        candidates = pool;
        nextDrawn = [];
      }
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrent(picked);
      setDrawnIds([...nextDrawn, picked.id]);
      setSpinning(false);
    }, 350);
  };

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="p-3 bg-white rounded-full shadow-sm text-love-dark hover:bg-pink-50">
          <ArrowLeft size={24} />
        </Link>
        <span className="bg-white px-3.5 py-2 rounded-full text-xs font-bold text-love-dark shadow-sm">
          Đã bốc: {drawnIds.length}/{pool.length}
        </span>
      </div>

      <div className="flex gap-2 justify-center mb-6">
        {MOODS.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMood(m.id);
              setCurrent(null);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
              mood === m.id
                ? 'bg-love-primary text-white border-love-primary'
                : 'bg-white text-love-dark border-pink-100'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full bg-white rounded-[2rem] p-7 shadow-xl border-4 border-pink-100 text-center min-h-[240px] flex flex-col items-center justify-center">
          {current ? (
            <>
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full mb-3">
                Thẻ thử thách
              </span>
              <h2 className="text-2xl font-bold text-love-dark mb-2">{current.title}</h2>
              <p className="text-sm text-gray-600">{current.detail}</p>
            </>
          ) : (
            <p className="text-gray-400 font-medium">Bấm bốc thăm để nhận nhiệm vụ hẹn hò!</p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={drawCard}
            disabled={spinning}
            className="inline-flex items-center gap-2 bg-love-primary text-white font-bold px-8 py-4 rounded-full shadow-lg active:scale-95"
          >
            <Dices size={20} /> {spinning ? 'Đang rút...' : 'Bốc thăm'}
          </button>
          <button
            onClick={() => {
              setDrawnIds([]);
              setCurrent(null);
            }}
            className="p-4 bg-white rounded-full border border-pink-100 text-love-dark"
            title="Làm mới bộ thẻ"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}