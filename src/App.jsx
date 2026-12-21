import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import WordCharades from './games/WordCharades';
import GuessFlag from './games/GuessFlag';
import GuessProverb from './games/GuessProverb';
import PixelReveal from './games/PixelReveal';
import WordChain from './games/WordChain';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/charades" element={<WordCharades />} />
        <Route path="/game/flag" element={<GuessFlag />} />
        <Route path="/game/proverb" element={<GuessProverb />} />
        <Route path="/game/pixel-reveal" element={<PixelReveal />} />
        <Route path="/game/word-chain" element={<WordChain />} />
      </Routes>
    </BrowserRouter>
  );
}