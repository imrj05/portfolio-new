import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Sun, Moon } from 'lucide-react';

type Theme = 'light' | 'dark';

function readTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  // Freeze transitions for one frame so every color doesn't animate at once.
  root.classList.add('theme-switching');
  root.setAttribute('data-theme', theme);
  void root.offsetHeight;
  requestAnimationFrame(() => root.classList.remove('theme-switching'));

  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* storage unavailable — theme still applies for this visit */
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const swap = () => {
      applyTheme(next);
      flushSync(() => setTheme(next));
    };

    // Cross-fade the whole page as one image; browsers without support swap instantly.
    if (document.startViewTransition) {
      document.startViewTransition(swap);
    } else {
      swap();
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle-btn"
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
