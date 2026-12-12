# Nimbus · Download transactions (PWA)

Prototipo navegable del Challenge B de Hibrids. Primero se elige el OS (iOS o Android) y se lanza la experiencia de esa plataforma. HTML, CSS y JS planos: no hay build ni dependencias.

## Correr en local

En una pestaña de terminal aparte (la de `npm run dev` sigue igual):

```bash
cd nimbus-pwa
python3 -m http.server 4173
```

Abre `http://localhost:4173`. Para probar en el teléfono, usa la IP del Mac en la misma red (`http://192.168.x.x:4173`). El service worker solo se registra por http(s).

Enlaces directos: `?os=ios` y `?os=android` saltan el selector.

## Qué cubre

- Selector de plataforma con lanzamiento animado y splash por OS.
- Transactions: large title que colapsa (iOS) o top app bar tonal (Android), ícono de exportar que aparece cuando la tarjeta sale de pantalla, cambio de cuenta personal / business.
- Sheet nativo con pila propia: Export, Choose account, Custom range (calendario + teclado con validación), Review (gráfico animado o tabla), estados empty y offline.
- Biometría: Face ID (HUD animado) en iOS, BiometricPrompt con huella en Android.
- Generating con progreso en 6 pasos; sigue en segundo plano si cierras el sheet y avisa al terminar.
- Ready, Error (timeout con Try again, Email it to me, Contact support) y Async (más de 12 meses, con push simulada).
- Share sheet nativo real en el teléfono (Web Share con un PDF de muestra) y simulado en escritorio.
- Back del sistema en Android, arrastrar para cerrar el sheet, claro / oscuro, `prefers-reduced-motion`.
- Pestaña Profile = ajustes del prototipo (OS, tema, offline, timeout). En escritorio hay además una barra de controles debajo del teléfono, y tocar el status bar alterna offline.

## Desplegar (lo hace Doug)

Proyecto nuevo en Vercel con **Root Directory = `nimbus-pwa`**, framework "Other", sin build command. `vercel.json` ya trae los headers del service worker y del manifest. Para `nimbus.douguizard.com` hace falta un CNAME en Cloudflare (ver reglas del CLAUDE.md).

Al cambiar archivos, sube `VERSION` en `sw.js` para que los teléfonos con la app instalada tomen la versión nueva.

## Fuentes

Geist, Geist Mono y Roboto (OFL, licencias en `fonts/`). En iOS se usa la fuente del sistema (SF Pro).
