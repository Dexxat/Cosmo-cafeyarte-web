# Cosmo, café y arte · sitio web

Página única (SPA) de Cosmo, café y arte (Av. Mattaldi 1111, Bella Vista), hecha en **Angular 22** con **TypeScript**, **HTML** y **CSS**.
No usa servidor ni base de datos: se publica gratis en **GitHub Pages** y el contenido se edita en archivos simples.

## Primeros pasos

```bash
npm install
npm start            # http://localhost:4200 con recarga automática
npm run build        # build de producción en dist/cosmo-web/browser
npm run e2e          # compila y corre los tests end-to-end
```

La primera vez que corras los tests: `npx playwright install chromium`
(o usá tu Chrome instalado: `PW_CHANNEL=chrome npm run e2e`).

## Estructura

```
public/                    Archivos que se publican tal cual
  menu.json                Carta: categorías, productos, precios, fotos y opciones
  productos/               Fotos de los productos (webp)
  fotos/                   Fotos del local para "Nosotros" (01.webp … 15.webp)
  arte/                    Fotos de los eventos
  hero.mp4, hero-m.mp4     Video de la intro (escritorio y celular)
  favicon.*, icon-*.png    Íconos de la pestaña, del celular y del manifest
src/
  index.html               <head>: título, descripción, favicon, tipografías
  styles.css               Estilos globales: colores de marca en :root y cada sección
  app/
    app.ts                 Arma la página en orden: intro, Nosotros, Menú, PedidosYa, Reseñas, Arte
    core/
      cosmo.config.ts      WhatsApp, redes, links y textos de las marquesinas
      models/              Tipos del menú y del carrito, grupos de opciones y recargos
      services/
        menu.service.ts    Carga menu.json
        cart.service.ts    Carrito (se guarda en el navegador) y mensaje de WhatsApp
    data/
      eventos.ts           Agenda de Arte y eventos
      resenas.ts           Reseñas de Google
    components/
      hero/                Header + intro animada (intro-engine.ts sincroniza video y scroll)
      marquesina/          Cinta de texto que corre
      nosotros/            Texto fijo + fotos que se cruzan
      menu/                Categorías y tarjetas de productos
      carrito/             Botón "Mi pedido", opciones del producto y formulario del pedido
      pedidos-ya/          Banner a PedidosYa
      resenas/             Reseñas con el gatito en el medio
      eventos/             Tarjetas de eventos con consulta por WhatsApp
    shared/
      destello/            Estrellitas que salen la primera vez que se pasa por una foto
      icons/               Íconos (Instagram, YouTube, WhatsApp…)
      precio.pipe.ts       Formato de precios: 1500 → $1.500
e2e/                       Tests end-to-end (Playwright) y un servidor estático para probar el build
.github/workflows/         Publicación automática en GitHub Pages
```

## Cambios frecuentes

| Qué | Dónde |
|---|---|
| Precio, nombre o descripción de un producto | `public/menu.json` |
| Foto de un producto | subir a `public/productos/` y poner la ruta en `imagen` de `menu.json` |
| Producto sin foto | dejar `"imagen": ""` (se muestra en la lista de texto) |
| Evento nuevo o cambio de fecha | `src/app/data/eventos.ts` (+ foto en `public/arte/`) |
| Reseñas | `src/app/data/resenas.ts` |
| Texto de Nosotros | `src/app/components/nosotros/nosotros.ts` |
| WhatsApp, redes, horarios de la marquesina | `src/app/core/cosmo.config.ts` |
| Colores de marca | variables de `:root` en `src/styles.css` |

## Publicar en GitHub Pages

1. Subí el proyecto a un repositorio de GitHub (rama `main`).
2. En el repo: **Settings › Pages › Source: GitHub Actions**.
3. Cada push a `main` corre `.github/workflows/deploy.yml`: instala, compila, corre los tests y publica.
   Si un test falla, no se publica.

El build usa `baseHref: "./"`, así que funciona tanto en `usuario.github.io/repo/` como en un dominio propio.

### Dominio propio

1. En **Settings › Pages › Custom domain** escribí el dominio (por ejemplo `cosmocafe.com.ar`) y activá **Enforce HTTPS**.
2. En el panel del proveedor del dominio cargá:
   - Dominio raíz: registros `A` a `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`.
   - `www`: registro `CNAME` a `<usuario>.github.io`.
3. El certificado HTTPS lo emite GitHub solo; puede tardar hasta un día.

## Pendientes

- `public/google-g.svg`: logo de Google para la sección de reseñas (si no está, se oculta solo).
- Link oficial para dejar reseña (`g.page/r/…/review`) en `cosmo.config.ts`.
