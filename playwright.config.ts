import { defineConfig, devices } from '@playwright/test';

/**
 * Tests end-to-end. Corren contra el build de producción (lo mismo que se publica en GitHub Pages).
 * `npm run e2e` compila y prueba. La primera vez: `npx playwright install chromium`.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4321',
    // sin animaciones: la intro se saltea y la página queda lista para recorrer
    reducedMotion: 'reduce',
    locale: 'es-AR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], ...(process.env['PW_CHANNEL'] ? { channel: process.env['PW_CHANNEL'] } : {}) } },
    { name: 'celular', use: { ...devices['Pixel 7'], ...(process.env['PW_CHANNEL'] ? { channel: process.env['PW_CHANNEL'] } : {}) } },
  ],
  webServer: {
    command: 'node e2e/servidor.mjs',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env['CI'],
  },
});
