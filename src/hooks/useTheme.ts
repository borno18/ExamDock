import { useEffect } from 'react';
import { ThemeMode } from '../types/exam';

export function useTheme(themeMode: ThemeMode) {
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (mode: ThemeMode) => {
      // Remove all theme classes
      root.classList.remove('dark', 'midnight', 'light');

      let resolvedTheme = mode;
      if (mode === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        resolvedTheme = prefersDark ? 'dark' : 'light';
      }

      if (resolvedTheme === 'midnight') {
        root.classList.add('dark', 'midnight');
      } else if (resolvedTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.add('light');
      }
    };

    applyTheme(themeMode);

    if (themeMode === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme('system');
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [themeMode]);
}
