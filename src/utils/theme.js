/**
 * Theme utility for dark/light mode toggle
 */

export const theme = {
  get: () => {
    return localStorage.getItem('theme') || 'light';
  },

  set: (themeMode) => {
    localStorage.setItem('theme', themeMode);
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  toggle: () => {
    const current = theme.get();
    const newTheme = current === 'dark' ? 'light' : 'dark';
    theme.set(newTheme);
    return newTheme;
  },

  init: () => {
    const savedTheme = theme.get();
    theme.set(savedTheme);
  }
};


