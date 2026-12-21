import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import WordCharades from './games/WordCharades';
import GuessFlag from './games/GuessFlag';
import GuessProverb from './games/GuessProverb';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/charades" element={<WordCharades />} />
        <Route path="/game/flag" element={<GuessFlag />} />
        <Route path="/game/proverb" element={<GuessProverb />} />
      </Routes>
    </BrowserRouter>
  );
}