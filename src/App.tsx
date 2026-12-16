import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.tsx';
import CharacterListPage from './pages/CharacterListPage.tsx';
import AboutPage from './pages/AboutPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CharacterListPage />}></Route>
        <Route path="about" element={<AboutPage />}></Route>
        <Route path="*" element={<NotFoundPage />}></Route>
      </Route>
    </Routes>
  );
}
