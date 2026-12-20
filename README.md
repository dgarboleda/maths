# Math Quest

Plataforma para adolescentes: clases de matemáticas con explicaciones visuales, ejemplos razonados, práctica guiada y autónoma, repaso y una aventura donde aplicar lo aprendido. Incluye un programa inicial de 12 lecciones y seguimiento familiar. La creación de mundos y niveles queda como herramienta de contenido adicional.

El alcance, los criterios educativos y la revisión docente/piloto pendientes están descritos en [reorientación del aprendizaje](docs/reorientacion-aprendizaje.md). El [inventario de contenido](docs/auditoria-contenido.md) cubre los 67 módulos anteriores.

Next.js 16 + React 19 + TypeScript + Tailwind. El frontend se empaqueta con OpenNext para Cloudflare Workers. Firebase aporta Auth, Firestore, Storage y Cloud Functions.

## Desarrollo

Requisitos: Node.js 22 actualizado, npm, Java 21 para los emuladores y Chromium para las pruebas de navegador.

```sh
npm ci
npm ci --prefix functions
cp .env.local.example .env.local
npm run dev
```

Completa las seis variables `NEXT_PUBLIC_FIREBASE_*` desde la configuración de la app web en Firebase Console. Se incorporan **al compilar**, no al arrancar el Worker. No uses una API key creada manualmente en Google Cloud para sustituir la clave de Firebase Auth.

Para desarrollar con datos locales, usa los valores demo documentados en [operación](docs/operacion.md) y `NEXT_PUBLIC_FIREBASE_EMULATORS=1`. En otra terminal:

```sh
npm run emuladores
```

Este comando compila Functions y arranca Auth, Firestore, Storage y Functions bajo `demo-numerario`. Las pruebas configuran automáticamente las variables demo y no requieren un proyecto real. Instala las dependencias de ambos paquetes antes de ejecutarlas.

## Comprobaciones

```sh
npm run lint                 # Incluye las fuentes de Functions
npm run typecheck            # Tipos y rutas de Next
npm run functions:build      # TypeScript y marca de versión del backend
npm test                     # Lógica, componentes y accesibilidad
npm run test:integration     # Persistencia, reglas y callables reales
npm run e2e                  # Chromium, escritorio y móvil
npm run e2e:minijuegos       # Solo los specs de minijuegos, incluidos los retro (más rápido en local)
npm run audit:security       # Auditoría de ambos paquetes
npm run perf                 # Producción: login, clase, aventura, nivel y editor
npm run build                # Worker completo de OpenNext
```

`test:integration`, `e2e` y `perf` arrancan/reutilizan emuladores. Para instalar el navegador: `npx playwright install --with-deps chromium`. Si ya existe uno en el sistema, define `PLAYWRIGHT_CHROMIUM_PATH`.

La CI verifica las tres capas de pruebas, el empaquetado del Worker, las dependencias y los presupuestos de producción. `performance/budgets.json` establece límites de transferencia de JS, peso total y accesibilidad. Miden el código propio: los chunks del SDK de Firebase se excluyen (su peso es fijo y el de Functions dependía de si había una llamada durante la auditoría) y tienen un tope aparte; Lighthouse conserva la sesión de prueba en juego/editor y sus informes se adjuntan al resultado. Las puntuaciones de rendimiento se conservan como diagnóstico, sin umbral temporal que haga inestable la CI.

La auditoría bloquea vulnerabilidades altas/críticas en dependencias de ejecución y errores del servicio de auditoría. También guarda informes completos de herramientas de desarrollo en `security-reports/`, incluidos los avisos que todavía no tienen parche compatible.

## Aplicación instalable

En HTTPS, el navegador puede instalar Math Quest desde su menú de instalación; en iPhone o iPad se usa Compartir → Añadir a pantalla de inicio. El manifiesto incluye iconos para Android y Apple. Un service worker muestra `/offline.html` cuando falla una navegación sin conexión. Las clases, perfiles y el progreso necesitan Firebase y no se guardan en caché por motivos de privacidad; para usarlos hay que volver a conectarse. En `next dev` el service worker no se registra para evitar cachés antiguas durante el desarrollo.

## Funcionamiento y datos

