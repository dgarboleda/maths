# Operación, estabilización y verificación

## Acceso infantil

`verifyChildPin` confirma los fallos dentro de una transacción y devuelve el error después del commit. A los cinco fallos bloquea el perfil durante un minuto; los siguientes fallos tras expirar el bloqueo aumentan la espera hasta 30 minutos. Un PIN correcto fuera del bloqueo limpia el contador. El bloqueo es por perfil, no por navegador, y vale también en `/perfiles` (dispositivo de la familia): allí la comprobación pasa por el mismo callable y solo devuelve `{ ok: true }`, sin token infantil. La familia desbloquea restableciendo el PIN en Ajustes.

**Hash del PIN.** El navegador nunca calcula ni escribe el hash: `setChildPin` (solo sesión de la familia) guarda `HMAC-SHA256(PIN_PEPPER, [parentId, childId, pin])` con `pinHashVersion: 2`, y las reglas rechazan cualquier escritura de `pinHash`/`pinHashVersion` desde clientes. Los perfiles con el SHA-256 anterior (sin versión) siguen entrando y se migran al HMAC en el primer PIN correcto. Con 10⁴ PIN posibles, salar no protegería nada; lo que impide invertir un hash filtrado es que el secreto no sale de Functions.

Antes del primer despliegue con este cambio, crea el secreto (al menos 32 caracteres aleatorios) en el proyecto:

```sh
openssl rand -base64 48   # copia el valor
npx firebase functions:secrets:set PIN_PEPPER --project "$FIREBASE_PROJECT_ID"   # pégalo cuando lo pida
```

No lo rotes sin plan: los hashes v2 dejarían de coincidir y habría que restablecer todos los PIN. Los emuladores no usan Secret Manager y aplican un valor fijo de pruebas.

**Enlace para otro dispositivo.** Tiene la forma `/entrar/{parentId}#k={clave}`. La clave son 32 bytes aleatorios que Ajustes guarda en `parents/{parentId}.deviceAccessKey` (solo legible por la familia); va en el fragmento, que el navegador no envía al servidor web ni en `Referer`. `listChildrenPublic` y `verifyChildPin` sin sesión familiar la exigen. Generar un enlace nuevo rota la clave y revoca las sesiones infantiles mediante una versión del perfil comprobada por las reglas y las Functions; cambiar un PIN revoca las sesiones de ese hijo. Para entrar de nuevo se necesita el enlace vigente y el PIN. En un dispositivo compartido entrar como hijo reemplaza la sesión familiar; el adulto vuelve a iniciar sesión para usar el panel.

La interfaz exige 12 caracteres en contraseñas nuevas, pero Firebase Auth recibe solicitudes directamente: configura también una política de contraseña de al menos 12 caracteres en Firebase Authentication y comprueba protección contra enumeración y App Check en la consola. La interfaz por sí sola no impone estas políticas al servidor.

**Comprobación de Storage.** `npm run test:integration -- src/test/integration/storage-child-session.test.ts` verifica con los emuladores que un hijo vigente puede descargar un archivo mediante el SDK, que cambiar su PIN o rotar el enlace revoca ese acceso, que una sesión nueva vuelve a acceder y que borrar el perfil lo deniega. La primera publicación de reglas que consultan Firestore desde Storage requiere habilitar el acceso entre servicios en Firebase; antes de usar producción, verifica el permiso y el flujo allí. Las URL con token de descarga ya emitidas son enlaces de acceso independientes de las reglas y no quedan revocadas por este mecanismo.

En entornos que configuren un proxy HTTP, la versión actual de Firebase CLI puede enviarle también su consulta interna al Firestore local aunque `NO_PROXY` incluya `127.0.0.1`. Si la prueba falla por ese motivo, descarga primero los emuladores y ejecuta en Linux/macOS `env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy npm run test:integration -- src/test/integration/storage-child-session.test.ts`.

