import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  window.location.hash = '';
  window.localStorage.removeItem('signal-theme');
  document.documentElement.dataset.theme = 'dark';
});

// jsdom не реализует canvas; визуальные компоненты обязаны иметь DOM-фолбэк.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});
