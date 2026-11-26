import { expect, test } from '@playwright/test';

const WHATSAPP = 'https://wa.me/5491160524904';

let errores: string[] = [];

test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', e => errores.push(e.message));
  // Angular reporta sus errores por consola; los 404 de recursos opcionales (ej. google-g.svg) no cuentan
  page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errores.push(m.text()); });
  await page.goto('./');
});

test.afterEach(() => {
  expect(errores, 'errores de JavaScript en la página').toEqual([]);
});

test('carga la portada con el título, las redes y los links a las secciones', async ({ page }) => {
  await expect(page).toHaveTitle(/Cosmo/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Café de especialidad y arte en Bella Vista');
  const nav = page.getByRole('navigation', { name: 'Secciones' });
  for (const s of ['Nosotros', 'Menú', 'Arte']) await expect(nav.getByRole('link', { name: s })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Instagram de Cosmo' })).toHaveAttribute('href', /instagram\.com/);
  await expect(page.getByRole('link', { name: 'WhatsApp de Cosmo' })).toHaveAttribute('href', WHATSAPP);
});

test('tiene favicon y manifest', async ({ page, request }) => {
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', 'favicon.svg');
  for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest']) {
    expect((await request.get(f)).ok(), f).toBeTruthy();
  }
});

test('el menú carga las categorías y los productos', async ({ page }) => {
  const cats = page.getByRole('navigation', { name: 'Categorías del menú' }).getByRole('button');
  await expect(cats.first()).toHaveText('Todo');
  expect(await cats.count()).toBeGreaterThan(3);
  await expect(page.locator('#carta .card').first()).toBeVisible();
  // filtrar por una categoría deja solo esa
  const segunda = (await cats.nth(1).textContent())!.trim();
  await cats.nth(1).click();
  await expect(cats.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#carta .cat')).toHaveCount(1);
  await expect(page.locator('#carta .cat h3')).toHaveText(segunda);
});

test('arma un pedido y genera el mensaje de WhatsApp', async ({ page }) => {
  // un producto sin opciones se agrega directo
  const sinOpciones = page.locator('#carta .card').filter({ hasNot: page.locator('.op') }).first();
  const nombre = (await sinOpciones.locator('.cb > b').textContent())!.trim();
  await sinOpciones.getByRole('button', { name: /Agregar/ }).click();
  await expect(page.locator('#pedN')).toHaveText('1');

  await page.getByRole('button', { name: /Ver mi pedido/ }).click();
  const dialogo = page.getByRole('dialog', { name: 'Tu pedido' });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.locator('.ci b')).toHaveText(nombre);

  // sin nombre no deja enviar
  const enviar = dialogo.getByRole('link', { name: 'Enviar pedido por WhatsApp' });
  await enviar.click();
  await expect(dialogo.getByRole('alert')).toHaveText('Escribí tu nombre.');

  await dialogo.getByLabel('Nombre').fill('Prueba');
  const href = await enviar.getAttribute('href');
  expect(href).toContain(WHATSAPP + '?text=');
  const mensaje = decodeURIComponent(href!.split('?text=')[1]);
  expect(mensaje).toContain('¡Hola Cosmo! Quiero hacer este pedido:');
  expect(mensaje).toContain(`1 x ${nombre}`);
  expect(mensaje).toContain('Nombre: Prueba');

  // se cierra con Escape y vaciar deja el carrito en cero
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await page.getByRole('button', { name: /Ver mi pedido/ }).click();
  await dialogo.getByRole('button', { name: 'Vaciar pedido' }).click();
  await expect(dialogo.getByText('Todavía no agregaste nada.')).toBeVisible();
});

test('un producto con opciones abre el diálogo y suma el recargo', async ({ page }) => {
  const conTamano = page.locator('#carta .card').filter({ hasText: 'Grande +$1.000' }).first();
  await conTamano.getByRole('button', { name: /Agregar/ }).click();
  const opciones = page.getByRole('dialog').filter({ has: page.getByRole('group', { name: /Tamaño/ }) });
  await expect(opciones).toBeVisible();
  await opciones.getByLabel('Grande').check();
  await opciones.getByRole('button', { name: 'Agregar', exact: true }).click();
  await expect(page.locator('#pedN')).toHaveText('1');
  await page.getByRole('button', { name: /Ver mi pedido/ }).click();
  await expect(page.getByRole('dialog', { name: 'Tu pedido' }).locator('.ci small')).toContainText('Grande');
});

test('muestra las 15 reseñas y el botón para dejar una', async ({ page }) => {
  await expect(page.getByRole('tablist', { name: 'Reseñas' }).getByRole('tab')).toHaveCount(15);
  await expect(page.locator('.rv-q')).not.toBeEmpty();
  await expect(page.getByRole('link', { name: 'Dejanos tu reseña' })).toHaveAttribute('href', /google\.com/);
});

test('cada evento tiene su consulta por WhatsApp ya escrita', async ({ page }) => {
  const eventos = page.locator('#arte article.ev');
  await expect(eventos).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const href = await eventos.nth(i).getByRole('link', { name: 'Consultar por WhatsApp' }).getAttribute('href');
    expect(href).toContain(WHATSAPP + '?text=');
    expect(decodeURIComponent(href!.split('?text=')[1])).toMatch(/^¡Hola! Quiero consultar por las fechas, horarios y valores (del|de) .+\.$/);
  }
});

test('el banner de PedidosYa lleva a la tienda', async ({ page }) => {
  await expect(page.getByRole('link', { name: /Pedinos por PedidosYa/ })).toHaveAttribute('href', /pedidosya\.com\.ar/);
});
