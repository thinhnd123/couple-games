import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import WordCharades from './games/WordCharades';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/charades" element={<WordCharades />} />
        {/* Sau này bạn thêm /game/flag và /game/proverb vào đây */}
      </Routes>
    </BrowserRouter>
  );
}