**Migración:** los enlaces anteriores (sin clave) dejan de funcionar y muestran que hay que pedir uno nuevo. Al publicar, avisa a las familias de que vuelvan a compartir el enlace desde Ajustes. El contrato de los callables cambió: Functions y Worker anuncian el **protocolo 4** y deben desplegarse desde la misma revisión.

**Clases de la familia en el servidor (protocolo 15):** el documento `parents/{p}/customLessons/{id}` (con respuestas, explicaciones, pistas y comentarios por respuesta) solo lo lee la familia y ya nadie lo escribe desde el navegador. Los alumnos leen `customLessonsPublic/{id}`, una proyección sin respuestas que existe solo mientras la clase está publicada (`audience` lleva los hijos asignados o `"*"`). Callables nuevos: `saveCustomLesson` (valida con `functions/src/customLessons/schema.ts`, fija `updatedAt` y `contentVersion` en el servidor y rechaza con `aborted` si otra pestaña guardó antes), `deleteCustomLesson` (borra también la proyección y el progreso de cada hijo), `reorderCustomLessons` y `syncCustomLessons`. `answerCustomLesson` admite preguntas numéricas (equivalencias 3/4 = 0,75), asignación, fecha de inicio y clase previa; guarda intentos por pregunta y da 5 estrellas la primera vez que se termina cada versión. **Orden:** Functions y reglas primero, Worker después (el Worker anterior escribe directo y las reglas nuevas lo rechazan: entre ambos despliegues no se pueden guardar clases). **Migración:** las clases publicadas antes no tienen proyección y los alumnos dejan de verlas hasta que la familia abre «Crear clases», que llama a `syncCustomLessons` al detectar la diferencia. Para no esperar, se puede llamar a `syncCustomLessons` por cada familia con clases publicadas. Despliega con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 15.

**Revocación de sesiones infantiles (protocolo 14):** `verifyChildPin` devuelve siempre un token infantil con `sessionVersion` (también en el dispositivo de la familia, que pasa a sesión infantil) y existe el callable `rotateChildAccess`. El Worker nuevo necesita estas Functions; el Worker anterior sí funciona con ellas. Orden: Functions y reglas primero, Worker después. Sin migración de datos: perfiles y tokens sin `sessionVersion` valen 0 y siguen vigentes hasta el primer cambio de PIN o de enlace. Las URL de descarga de Storage con `token=` ya emitidas no dependen de las reglas: para invalidarlas hay que revocar el token de descarga del archivo en la consola de Storage o volver a subirlo.

**Datos agrupados e intervalos (protocolo 18):** Functions incorpora la clase `datos-agrupados-intervalos` (70 clases) y el recurso visual `grouped-data` (simulador de tabla agrupada, histograma y constructor de intervalos, también disponible en clases personalizadas). Despliega primero Firebase y después el frontend, y comprueba que `verify:deployment` anuncia el protocolo 18. Sin migración.

**Partidas de los retos expertos (protocolo 17):** Functions acepta `{ kind: "replay", expert: true }` y elige la partida de cada reto al azar. El Worker nuevo envía `replay`: despliega primero Firebase y después el frontend, y comprueba que `verify:deployment` anuncia el protocolo 17. Sin migración: un reto sin `variant` juega la partida original.

**Retos expertos de las aventuras (protocolo 16):** Functions acepta `expert: true` en las acciones de aventura, guarda el reto en `learningMissions/{aventura}.expert` y premia 5 estrellas la primera vez que se supera. El Worker nuevo envía esas acciones: despliega primero Firebase (workflow «Despliegue a producción», parte = firebase) y después el frontend, y comprueba que `verify:deployment` anuncia el protocolo 16. Sin migración: el campo es opcional.

**Despliegue desde el móvil.** `.github/workflows/deploy.yml` («Despliegue a producción», ejecución manual) reproduce `npm run deploy` con credenciales del entorno `production` de GitHub. La opción `firebase` publica solo Functions, reglas e índices; `frontend` solo el Worker; `todo`, ambos en ese orden. Despliega Functions y Worker desde el mismo commit para que `verify:deployment` coincida.

