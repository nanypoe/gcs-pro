# Game Case Studio Pro

Presentador 3D **realista** (WebGL / Three.js) para comparar y grabar cajas, cartuchos y discos de consolas retro y actuales.

## Uso
Abre `index.html` con doble clic (Chrome/Edge recomendado). No necesita servidor ni internet: `dist/app.js` ya incluye todo.

## Qué incluye
- **Render PBR**: plástico con grano y barniz, discos con cara espejo iridiscente, reflejos de softbox, sombras suaves + sombra de contacto, MSAA, bloom, viñeta, grano y tone mapping «Neutral» (colores fieles de las portadas).
- **29 formatos**: PS1–PS5, PSP, Vita, Xbox/360/One/Series, NES, Famicom, SNES, N64, GameCube, Wii, Wii U, Switch, Switch 2, GB/GBC/GBA, DS/3DS, Genesis, Saturn, Dreamcast, Atari 2600 y estuche genérico.
- **Comparar**: hasta 6 objetos lado a lado (distintas regiones, ediciones o consolas), con etiquetas bajo cada uno. Todas las vistas se sincronizan.
- **Vistas**: portada, contraportada, lomo, abierta, interior, disco/cartucho extraído, conector. Postura de pie o acostado.
- **Grabación**: video directo (MP4/WebM), secuencia automática, PNG ×1/×2, formatos 16:9, 4K, 9:16 (Shorts/TikTok), 1:1 y 4:5.
- **OBS**: fondo *Transparente* o chroma + parámetros de URL.
- Arrastra imágenes a la ventana (se asignan por nombre: portada, contra, lomo, manual, disco, cartucho). Ctrl+V también pega.
- Guardar / cargar sesión (.json).

## Parámetros de URL (OBS Browser Source)
`index.html?preset=snes&bg=transparent&light=studio&ui=0&turn=20&seq=3&out=1080p`
- `preset` = id (ps2, n64, switch…) · `bg` = dark, wood, concrete, mat, white, chroma-green, chroma-blue, transparent
- `light` = studio, window, dramatic, neon, ring, flat · `seq` = segundos por vista · `turn` = °/s

## Añadir una consola nueva
Edita `src/data/presets.js`: copia un preset parecido y cambia nombre, medidas (cm), colores y `theme`. Luego `npm install && npm run build`.
Tipos: `case` (bisagra: DVD/Blu-ray/jewel/estuche de cartucho), `box` (caja de cartón), `cart` (cartucho suelto), `disc`.

## Notas
- Las medidas marcadas con ≈ son aproximadas; las verificadas (NES, N64, Famicom, GB, GBA, DVD) están indicadas. Puedes corregir color de caja y cartucho desde el panel.
- Las cajas de cartón abren como «libro» (simplificación estética), no con la solapa real de cada caja.
- Estructura: `src/core` (motor), `src/products` (geometrías), `src/data` (presets y arte demo), `src/ui`.
