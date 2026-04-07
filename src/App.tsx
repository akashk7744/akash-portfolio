import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Cursor from '@/components/Cursor';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import './index.css';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Cursor />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