**Cuenta familiar: consentimiento, recuperación y borrado (protocolo 13):** dos callables nuevos. `acceptLegalTerms` guarda `parents/{uid}.legalConsent = { version, acceptedAt }` con hora del servidor; las reglas impiden que el navegador cree, cambie o borre ese campo. La versión vigente está en `functions/src/legalVersion.ts` y `src/lib/legal.ts` (una prueba exige que coincidan); subirla hace que cada familia vuelva a aceptar en `LegalConsentGate` antes de ver `/perfiles` o `/panel`. Las cuentas existentes ven esa pantalla al entrar por primera vez tras el despliegue. Si la web se publica antes que Functions (Workers despliega al fusionar; Firebase solo con `npm run deploy`), `acceptLegalTerms` no existe aún: la pantalla deja pasar a quien marcó la casilla y la vuelve a pedir en la siguiente visita, hasta que el servidor la registre. Un rechazo de permisos sí bloquea. `deleteAccount` exige un inicio de sesión de menos de 5 minutos (`auth_time`; Ajustes pide la contraseña), marca los perfiles como `deleting`, borra `parents/{uid}` con todas sus subcolecciones, los archivos bajo `parents/{uid}/` en Storage, los usuarios de Auth de las sesiones de cada hijo y, al final, el de la familia. Es idempotente: si falla a mitad, repetirla termina el trabajo. El login ofrece «¿Olvidaste tu contraseña?» (`sendPasswordResetEmail`, con el mismo mensaje exista o no la cuenta).

Antes de abrir al público: completa los campos marcados en `/privacidad` y `/terminos` con revisión legal, personaliza en Firebase Console → Authentication → Templates el correo de restablecimiento (remitente, idioma español, dominio de la acción) y activa la protección contra enumeración de correos. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 13.

**Tres clases más y calibración del repaso (protocolo 12):** Functions conoce `funcion-cuadratica`, `volumen-conos-esferas` y `probabilidad-condicional` (49 clases). El repaso diario elige problemas con `calibrationData.ts` (vacío hasta que haya datos: sin cambio de comportamiento). Sin migración. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 12.

**Rachas, errores en el repaso y tres clases nuevas (protocolo 11):** Functions conoce `interes-compuesto`, `progresiones` y `distancia-punto-medio` (46 clases), y el repaso diario lee las últimas 300 respuestas del perfil al empezar (consulta por `createdAt`, índice automático) para priorizar errores que se repiten; guarda la racha en `learningProgress/diario`. Sin migración. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 11.

**Repaso espaciado diario (protocolo 10):** Functions acepta `lessonId: "diario"` (acciones `begin`, `answer`, `hint` y `next`; `reveal` se rechaza), decide qué clases entran leyendo el avance y la ubicación del perfil, y guarda la agenda en `learningProgress/diario`. La primera sesión terminada de cada día de Lima da 2 estrellas. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 10.

**Clases de 3.° a 5.° de secundaria (protocolo 9):** seis clases nuevas (sistemas, crecimiento exponencial, trigonometría, dispersión, conteo y transformaciones; 43 en total). Functions debe conocer sus identificadores para registrar avance y la ubicación las incluye. Despliega frontend y Functions con `npm run deploy` desde la misma revisión y comprueba que `verify:deployment` anuncia el protocolo 9.

**Ubicación, diagnóstico de errores y CNEB (protocolo 8):** Functions acepta la evaluación de ubicación (`lessonId: "ubicacion"`, acciones `begin`, `answer` y `skip`) y guarda el diagnóstico de cada respuesta en `learningEvidence`. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 8. El análisis de preguntas se ejecuta aparte: `npm run functions:build && FIREBASE_PROJECT_ID=<proyecto> npm run analisis:items -- --desde AAAA-MM-DD` con credenciales de administración (`gcloud auth application-default login`); el informe queda en `informes/` (ignorado por Git) y solo contiene agregados.

