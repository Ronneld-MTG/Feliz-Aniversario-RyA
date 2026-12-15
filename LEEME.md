# appsor — prototipo de regalo QR para parejas

Página web personalizada que se abre al escanear un QR (al estilo del reel de TQr).
Es HTML + CSS + JS puro: no necesita instalar nada ni compilar.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página de la pareja (lo que ve quien escanea el QR) |
| `estilos.css`, `app.js` | Diseño y funcionamiento de la página |
| `datos.js` | **Todo el contenido**: nombres, fecha, canción, momentos, fotos, carta, sorpresa |
| `crear.html`, `crear.js` | Generador: formulario → link + QR + tarjeta imprimible + `datos.js` descargable |
| `fotos/` | Fotos (las de ejemplo son SVG; poné JPG/PNG propios) |
| `musica/` | Poné acá el mp3 de la canción (ej. `musica/cancion.mp3`) |
| `lib/qrcode.min.js` | Librería de QR (qrcodejs 1.0.0, MIT), local para funcionar sin internet |
| `servir.bat` | Servidor local para probar desde el celular en la misma WiFi |

## Secciones de la página

1. **Bienvenida**: "Toca para abrir" (el toque permite que el navegador reproduzca la música).
2. **Portada**: nombres, frase, fecha de inicio.
3. **Reproductor** estilo Spotify: portada, barra, ±10 s, "me gusta" con lluvia de corazones.
   Sin mp3 suena una melodía de demostración generada en el navegador.
4. **Contador** en vivo: años, meses, días, horas, minutos, segundos.
5. **Momentos**: línea de tiempo con fecha, texto y foto.
6. **Galería** con visor a pantalla completa.
7. **Carta** en un sobre que se abre y se escribe letra por letra.
8. **Sorpresa con fecha**: candado y cuenta regresiva hasta el día indicado.

## Probar

- **En el PC**: doble clic en `index.html` (o `crear.html` para el generador).
  `index.html?directo` salta la pantalla de bienvenida.
- **En el celular**: doble clic en `servir.bat`, que muestra la IP del PC. En el celular, abrí
  `http://IP-DEL-PC:8080/crear.html`, poné en "Dirección" `http://IP-DEL-PC:8080/index.html`, generá el
  QR y escanealo. Si Windows pregunta por el firewall, permití redes privadas.

## Personalizar

- Editá `datos.js` directamente, **o** usá `crear.html` → **Descargar datos.js** → reemplazá el archivo.
- El **link del QR** lleva los textos codificados en la URL (`#d=...`), así que **no** incluye las
  fotos subidas en el generador (no entrarían en un QR). Las fotos van en el `datos.js` descargado.

## Para convertirlo en producto (siguiente etapa)

- Hosting con una URL corta por pareja (`tusitio.com/ana-y-juan`). El QR lleva solo ese link: queda
  simple, imprimible chico, y el contenido se puede editar después **sin reimprimir**.
- Backend + base de datos (p. ej. Supabase/Firebase) para guardar parejas, fotos y audio.
- Panel del cliente para editar su página, y pago (Mercado Pago / Stripe) al crearla.
- Pieza física: tarjeta, cuadro o llavero con el QR (la tarjeta de `crear.html` ya se imprime).
- Música: usar el mp3 del cliente o un embed de Spotify/YouTube (no alojar canciones con copyright).
