'use strict';

try {
  const theme = localStorage.getItem('photographie-by-mathilde-theme');
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
} catch {}
