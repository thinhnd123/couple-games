import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flag,
  MessageCircleHeart,
  Sparkles,
  Heart,
  Brain,
  Link2,
  HeartHandshake,
  Dices,
  Grid2X2,
} from 'lucide-react';

const games = [
  {
    id: 'charades',
    title: 'Diễn Tả Từ',
    desc: 'Một người diễn, một người đoán như filter TikTok!',
    icon: <MessageCircleHeart size={30} />,
    color: 'from-pink-400 to-rose-400',
    path: '/game/charades',
  },
  {
    id: 'flag',
    title: 'Đoán Cờ Các Nước',
    desc: 'Thử thách kiến thức địa lý theo châu lục',
    icon: <Flag size={30} />,
    color: 'from-amber-400 to-orange-400',
    path: '/game/flag',
  },
  {
    id: 'proverb',
    title: 'Đuổi Hình Bắt Chữ',
    desc: 'Nhìn emoji đoán ca dao, tục ngữ Việt – Anh – Trung',
    icon: <Sparkles size={30} />,
    color: 'from-purple-400 to-indigo-400',
    path: '/game/proverb',
  },
  {
    id: 'pixel-reveal',
    title: 'Đố Vui Kiến Thức',
    desc: 'Địa danh, người nổi tiếng, phim ảnh & ca sĩ — ăn 3x sao',
    icon: <Brain size={30} />,
    color: 'from-sky-400 to-cyan-500',
    path: '/game/pixel-reveal',
  },
  {
    id: 'word-chain',
    title: 'Nối Từ Tiếng Việt',
    desc: 'Nối từ 2–3 tiếng, có copy tra từ & xử thua vòng',
    icon: <Link2 size={30} />,
    color: 'from-emerald-400 to-teal-500',
    path: '/game/word-chain',
  },
  {
    id: 'couple-sync',
    title: 'Ai Hiểu Nhau Hơn',
    desc: 'Chọn đáp án về đối phương rồi lật bài đồng loạt',
    icon: <HeartHandshake size={30} />,
    color: 'from-rose-400 to-pink-500',
    path: '/game/couple-sync',
  },
  {
    id: 'date-roulette',
    title: 'Bốc Thăm Hẹn Hò',
    desc: 'Rút thẻ thử thách cute, lầy lội hoặc tình cảm',
    icon: <Dices size={30} />,
    color: 'from-fuchsia-400 to-purple-500',
    path: '/game/date-roulette',
  },
  {
    id: 'wordle',
    title: 'Giải Mã Chữ Cái',
    desc: 'Đoán từ 5 chữ cái với gợi ý màu xanh – vàng – xám',
    icon: <Grid2X2 size={30} />,
    color: 'from-orange-400 to-amber-500',
    path: '/game/wordle',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-8 pb-12 px-6 max-w-md mx-auto">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm mb-4 text-love-primary font-bold">
          <Heart size={18} fill="currentColor" /> Couple Play
        </div>
        <h1 className="text-4xl font-bold text-love-dark mb-2">
          Chơi Gì Hôm Nay?
        </h1>
        <p className="text-pink-400 font-medium">
          8 trò chơi sẵn sàng cho hai bạn!
        </p>
      </motion.div>

      {/* Danh sách game */}
      <div className="w-full space-y-3.5">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link to={game.path} className="block group">
              <div
                className={`bg-gradient-to-r ${game.color} p-4 rounded-3xl shadow-lg text-white flex items-center gap-4 transform transition-all group-hover:scale-[1.02] group-active:scale-95`}
              >
                <div className="bg-white/25 p-3 rounded-2xl backdrop-blur-sm shrink-0">
                  {game.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-snug">{game.title}</h2>
                  <p className="text-xs text-white/90 line-clamp-2">{game.desc}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}