- `/panel`: perfiles, progreso, recompensas y ajustes de la familia.
- `/panel/clases`: clases familiares con texto, imágenes, preguntas y hasta ocho recursos interactivos. Se pueden buscar los modelos de las clases integradas, probarlos antes de publicar y configurar el rango de una recta numérica; los demás modelos conservan sus controles y valores iniciales originales.
- `/panel/editor`: niveles y mundo; `/panel/curriculum`: módulos personalizados.
- `/entrar/{parentId}#k={clave}`: acceso desde otro dispositivo con la clave que genera Ajustes. Functions verifica clave y PIN (HMAC con el secreto `PIN_PEPPER`), persiste los fallos/bloqueos y emite una sesión limitada al hijo.
- `/jugar/{childId}`: espacio educativo con programa y aventura incluidos, sin evaluación obligatoria ni niveles preparados por la familia.
- `/jugar/{childId}/aprende`: 12 lecciones en tres unidades; `/aprende/{lessonId}`: clase, ejemplos, práctica, comprobación y aplicación. `/practicar` permite entrar a la práctica de un tema.
- `/jugar/{childId}/aventura`: El apagón, con decisiones de distribución de energía y consecuencias persistentes. `/mapa` mantiene los mundos y actividades adicionales de la familia.
- La calculadora del espacio del alumno permite desarrollar cuentas escritas, números con signo, hasta ocho fracciones o números, tablas de MCM y MCD y expresiones con paréntesis. El alumno escribe sus pasos y su resultado, que puede comprobar para recibir pistas, copiar o pasar a la actividad. Los borradores se conservan en el dispositivo; desde la calculadora se puede guardar y recuperar una copia en el perfil para usarla en otro dispositivo.
- Functions evalúa y registra la nueva evidencia educativa, con operaciones idempotentes y revisiones para evitar sobrescrituras entre pestañas. Pedir ayuda conserva la recompensa y se distingue de la resolución autónoma.
- `/panel/progreso`: estados educativos y repasos, separados del histórico de otras actividades. La ruta `/ciudad-central-legacy` se conserva para regresión.
- Las estrellas se actualizan en Functions: libro mayor y agregado se confirman juntos, con operaciones idempotentes y migración/reconciliación del histórico. Las reglas impiden que el hijo escriba directamente ambos documentos.
- El editor consulta una muestra de los últimos 200 intentos por módulo; la interfaz señala cuándo hay más historial.
- Al borrar un perfil se cierran sus escrituras infantiles y se vacían todas sus subcolecciones, incluidas las marcas personales, con lecturas y lotes acotados.
- Los respaldos JSON exportan mundo, niveles, módulos y fichas de imágenes. **No incluyen los bytes de Storage ni el progreso familiar**. La restauración fusiona datos por etapas y no es una transacción global. Conserva también una copia de las imágenes para una recuperación completa.

## Despliegue

Las clases con recursos interactivos requieren que Functions y el frontend estén actualizados: despliega primero Functions para que el servidor valide y conserve los recursos al guardar.

Necesitas acceso al proyecto Firebase (Auth, Firestore, Storage aprovisionado y Functions) y al Worker Cloudflare. No se crean cuentas ni se activa facturación desde estos scripts.

```sh
export FIREBASE_PROJECT_ID=tu-proyecto
export MATHS_APP_URL=https://tu-dominio
# Solo la primera vez: secreto del hash de los PIN (ver docs/operacion.md).
npx firebase functions:secrets:set PIN_PEPPER --project "$FIREBASE_PROJECT_ID"
npm run deploy
npm run verify:deployment
```

Confirma primero los cambios en Git. `deploy` valida el código, construye ambos servicios y despliega **Functions, reglas, índices y Storage antes del frontend**. Por último compara las marcas de versión del Worker y Functions. Los índices nuevos deben haber terminado de construirse antes de usar la analítica.

`npm run deploy:frontend` existe para una publicación deliberada del Worker únicamente; no actualiza Firebase y **se niega a publicar** si las Functions de producción no tienen el mismo código de `functions/` que la revisión (`npm run check:functions` compara la huella que anuncia `deploymentStatus`). Si el Worker se publica con Workers Builds, usa como *Deploy command* `npm run check:functions && npx opennextjs-cloudflare deploy` (con `FIREBASE_PROJECT_ID` o `NEXT_PUBLIC_FIREBASE_PROJECT_ID` en las variables de build): así un push a `main` no deja el frontend por delante de Functions. En Workers Builds, configura las seis variables públicas (y `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_KEY` cuando actives App Check) en **Settings → Build → Build variables and secrets**, tanto para Production como Preview, y coordina el despliegue de Firebase desde la misma revisión. Las variables de runtime del Worker no sustituyen las del build.

El frontend usa Route Handlers para telemetría y estado de versión. La ruta `/api/dev/walkable-area` escribe fuentes exclusivamente con `NODE_ENV=development` y devuelve 404 en producción. No hay Server Actions. La caché incremental de OpenNext permanece desactivada hasta provisionar R2.

La operativa, el orden de migración, la telemetría y los límites restantes están descritos en [docs/operacion.md](docs/operacion.md). Los otros documentos de `docs/` conservan los planes y decisiones históricas del producto.
