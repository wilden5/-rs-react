import { useTheme } from './ThemeContext.tsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      {theme === 'light' ? 'Dark theme' : 'Light theme'}
    </button>
  );
}
