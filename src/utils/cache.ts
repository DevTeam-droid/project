export const clearAllCachedData = () => {
  const preservedKeys = ['theme'];

  const themeValue = localStorage.getItem('theme');

  localStorage.clear();
  sessionStorage.clear();

  if (themeValue) {
    localStorage.setItem('theme', themeValue);
  }

  if ('caches' in window) {
    caches.keys().then((names) => {
      names.forEach((name) => {
        caches.delete(name);
      });
    });
  }

  console.log('All cached data cleared successfully');
};

export const clearAllStorage = () => {
  localStorage.clear();
  sessionStorage.clear();

  if ('caches' in window) {
    caches.keys().then((names) => {
      names.forEach((name) => {
        caches.delete(name);
      });
    });
  }

  console.log('All storage cleared including preferences');
};
