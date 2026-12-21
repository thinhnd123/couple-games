import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flag,
  MessageCircleHeart,
  Sparkles,
  Heart,
  ScanSearch,
  Link2,
} from 'lucide-react';

const games = [
  {
    id: 'charades',
    title: 'Diễn Tả Từ',
    desc: 'Một người diễn, một người đoán như filter TikTok!',
    icon: <MessageCircleHeart size={32} />,
    color: 'from-pink-400 to-rose-400',
    path: '/game/charades',
  },
  {
    id: 'flag',
    title: 'Đoán Cờ Các Nước',
    desc: 'Thử thách kiến thức địa lý của hai đứa',
    icon: <Flag size={32} />,
    color: 'from-amber-400 to-orange-400',
    path: '/game/flag',
  },
  {
    id: 'proverb',
    title: 'Đuổi Hình Bắt Chữ',
    desc: 'Nhìn emoji đoán ca dao, tục ngữ Việt – Anh – Trung',
    icon: <Sparkles size={32} />,
    color: 'from-purple-400 to-indigo-400',
    path: '/game/proverb',
  },
  {
    id: 'pixel-reveal',
    title: 'Pixel Reveal',
    desc: 'Ảnh nhân vật & địa danh nét dần — đoán sớm ăn điểm cao',
    icon: <ScanSearch size={32} />,
    color: 'from-sky-400 to-cyan-500',
    path: '/game/pixel-reveal',
  },
  {
    id: 'word-chain',
    title: 'Nối Từ Tiếng Việt',
    desc: 'Nối từ ghép liên hoàn cho hai người hoặc đấu Bot',
    icon: <Link2 size={32} />,
    color: 'from-emerald-400 to-teal-500',
    path: '/game/word-chain',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 max-w-md mx-auto">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm mb-4 text-love-primary font-bold">
          <Heart size={18} fill="currentColor" /> Couple Play
        </div>
        <h1 className="text-4xl font-bold text-love-dark mb-2">
          Chơi Gì Hôm Nay?
        </h1>
        <p className="text-pink-400 font-medium">Chọn một trò chơi để bắt đầu nhé!</p>
      </motion.div>

      {/* Danh sách game */}
      <div className="w-full space-y-4">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.08 }}
          >
            <Link to={game.path} className="block group">
              <div
                className={`bg-gradient-to-r ${game.color} p-5 rounded-3xl shadow-lg text-white flex items-center gap-4 transform transition-all group-hover:scale-[1.03] group-active:scale-95`}
              >
                <div className="bg-white/25 p-3 rounded-2xl backdrop-blur-sm shrink-0">
                  {game.icon}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{game.title}</h2>
                  <p className="text-sm text-white/90">{game.desc}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}