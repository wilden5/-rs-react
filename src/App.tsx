import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.tsx';
import CharacterListPage from './pages/CharacterListPage.tsx';
import AboutPage from './pages/AboutPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';
import CharacterDetailPage from './pages/CharacterDetailPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CharacterListPage />}>
          <Route path="character/:id" element={<CharacterDetailPage />} />
        </Route>
        <Route path="about" element={<AboutPage />}></Route>
        <Route path="*" element={<NotFoundPage />}></Route>
      </Route>
    </Routes>
  );
}