**Análisis de preguntas en GitHub Actions (sin claves).** El flujo `Análisis de preguntas` (`.github/workflows/analisis-items.yml`) corre el día 1 de cada mes y a demanda (Actions → Análisis de preguntas → Run workflow, con `desde` y `minimo` opcionales). Publica el informe en el resumen de la ejecución y como artefacto durante 30 días. Se autentica con Workload Identity Federation, sin claves de cuenta de servicio, y se omite mientras falten estas **variables** del repositorio (Settings → Secrets and variables → Actions → Variables; no son secretos): `FIREBASE_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER` y `GCP_ANALYSIS_SERVICE_ACCOUNT`. Configuración única, desde una sesión con permisos de administración del proyecto:

```sh
PROJECT=<proyecto>; NUM=$(gcloud projects describe $PROJECT --format='value(projectNumber)')
gcloud iam service-accounts create maths-analisis --project $PROJECT --display-name "Análisis de preguntas (solo lectura)"
gcloud projects add-iam-policy-binding $PROJECT --member "serviceAccount:maths-analisis@$PROJECT.iam.gserviceaccount.com" --role roles/datastore.viewer
gcloud iam workload-identity-pools create github --project $PROJECT --location global
gcloud iam workload-identity-pools providers create-oidc maths --project $PROJECT --location global --workload-identity-pool github \
  --issuer-uri https://token.actions.githubusercontent.com \
  --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition "assertion.repository == 'dgarboleda/maths'"
gcloud iam service-accounts add-iam-policy-binding maths-analisis@$PROJECT.iam.gserviceaccount.com --project $PROJECT \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository/dgarboleda/maths"
```

**Calibrar con los datos.** El flujo genera además `informes/calibrationData.ts` (también en local con `--calibracion informes/calibrationData.ts [--minimo-calibracion 30]`). Para aplicarlo: revisa el informe (sección «Por clase» y alertas), copia el archivo a `functions/src/learning/calibrationData.ts`, abre un PR (las pruebas del catálogo y del repaso deben pasar) y despliega frontend y Functions desde la misma revisión. Las alertas «muy difícil», «errores no previstos» y «respuesta frecuente no prevista» se corrigen editando la pregunta (enunciado, opciones o `errors`), no con la calibración.

Valores de las variables: `GCP_WORKLOAD_IDENTITY_PROVIDER = projects/<NUM>/locations/global/workloadIdentityPools/github/providers/maths` y `GCP_ANALYSIS_SERVICE_ACCOUNT = maths-analisis@<proyecto>.iam.gserviceaccount.com`. La cuenta solo lee Firestore; la condición del proveedor limita el acceso a este repositorio. Los artefactos de un repositorio público son descargables por usuarios con acceso de lectura: el informe solo contiene agregados por pregunta y el número de perfiles.

**Aventuras por unidad y 37 lecciones (protocolo 7):** Functions acepta los identificadores de las siete aventuras y valida cada plan con las entradas de su definición; el frontend sin ese Functions no puede guardar las aventuras nuevas. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 7.

**Currículo de 32 lecciones y repaso mixto (protocolo 6):** Functions valida ahora los identificadores `repaso-{unidad}` y lee el avance de las clases de la unidad para decidir qué mezclar; el frontend sin ese Functions no puede abrir el repaso ni las clases nuevas. Despliega ambos con `npm run deploy` y comprueba que `verify:deployment` anuncia el protocolo 6.

