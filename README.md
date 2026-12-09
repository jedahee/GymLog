# Gym Log

Aplicación personal para registrar entrenamientos de gimnasio, diseñada para móvil.
Rutinas por día, series con peso o por tiempo, descanso automático, progresión e historial.
Funciona sin backend: todo se guarda en el navegador (`localStorage`).

## Funcionalidades

- **Rutina semanal configurable**: días con nombre, día de la semana y ejercicios ordenables.
- **Rutinas de ejemplo**: martes, 5 ejercicios de espalda, 3 de bíceps y 1 de abdominales;
  miércoles, 5 de pecho, 3 de tríceps y 1 de abdominales; jueves, 7 de piernas (incluidos 2 de
  gemelos) y 3 de hombros. Las sesiones principales son de 4×12 y las de vuelta de 3×12; todas
  tienen 90 s de descanso. También incluye dos sesiones opcionales de cuerpo completo, más suaves,
  para volver a entrenar.
- **Dos tipos de ejercicio**: peso y repeticiones, o por tiempo (por ejemplo, planchas).
- **Entrenamiento guiado**: series precargadas con los valores de la última sesión, objetivo por
  ejercicio y sugerencia de progresión cuando completas el objetivo.
- **Descanso automático**: al marcar una serie arranca el timer, con opciones de +15 s, saltar y
  aviso sonoro/vibración al terminar.
- **Resumen al finalizar**: series, volumen, tiempo, duración y nuevos récords.
- **Historial**: sesiones agrupadas por mes, detalle de series y registro de entrenamientos pasados.
- **Progreso**: mejor serie por semana, récord personal y evolución por ejercicio.
- **Asistencia semanal**: días planificados vs. días entrenados.
- **Ajustes**: nombre, descanso por defecto, incrementos de peso/tiempo, exportar e importar backup
  JSON, restablecer datos.
- **PWA/offline**: manifest y service worker para usar la app sin conexión una vez cargada.

## Stack

- React 18 + TypeScript
- Vite
- CSS propio (mobile-first, tema oscuro)
- `lucide-react` para iconos

Sin dependencias de servidor ni base de datos.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite (por defecto `http://localhost:5173`).

## Build y preview

```bash
npm run build
npm run preview
```

`npm run build` corre TypeScript y genera `dist/`.

## Deploy en GitHub Pages

El repo incluye el workflow `.github/workflows/deploy.yml`, que construye y publica en Pages en cada
push a `main`.

1. Crea el repositorio en GitHub y sube el proyecto (rama `main`).
2. En el repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Envía los cambios a `main` o ejecuta el flujo manualmente desde **Actions**.
4. La app queda en `https://<usuario>.github.io/<repo>/`.

`vite.config.ts` usa `base: './'`, así que los assets funcionan tanto en la raíz de un dominio propio
como en el subpath de un repo de Pages. El ruteo es por hash (`#/rutina`, `#/historial`, etc.), por
lo que no hace falta configurar rewrites.

## Datos y copias de seguridad

- Los datos se guardan en `localStorage` bajo la clave `gym-log:v1`.
- **Ajustes → Exportar copia** descarga un JSON con rutinas, sesiones y preferencias.
- **Ajustes → Importar copia** reemplaza los datos actuales (se valida y normaliza el archivo).
- El historial guarda una copia de la rutina de cada sesión: editar o borrar un día no altera las
  sesiones pasadas.

## Estructura

```
src/
  components/   piezas de UI (sheets, nav, week strip, inputs)
  data/         seed de rutinas y capa de storage/localStorage
  lib/          fechas, estadísticas, router, sonido
  screens/      Inicio, Rutina, editor de día, Sesión, Historial, Progreso, Ajustes
  styles/       base, componentes, pantallas y pantalla de entrenamiento
  store.tsx     estado global y acciones
  types.ts      modelos de datos
public/         manifest, service worker, icono
.github/        workflow de deploy a GitHub Pages
```

## Notas

- Pensada para uso personal y móvil; no está optimizada para SEO.
- El service worker solo se registra en producción (`npm run build` + deploy).
- La vibración y el sonido dependen del soporte del navegador.
