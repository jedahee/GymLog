# Gym Log

Aplicación web personal para planificar rutinas y registrar entrenamientos de gimnasio. Está
diseñada para móvil, funciona sin servidor y guarda los datos localmente en el navegador.

[![Despliegue en GitHub Pages](https://github.com/jedahee/GymLog/actions/workflows/deploy.yml/badge.svg)](https://github.com/jedahee/GymLog/actions/workflows/deploy.yml)

**Aplicación publicada:** <https://jedahee.github.io/GymLog/>.

## Funciones

- **Rutinas semanales editables:** crea días, ordénalos y ajusta ejercicios, series, repeticiones y
  descansos.
- **Rutina de ejemplo personalizada:**
  - **Martes:** 5 ejercicios de espalda, 3 de bíceps y 1 de abdominales.
  - **Miércoles:** 5 de pecho, 3 de tríceps y 1 de abdominales.
  - **Jueves:** 7 de piernas —incluidos 2 de gemelos— y 3 de hombros.
  - Los días principales están configurados con **4 series de 12 repeticiones y 90 segundos de
    descanso**.
- **Plan opcional para volver a entrenar:** dos rutinas de cuerpo completo, más suaves, con 3 series
  de 12 repeticiones y 90 segundos de descanso. Se pueden iniciar cualquier día y no aumentan el
  objetivo de asistencia semanal.
- **Ayudas visuales:** iconos por ejercicio para reconocerlos con más facilidad.
- **Entrenamiento guiado:** precarga los últimos valores registrados y sugiere progresar cuando se
  completa el objetivo.
- **Temporizador de descanso:** comienza al marcar una serie; permite añadir 15 segundos o saltarlo,
  con aviso sonoro y vibración cuando termina (según el navegador y el dispositivo).
- **Historial y progreso:** sesiones, series, volumen, récords y evolución semanal de cada ejercicio.
- **Asistencia semanal:** compara los entrenamientos con los días fijos de la rutina; los días
  opcionales de vuelta no cuentan para el objetivo.
- **PWA:** se puede instalar en la pantalla de inicio y usar sin conexión tras la primera carga.
- **Copias de seguridad:** exporta o importa rutinas, sesiones y preferencias en formato JSON.

## Privacidad y almacenamiento

Gym Log no tiene cuenta, backend ni sincronización en la nube. Las rutinas, los ajustes y el historial
se guardan en `localStorage` del navegador y del dispositivo en el que se usa la aplicación. Borrar
los datos del navegador o cambiar de dispositivo puede hacer que dejen de estar disponibles; exporta
una copia desde **Ajustes → Exportar copia** para conservarlos.

La aplicación puede actualizar las rutinas iniciales antiguas que no se hayan personalizado. La
migración conserva las sesiones y los días propios; no reemplaza rutinas modificadas.

## Desarrollo local

Requisitos: Node.js 20 o posterior y npm.

```bash
npm ci
npm run dev
```

Abre la dirección local que muestra Vite, normalmente `http://localhost:5173`.

Para validar la compilación de producción y probarla localmente:

```bash
npm run build
npm run preview
```

El comando `build` ejecuta TypeScript y genera la aplicación en `dist/`.

## Publicación en GitHub Pages

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) compila y publica el sitio
cuando hay un push a `main`, o cuando se ejecuta manualmente desde **Actions**.

1. En GitHub, abre **Settings → Pages** y elige **GitHub Actions** como fuente de publicación.
2. Sube los cambios a la rama `main`.
3. Espera a que termine el workflow **Deploy to GitHub Pages** en la pestaña **Actions**.
4. La dirección del sitio será <https://jedahee.github.io/GymLog/>.

Vite está configurado con `base: './'`, compatible con el subdirectorio del repositorio. La
navegación usa rutas con hash (`#/rutina`, `#/historial`, etc.), por lo que Pages no necesita reglas
de reescritura.

## Tecnologías

- React 18 y TypeScript
- Vite
- CSS propio, con diseño adaptable y prioridad móvil
- `lucide-react` para iconos de interfaz
- GitHub Actions y GitHub Pages para publicación

No requiere base de datos ni servicios de servidor.

## Estructura del proyecto

```text
src/
  components/   navegación, paneles, hojas y elementos compartidos
  data/         rutinas de ejemplo y almacenamiento local
  lib/          fechas, estadísticas, iconos, sonidos y navegación
  screens/      Inicio, Rutina, Sesión, Historial, Progreso y Ajustes
  styles/       estilos base, componentes, pantallas y entrenamiento
  store.tsx     estado y acciones de la aplicación
  types.ts      modelos de datos
public/         manifiesto, icono y service worker
.github/        workflow de GitHub Pages
```

## Licencia

El código de este proyecto se distribuye bajo la licencia
[PolyForm Noncommercial 1.0.0](LICENSE). Puedes copiarlo, modificarlo y redistribuirlo, siempre que
lo hagas con fines no comerciales y mantengas el aviso de copyright y una copia de la licencia. No
se permite vender la aplicación ni usarla comercialmente bajo estos términos. Para otro tipo de uso,
contacta con el titular de los derechos.

Las dependencias de terceros conservan sus propias licencias.