**Contenido educativo v2 (protocolo 5):** el navegador y Functions comparten el catálogo de lecciones; al cambiar los bancos ambos deben desplegarse desde la misma revisión (`npm run deploy`) y anuncian el **protocolo 5**. El avance existente se migra automáticamente sin perder logros (ver [reorientación](reorientacion-aprendizaje.md#diseño-de-los-bancos-contenido-v2)).

Las pruebas llaman a los callables reales en el emulador y comprueban la clave del enlace, el formato v2 del hash, el contador, el rechazo durante el bloqueo, la expiración y los claims del token. El recorrido de navegador abre el enlace compartido en un contexto sin sesión del padre. Los tokens sintéticos usados por las pruebas de reglas siguen siendo útiles, pero no sustituyen estas comprobaciones.

## Estrellas y datos existentes

`updateStarBalance` autentica al padre o al hijo exacto, comprueba motivo/importe y escribe movimiento y saldo en una transacción. El hijo solo puede pedir premios positivos de hasta 30 estrellas por problema o 15 por boss, con un **tope diario de 1000** por sesión infantil (`starBalance/childDaily`, día UTC); al superarlo el callable responde `{ total, limited: true }` sin acreditar ni fallar, para que el juego continúe. El tope no se aplica a la sesión de la familia ni a los premios de las lecciones nuevas, que calcula el servidor. Los descuentos corresponden al padre y no pueden dejar el saldo negativo. El id de operación permite repetir una petición sin sumar dos veces. Los canjes usan un id estable derivado de la solicitud.

Los agregados nuevos llevan `schemaVersion: 1`. Si el documento no existe o pertenece a la versión anterior, la primera operación/lectura inicializa el saldo desde **todo el libro mayor en la misma transacción**. Así también se reparan los agregados antiguos que habían perdido el histórico. Dos premios simultáneos o un premio durante la migración se serializan por el documento de saldo.

`ensureStarBalanceSeeded(firestore, db, parentId, childId, true)` fuerza una reconciliación, únicamente con sesión del padre. El saldo normal no descarga el historial en cada pantalla.

Las reglas prohíben al hijo escribir `starLedger`/`starBalance` directamente. El padre conserva escritura directa (corrección manual, borrado y migraciones); si desalinea el agregado, la reconciliación lo recalcula. Los intentos (`attempts`) que crea la sesión infantil se validan en reglas: campos conocidos, tipos y `createdAt` igual a la hora del servidor. Las solicitudes de canje (`redemptionRequests`) de la sesión infantil también: solo `pendiente`, sin datos de resolución, `starsSpent` entero positivo que no supere `starBalance/total`, etiqueta de 1 a 120 caracteres y hora del servidor. Las reglas no pueden contar documentos, así que no limitan cuántas solicitudes pendientes acumula un perfil; la familia las rechaza desde Recompensas. La resolución de las preguntas sigue ocurriendo en el dispositivo: estas medidas protegen el alcance de la sesión y la integridad del saldo, pero no prueban criptográficamente que un niño haya resuelto una pregunta. Una economía que necesite resistencia completa a trampas requiere emitir y corregir desafíos en el servidor.

Los clientes anteriores a este cambio pueden fallar al intentar escribir estrellas directamente con sesión infantil tras actualizar las reglas. Publica backend/reglas/frontend en la misma ventana y pide recargar las pestañas antiguas; no mantengas deliberadamente esos clientes junto a las reglas nuevas.

## Eliminación y analítica

La eliminación marca primero el perfil con `deleting: true`. Reglas y Functions rechazan nuevas escrituras del hijo mientras se borran lotes de 450 documentos. Se incluyen `skillsProgress`, `attempts`, `starLedger`, `starBalance`, `redemptionRequests`, `placements`, `badges` y `records`. Si hay un fallo, reintenta el borrado como padre: el marcador conserva cerrado el acceso infantil.

La analítica del editor usa consultas indexadas por `skillId` y `createdAt`, limitadas a 201 documentos por módulo/hijo: muestra 200 y usa el adicional para señalar que hay más historial. Ya no descarta silenciosamente módulos más allá de los primeros 30. El resultado describe una muestra reciente, no el total de toda la vida. Despliega `firestore.indexes.json` y espera a que los índices estén listos.

## Telemetría y estado del despliegue

En producción los límites de error y las excepciones/rechazos globales envían a `/api/telemetry` contexto, nombre técnico, código y digest, junto con la versión del build añadida por el servidor. No se transmiten mensajes de error, stack traces, URL, ids, nombres, PIN ni el objeto `extra`. El navegador limita a diez envíos por carga y evita duplicar el mismo objeto de error.

El Route Handler exige mismo origen, JSON, campos permitidos y un cuerpo de hasta 2 KiB. Los eventos `client_error` quedan como JSON en Workers Logs, ya habilitado en `wrangler.jsonc`. Busca por `event` y `release`. Los datos recibidos siguen siendo telemetría del cliente, no una fuente de autenticación. Si se necesita limitar tráfico hostil desde clientes ajenos al navegador, configura una regla de rate limiting para esta ruta en la cuenta Cloudflare; el límite de pestaña no sustituye ese control.

`/api/health` y `deploymentStatus` exponen servicio, protocolo y commit, sin credenciales. `npm run verify:deployment` compara ambos contra Git (o `MATHS_RELEASE`). No certifica el contenido de las reglas ni de los índices: se publican juntos mediante `npm run deploy` y se verifican funcionalmente en las suites contra emuladores. La comprobación remota exige `MATHS_APP_URL`, `FIREBASE_PROJECT_ID` y, si cambia, `FIREBASE_FUNCTIONS_REGION`.

## Desarrollo y pruebas de producción

Para un entorno completamente local, añade a `.env.local`:

```dotenv
NEXT_PUBLIC_FIREBASE_EMULATORS=1
NEXT_PUBLIC_FIREBASE_API_KEY=demo-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-numerario.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-numerario
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=demo-numerario.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=000000000000
NEXT_PUBLIC_FIREBASE_APP_ID=1:000000000000:web:0000000000000000
```

`npm run perf` construye con estos valores, arranca `next start` y mide con Lighthouse login, nivel real y editor autenticados. No apunta al proyecto de producción. En CI las auditorías se reparten en dos runners con `PERF_GRUPO` (1: login, clase y aventura; 2: juego y editor), cada uno con su propia sesión; sin la variable se auditan todas. Las e2e se reparten por proyecto: escritorio en dos shards y móvil, que tarda casi el doble, en tres. Para depurar un solo grupo en local: `PERF_GRUPO=2 npm run perf`. La página de una clase no lleva el catálogo al navegador (en noviembre de 2026 pasó de 654 727 B a 522 480 B de JS; su presupuesto es de 560 000 B para detectar si el catálogo vuelve a entrar): el servidor le pasa solo la clase abierta y el cliente usa `src/lib/learning/core.ts` (motor e índice ligero, `lessonIndexData.ts`). Si cambian títulos, unidades o bases, regenera el índice con `npm run functions:build && npm run indice:lecciones`; `core.test.ts` falla si queda desfasado o si un componente de la clase vuelve a importar `domain`. Los informes completos están en los adjuntos de `performance-reports/playwright`. Para volver a compilar una publicación real, usa `.env.local` y las variables de build reales con `npm run build`.

## Dependencias y respaldos

Se retiraron la dependencia no usada `claude` y Lighthouse CI antiguo. Las mediciones usan Lighthouse directamente. Next y su configuración ESLint se actualizan juntos; las versiones compatibles de las otras dependencias quedan fijadas en los dos lockfiles. Los overrides de gRPC, glob de node-minify y uuid de gaxios corrigen dependencias transitivas concretas sin bajar Firebase ni Next a versiones mayores anteriores.

`npm run audit:security` comprueba los paquetes del frontend y Functions. Los informes completos incluyen herramientas de desarrollo aunque el control bloqueante se centre en avisos altos/críticos de ejecución. No se fuerza un cambio incompatible ni se suprime un aviso sin parche. Revisa las cadenas de `braces`/herramientas de build y OpenTelemetry en `security-reports/`; actualiza cuando el proveedor publique una corrección compatible.

El respaldo JSON conserva el formato existente. No es una copia de los bytes de Storage ni de las cuentas, intentos o saldos. La importación puede haber escrito parte del paquete si falla una etapa: conserva el archivo original, revisa el resultado y reintenta. No presentes ese archivo como recuperación completa del proyecto Firebase.

## Seguridad operativa

### Cabeceras HTTP

`next.config.ts` aplica a todas las rutas las cabeceras de `src/lib/securityHeaders.ts`: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (sin cámara, micrófono ni ubicación) y, fuera de local, HSTS de dos años. La CSP no usa nonces porque las páginas son estáticas (guía de Next 16, "Without Nonces"): admite `'unsafe-inline'` en scripts por la hidratación, pero solo permite conectar con Firebase y reCAPTCHA, prohíbe `<object>` y formularios externos, y `frame-ancestors 'none'` impide incrustar la app. Si añades un servicio externo (analítica, pagos, fuentes), agrégalo ahí; si no, el navegador lo bloqueará y la consola mostrará la directiva. Comprueba en producción con `curl -sI https://<dominio>/login`.

### App Check (en dos fases)

1. En Google Cloud → Security → reCAPTCHA crea una clave **de sitio web** con el dominio de producción (y el de previews si se prueban ahí). En Firebase Console → App Check, registra la app web con el proveedor reCAPTCHA Enterprise y esa clave.
2. Configura `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_KEY` en las variables de build de Workers (Production y Preview) y despliega. El cliente ya envía tokens; nada se rechaza todavía.
3. Durante unos días revisa App Check → métricas: el porcentaje de peticiones verificadas de Firestore, Storage y Functions debe acercarse al 100 %. Las no verificadas son clientes antiguos en caché o tráfico ajeno.
4. Activa la aplicación: en la consola, **Enforce** para Firestore y Storage; para Functions, crea `functions/.env.<proyecto>` con `ENFORCE_APP_CHECK=true` y despliega Functions (`functions/src/runtimeOptions.ts`). Para revertir, quita el enforce y vuelve a desplegar con `false`.

Los emuladores no usan App Check: el cliente no lo inicializa con `NEXT_PUBLIC_FIREBASE_EMULATORS=1` y Functions lo ignora en el emulador.

### Respaldos

El JSON de `/panel/archivo` no recupera el proyecto (ver arriba). Configura en el proyecto real:

```sh
P="$FIREBASE_PROJECT_ID"
# Recuperación a cualquier minuto de los últimos 7 días.
gcloud firestore databases update --database='(default)' --enable-pitr --project "$P"
# Copia diaria conservada 14 días.
gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=14d --project "$P"
# Storage: los objetos borrados se pueden recuperar durante 7 días.
gcloud storage buckets update "gs://$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET" --soft-delete-duration=7d
```

Restaurar crea una base nueva (`gcloud firestore databases restore --source-backup=… --destination-database=…`); se cambia a ella o se copian los documentos necesarios. Practica una restauración antes de abrir al público. El plazo máximo de las copias (14 días) es el que debe figurar en la política de privacidad como plazo de borrado en respaldos: una cuenta borrada desaparece de ellas al rotar.

### Alertas de gasto

```sh
gcloud billing budgets create --billing-account=<CUENTA> \
  --display-name="Math Quest mensual" --budget-amount=50USD \
  --threshold-rule=percent=0.5 --threshold-rule=percent=0.9 --threshold-rule=percent=1.0 \
  --filter-projects="projects/$FIREBASE_PROJECT_ID"
```

Ajusta el importe al uso esperado. Las alertas avisan por correo a los administradores de facturación, pero no cortan el servicio. Los límites que sí acotan el gasto ya están en el código: `maxInstances` en `recordLearningAction`, el tope diario de estrellas por perfil y el bloqueo de PIN.
