# Evaristo Cultural CMS

CMS propio de la revista Evaristo Cultural, pensado para reemplazar el WordPress actual.

## Requisitos

- Node.js según la versión indicada en `.nvmrc` (LTS, 22.12 o superior).
- MySQL 8.4 LTS, escuchando en el puerto 3308.

## Instalación

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/mareanovazquez/evaristo-cultural-cms.git
   cd evaristo-cultural-cms
   ```
2. Instalar las dependencias a partir del lockfile:
   ```bash
   npm ci
   ```
3. Copiar el archivo de ejemplo de variables de entorno y completar la clave:
   ```bash
   cp .env.example .env
   ```
   Editá `.env` y reemplazá `CAMBIAR_CLAVE` por la clave real del usuario de MySQL.

> Las claves y el archivo `.env` nunca se commitean. Solo se versiona `.env.example`, con valores de relleno.

## Variables de entorno (`.env`)

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | La base real (`evaristo_cms`). Prisma, el sitio, los tests de lectura. |
| `SHADOW_DATABASE_URL` | La base shadow que usa Prisma al crear migraciones. |
| `DATABASE_URL_DEV` | La base de desarrollo del panel y la API (`evaristo_cms_dev`). Se usa con `--base-dev`. |
| `DATABASE_URL_MIGRACION` | Usuario de escritura de la migración (ver más abajo). |
| `MEDIA_DIR` | Carpeta con los originales de las imágenes (ruta absoluta). Sin ella ni `MEDIA_DIR_SUBIDAS`, `/media/<clave>` responde 503. |
| `MEDIA_DIR_SUBIDAS` | Carpeta donde se guardan las imágenes subidas desde el panel (ruta absoluta; la API la crea en la primera subida). `/media` busca primero acá y después en `MEDIA_DIR`. Sin ella, subir responde 503. En desarrollo conviene una carpeta propia para no mezclar las pruebas con la muestra. |
| `RESPALDOS_DIR` | Carpeta de los respaldos diarios de `despliegue/respaldar.sh` (en el servidor, `/var/backups/evaristo`), para bajarlos desde el panel (pantalla «Respaldos», solo administrador). Solo se lee. Sin ella, la pantalla dice que no hay respaldos configurados (en desarrollo). |
| `MEDIA_DIR_VARIANTES` | Caché en disco de las variantes de tamaño (`/media/<clave>?w=N`, decisión 83; ruta absoluta, la API la crea en la primera variante). Carpeta propia, fuera de las otras dos: se puede borrar entera y se vuelve a generar a pedido. Sin ella, `?w` se ignora y se sirve el original. |
| `SITIO_URL` | Dirección pública del sitio, sin barra final (por ejemplo `https://evaristocultural.com.ar`). La usan el feed RSS de `/feed/` y el `<head>` de cada página (dirección canónica e imagen para redes) para las direcciones completas; sin ella, toman el origen del pedido (detrás de un proxy puede salir con `http://`: en el servidor tiene que estar). |
| `PORT` | Puerto del servidor único (3000 por defecto). |
| `NODE_ENV` | Con `production` la cookie de sesión lleva `Secure` y el sitio y el panel mandan `Strict-Transport-Security` (HSTS). |
| `TRUST_PROXY` | Proxies de confianza delante del servidor: un número (los que hay entre el servidor y quien visita, por ejemplo `1`), o una lista que Express entienda (`loopback`, `10.0.0.0/8`). Vacío: ninguno. Hace falta cuando se despliega detrás de un balanceador, para que el límite de intentos de ingreso cuente la dirección real de cada visitante. `true` no se acepta. |
| `PRUEBA_LAYOUT` | Con `1`, habilita `/prueba-layout/` fuera de `astro dev` (página temporal de pruebas). |
| `SMTP_HOST` | Servidor de correo saliente del hosting (formulario de contacto, `/contacto/`, y recuperación de contraseña del panel). Con él, los mensajes se mandan de verdad y hacen falta `CONTACTO_DESTINO` y `CORREO_REMITENTE`. Sin él: en desarrollo el mensaje se anota en la consola del servidor; en producción, `/api/contacto` responde 503. Una configuración incompleta corta el arranque con un mensaje claro. |
| `SMTP_PUERTO` | Puerto del SMTP (465 por defecto). |
| `SMTP_SEGURO` | `true` o `false`: TLS desde el principio. Por defecto, `true` con el 465 y `false` con otro (por ejemplo 587); sin TLS desde el principio se exige STARTTLS igual. |
| `SMTP_USUARIO`, `SMTP_CLAVE` | Usuario y clave del SMTP (van juntos). Solo en el `.env`. |
| `CONTACTO_DESTINO` | A quién le llegan los mensajes del formulario de contacto (el correo de la editorial). |
| `CORREO_REMITENTE` | Quién manda los correos del sitio: una dirección del dominio, por ejemplo `Evaristo Cultural <web@evaristocultural.com.ar>`. «Responder» le contesta a quien escribió (Reply-To). |

## Crear las bases en MySQL

Ejecutá esto con un usuario administrador de MySQL, reemplazando `CAMBIAR_CLAVE` por la clave elegida:

```sql
CREATE DATABASE evaristo_cms
  CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_ai_ci;
CREATE DATABASE evaristo_cms_shadow
  CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_ai_ci;

CREATE USER 'evaristo'@'localhost' IDENTIFIED BY 'CAMBIAR_CLAVE';

GRANT ALL PRIVILEGES ON evaristo_cms.* TO 'evaristo'@'localhost';
GRANT ALL PRIVILEGES ON evaristo_cms_shadow.* TO 'evaristo'@'localhost';
FLUSH PRIVILEGES;
```

## Base de datos (Prisma)

El esquema vive en `packages/compartido/prisma/schema.prisma` y la configuración en `packages/compartido/prisma.config.ts`, que lee `DATABASE_URL` y `SHADOW_DATABASE_URL` del `.env` de la raíz. El cliente generado queda en `packages/compartido/src/generated/` (no se versiona: se regenera con `db:generate`).

| Comando | Para qué sirve |
| --- | --- |
| `npm run db:generate` | Genera el cliente de Prisma a partir del esquema. Hay que correrlo después de `npm ci` y cada vez que cambie `schema.prisma`. |
| `npm run db:nueva -- <nombre>` | Crea una migración nueva **sin aplicarla** y le quita la intercalación fija (ver más abajo). Es la forma de crear migraciones en este proyecto. Usa la base shadow. |
| `npm run db:migrate` | `prisma migrate dev` a secas. No lo uses para crear migraciones (ver más abajo); sirve para comprobar que no haya deriva entre el esquema y la base. |
| `npm run db:deploy` | Aplica las migraciones ya versionadas sin crear nada nuevo (`prisma migrate deploy`). Es el que corresponde en un equipo nuevo o en producción. |
| `npm run db:verificar` | Revisa que la base, todas las tablas y todas las columnas de texto usen `utf8mb4_es_0900_ai_ci`. Sale con error si algo difiere. `_prisma_migrations` se excluye del chequeo (la crea Prisma) y se muestra solo como dato. |
| `npm run db:probar` | Inserta una fila de prueba con tildes y comillas tipográficas, la lee de vuelta, muestra la intercalación de la tabla y la borra. |

> El `.env` nunca se commitea. Las migraciones (`packages/compartido/prisma/migrations/`) sí se versionan.

### Intercalación y migraciones nuevas

El proyecto usa `utf8mb4_es_0900_ai_ci` (la ñ es una letra distinta de la n). Prisma, en cambio, escribe en cada `CREATE TABLE` la cláusula `DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`, y las tablas quedarían con esa intercalación en lugar de heredar la de la base.

Por eso **cada migración nueva se crea con `npm run db:nueva -- <nombre>`** y no con `migrate dev` a secas: el script genera la migración, le borra esa cláusula, avisa si todavía queda algún `COLLATE` y no la aplica. Después de revisar el SQL, se aplica con `npm run db:deploy` y se comprueba con `npm run db:verificar`.

### Base shadow

Prisma recrea la base shadow (`evaristo_cms_shadow`) con la intercalación por defecto del servidor cada vez que la usa, y eso no importa: solo cuenta la intercalación de `evaristo_cms`. Por eso `db:verificar` mira únicamente `evaristo_cms`.

### Recrear la base en otro equipo

1. Crear las bases y el usuario como se indica en la sección anterior. Las dos bases tienen que crearse con `utf8mb4_es_0900_ai_ci` **antes** de correr `db:deploy`; si no, las tablas heredarían otra intercalación.
2. Completar el `.env` a partir de `.env.example`.
3. Correr `npm ci`.
4. Correr `npm run db:generate`.
5. Correr `npm run db:deploy` para aplicar las migraciones existentes. (`db:migrate` es solo para crear migraciones nuevas durante el desarrollo.)
6. Correr `npm run db:verificar` para confirmar la intercalación.
7. Opcional: `npm run db:probar` para comprobar la conexión y la codificación.

> **Clon nuevo y `typecheck`:** el cliente de Prisma y los tipos de Astro no se versionan. Antes de correr `npm run typecheck` hay que correr `npm run db:generate` (genera `packages/compartido/src/generated/`) y `npx astro sync` dentro de `apps/sitio` (genera los tipos de `.astro/`). Sin eso el typecheck falla con errores de módulos que no existen.

### Pruebas

Desde la raíz: `npm run test:conversor` (conversor de WordPress a TipTap) y `npm run test:migracion` (migración, sin base de datos ni WordPress; en un clon nuevo, sin el baseline de `out/`, el test T02 se saltea con un aviso y la suite da 89 ok; con el baseline, donde T02 corre, da 90). Los dos delegan en `@evaristo/compartido`.

## Migración desde WordPress

El programa vive en `packages/compartido/scripts/migracion/`. Son **dos comandos separados**: `migrar.ts` solo simula y `migrar-escribir.ts` es el único que puede escribir. La escritura existe y está probada contra la base de pruebas; contra la base real está **deshabilitada** (`ESCRITURA_REAL_HABILITADA = false`) y este tramo no la cambia.

### Cómo se ejecuta cada modo

`--originales=<carpeta>` es la carpeta que contiene directamente los archivos originales (en la muestra, `uploads-muestra/originales`), no la carpeta padre: con la padre todas las imágenes salen como `original_faltante`.

| Modo | Comando | Qué hace |
| --- | --- | --- |
| Simular | `npm run migrar -w @evaristo/compartido -- --muestra --simular --originales=<carpeta>` (o `--ids=<wpId>`) | Lee WordPress (`127.0.0.1:3307`, solo lectura) y el CMS (`127.0.0.1:3308`, sesión `READ ONLY`), arma y valida el plan, mide las imágenes y escribe un informe en `packages/compartido/out/migracion/<fecha>-simular.json` y `.md` (ignorado por git). No escribe en ninguna base. Necesita los dos servidores arriba. |
| Escribir | `npm run migrar:escribir -w @evaristo/compartido -- (--muestra \| --ids=a,b \| --todos) --esperar-articulos=N --originales=<carpeta> [--abortar-al-primer-error] [--sobrescribir --esperar-sobrescribir=N] [--limpiar-taxonomia]` | Comando aparte. Con el interruptor en `false` sale con 2 y un mensaje claro **antes de abrir ninguna conexión**, de lectura o de escritura. No acepta `--simular` ni ninguna opción de destino. `migrar.ts` también se niega si se le pasa `--escribir`. |
| Tests sin base | `npm run test:migracion` | Puros: sin base de datos ni WordPress. |
| Tests con base | `npm run test:migracion-db -w @evaristo/compartido` (no existe en la raíz) | Vacían y cargan **solo `evaristo_cms_test`**. No usan WordPress ni la carpeta de originales (mediciones sintéticas desde el snapshot). Antes y después de cada test comprueban que `evaristo_cms` no cambió. `DATABASE_URL` debe apuntar a `evaristo_cms` (no a `evaristo_cms_test`): se usa solo para tomar usuario y clave y para los SELECT de control sobre `evaristo_cms`; el destino de escritura es la constante `DESTINO_PRUEBAS`. |
| Prueba de punta a punta | `npm run test:migracion-flujo -w @evaristo/compartido` | Corre el flujo completo de `migrar:escribir` (el mismo código del comando real) contra **`evaristo_cms_test`**, con las credenciales de `evaristo_migracion`. Necesita: WordPress en `127.0.0.1:3307` y el CMS en `127.0.0.1:3308`; `DATABASE_URL_MIGRACION` en el `.env`; que ese usuario tenga `SELECT`, `INSERT`, `UPDATE` y `DELETE` sobre `evaristo_cms_test` (además de `evaristo_cms`); y la carpeta de originales (por defecto `CMS-EVARISTO(ASSETS)/uploads-muestra/originales`, al lado de la carpeta del repositorio; u otra en la variable `ORIGINALES_PRUEBA`). Cubre un artículo solo, la muestra encima, repetir, un N incorrecto, la sobrescritura (UPDATE y DELETE), los permisos negativos del usuario (no puede crear tablas ni leer `evaristo_cms_shadow`) y que los informes no traen `@`, bios ni claves. Es una suite aparte para que `test:migracion-db` no dependa de ese usuario. Cifras esperadas de las suites: `test:migracion` 90 ok con el baseline de `out/` (89 sin él, con T02 salteado), `test:migracion-db` 43, `test:conversor` 24 + 41 + 10 + 33 y `test:migracion-flujo` 7. |
| Verificar lo escrito | `npm run verificar:escritura -w @evaristo/compartido -- (--id=N \| --ids=a,b,c \| --muestra \| --todos) [--wordpress=<base>] [--solo-estos] [--originales=<carpeta>]` (con `--todos`, los 2.654 de la migración completa) | Compara **`evaristo_cms`** con el plan de los artículos pedidos, **solo con `SELECT`** (el CMS y WordPress se abren con las mismas conexiones de solo lectura de la simulación, con la sesión `READ ONLY` verificada). Por artículo comprueba la fila (slug, estado, sección, categorías y principal, fecha, visitas, avisos, `altPendientes`), el cuerpo (JSON válido, `schemaVersion`, validado con `validate.ts` en modo migración y texto plano igual al del plan), los autores con su orden, las redirecciones (origen, 301, un solo destino que existe), las imágenes del cuerpo (`imagenId` existente y `src` coherente) y la de encabezado, que el artículo no tenga galería ni ficha técnica (el plan no las escribe) y que no haya correos de más (solo los que trae el propio plan, como el del cuerpo del 16691) ni texto de bio fuera de `autores.bio`. Sin `--solo-estos` suma los conteos globales de la base contra la suma del plan de los ids pedidos. Imprime una tabla OK/DIFERENCIA y sale con 0 sin diferencias, con 1 si las hay (un artículo pedido que no está en la base cuenta como diferencia) y con 2 si los argumentos no sirven. No tiene argumento de base: apunta siempre a `evaristo_cms`; contra `evaristo_cms_test` la misma función (`lib/verificar.ts`) se usa desde los tests (`test:migracion-db`). Nunca imprime correos, bios ni claves. |

`--todos` sigue sin estar implementado: `migrar:escribir --todos` sale con 2 por error de argumentos (primero pide `--esperar-articulos=N` y, con él, dice "no implementado en este tramo"), no por el interruptor. Los informes de escritura (`<fecha>-escribir.json` y `.md`) listan las filas por tabla (insertadas, sin cambios, difieren, sobrescritas), los conflictos, los artículos fallidos con su motivo y los ids reescritos por tipo (artículos, autores e imágenes); nunca llevan correos, bios ni valores de campos. La salida es distinta de 0 si hay artículos fallidos o conflictos.

Con `--ids=a,b` el plan trae solo lo de esos artículos: sus categorías, autores, imágenes, redirecciones (artículo y slug anterior) y las de autor de sus autores. Escribir un id y después los otros 34 deja la base igual a escribir los 35 de una vez (test D10).

**Texto plano (`articulos.textoPlano`).** Es el texto del cuerpo para el buscador y se deriva solo del cuerpo, con la función pura `textoPlanoDe` (`lib/utilidades.ts`): se puede regenerar en cualquier momento sin volver a leer WordPress, y lo único que cambia en la base es esa columna. Una línea por párrafo, título, ítem de lista, celda de tabla, cita y salto de línea; el texto de una nota al pie va en el lugar de la nota, sin partir la línea; los nodos de texto con marcas dentro de un párrafo se unen sin separar. Incluye los epígrafes de las imágenes y el autor y la fuente de las citas. No incluye el `alt` de las imágenes (es accesibilidad, no texto del artículo), los enlaces (`href`), los datos de los videos ni el guion blando U+00AD (se limpia en la fase 6).

### Modelo de seguridad

- **Destinos fijos.** Hay dos constantes en `lib/destinos.ts`: `DESTINO_REAL` (`127.0.0.1:3308`, `evaristo_cms`) y `DESTINO_PRUEBAS` (`127.0.0.1:3308`, `evaristo_cms_test`). Ningún flag, variable de entorno, argumento ni archivo construye un destino. `DATABASE_URL` solo se compara con el destino real para las lecturas (si no coincide, la corrida se niega). Los dos comandos solo conocen el destino real; `DESTINO_PRUEBAS` lo usan únicamente los tests.
- **Interruptor.** `ESCRITURA_REAL_HABILITADA = false` es una constante de código. Mientras valga `false`, abrir una conexión de escritura al destino real se niega siempre. Cambiarla es un cambio de código que se revisa y se commitea aparte.
- **Un solo comando escribe.** `lib/escribir.ts` es el único archivo que crea un cliente con escritura. Solo `migrar-escribir.ts` alcanza `correr-escritura.ts` y `escribir.ts`; `migrar.ts` no los alcanza ni indirectamente y nadie importa el comando nuevo (tests T16 y T22, que calculan el grafo de imports por su cuenta). El flujo posterior a las comprobaciones previas vive en `lib/flujo-escribir.ts`, que solo importan `migrar-escribir.ts` y los tests. Tras conectar se verifican `@@port`, `DATABASE()`, la versión (8.4) y `@@session.transaction_read_only`.
- **Dependencias inyectables solo desde los tests.** El flujo es una función que recibe sus dependencias (destino, interruptor, terminal, lectura de línea y conexiones) y devuelve el código de salida. El comando real usa siempre `dependenciasReales()`, que arma las constantes `DESTINO_REAL` y `ESCRITURA_REAL_HABILITADA`, y solo esas quedan registradas como reales (un registro que no se exporta: un objeto armado o copiado desde afuera no pasa por real). Con dependencias que no son las reales el flujo se niega, antes de leer credenciales y de conectar, si el destino es `DESTINO_REAL` o no es `DESTINO_PRUEBAS` (comparación por identidad de objeto). Las dependencias de prueba están en `tests/` y ningún archivo de producción las importa (T22, T24 y T25).
- **Credenciales de solo datos.** El comando de escritura toma el usuario y la clave **solo** de `DATABASE_URL_MIGRACION` (host, puerto y base salen de la constante del destino). Si falta o está mal formada, error y salida 2 antes de abrir nada. Nunca hay respaldo a `DATABASE_URL` y nunca se imprime la clave. `DATABASE_URL` queda para las lecturas y los tests. La conexión de escritura (y solo ella) abre el adaptador con `allowPublicKeyRetrieval`, porque con la caché de autenticación fría de `caching_sha2_password` la primera conexión necesita la clave pública del servidor; es aceptable porque el host es la constante `127.0.0.1`.
- **Orden de las comprobaciones**, todas antes de abrir una conexión de escritura: argumentos válidos, interruptor, credenciales, `--esperar-articulos=N` igual a la cantidad de artículos del plan y, para el destino real, terminal interactiva y tipear el nombre de la base. Se muestra siempre el resumen del plan (sin correos ni bios).
- **No se pisa lo existente.** Categorías, autores, imágenes y artículos que ya existen se comparan con el plan: iguales, no se tocan (ni `actualizadoEn`); distintos, se omiten y se informan los **nombres** de los campos. Una clave de imagen de otro `wpId`, un slug de autor de otra fila y una redirección con otro destino son conflictos y no se pisan nunca, ni siquiera con sobrescritura. Para un artículo que ya existe ("sin cambios" o "difiere") se insertan las redirecciones que faltan; una redirección existente nunca se pisa.
- **Limpieza de la taxonomía vieja** (`--limpiar-taxonomia`, decisión 87). Después de escribir los artículos, en una transacción aparte: borra las secciones y categorías que no son del modelo nuevo y no tienen artículos, deja nombre y orden de las secciones como `src/secciones.ts` y crea las que falten. Nunca borra lo que tenga artículos (lo informa y sale con 1). La simulación muestra siempre la limpieza prevista, en la terminal y en el informe.
- **Ensayo general** (decisión 88). `npm run ensayo:preparar -w @evaristo/compartido` deja en `evaristo_cms_test` una copia de la real con el esquema de hoy (respaldo con `mysqldump --result-file`, migraciones y `db:sembrar`); `npm run ensayo:migrar -w @evaristo/compartido -- <los argumentos de migrar:escribir>` corre ahí el mismo flujo, con `evaristo_migracion`. Mientras dura el ensayo no correr `test:migracion-db` ni `test:migracion-flujo` (vacían esa base).
- **Sobrescritura.** Solo `--sobrescribir --esperar-sobrescribir=N` reescribe lo que difiere. N es el **total** de filas que se reescribirían (artículos + autores + imágenes que difieren) y es lo único que el CLI compara: N contra ese total. Las listas de ids por tipo (artículos, autores, imágenes) no se pasan por línea de comandos: las recalcula el programa y son una segunda comprobación contra cambios entre la confirmación y la escritura (`escribir.ts:517-521`). Si N o esa segunda comprobación no coinciden, no se escribe nada (ni categorías). Sin sobrescritura confirmada no se reescribe ninguna fila de ningún tipo.
- **Un artículo, una transacción** (30 s). Si uno falla se deshace solo ese y la corrida sigue (o corta ahí con `--abortar-al-primer-error`).

### Primera escritura real

Paso a paso. **El interruptor NO se cambia en este tramo**: todo lo que sigue queda preparado y documentado, pero `ESCRITURA_REAL_HABILITADA` sigue en `false`.

1. **Respaldo y pruebas.** Hacer un respaldo de `evaristo_cms` (`mysqldump`) y guardarlo fuera del repositorio. Después, `npm run db:verificar`, `npm run test:migracion` y `npm run test:migracion-db -w @evaristo/compartido`: todo verde.
2. **Crear el usuario de solo datos** (lo hace una persona con privilegios, fuera de este repositorio). Tiene que tener únicamente `SELECT`, `INSERT`, `UPDATE` y `DELETE` sobre `evaristo_cms.*`, y nada más: ni DDL, ni `GRANT OPTION`, ni acceso a otras bases.
3. **Definir `DATABASE_URL_MIGRACION` en el `.env`** (por ejemplo `mysql://usuario:clave@127.0.0.1:3308/evaristo_cms`; solo se usan el usuario y la clave). El `.env` no se versiona. Con esa variable en el entorno se pueden revisar los privilegios en solo lectura: `SHOW GRANTS FOR CURRENT_USER()`.
4. **Ensayar la simulación** con el artículo elegido, con los dos servidores arriba: `npm run migrar -w @evaristo/compartido -- --ids=<wpId> --simular --originales=<carpeta>`. Revisar el informe: cero bloqueantes, cero problemas de artículo, conflictos entendidos. Conviene empezar por un artículo corto y sin imágenes de cuerpo.
5. **Commit aparte, solo ese cambio**, que pone `ESCRITURA_REAL_HABILITADA = true` en `lib/destinos.ts`. Se revisa antes de ejecutar.
6. **Ejecutar** desde una terminal interactiva: `npm run migrar:escribir -w @evaristo/compartido -- --ids=<wpId> --esperar-articulos=1 --abortar-al-primer-error --originales=<carpeta>`. Necesita los dos servidores arriba (WordPress en `127.0.0.1:3307` y el CMS en `127.0.0.1:3308`), porque el plan se arma leyendo de ambos. Muestra el resumen del plan y pide tipear el nombre de la base (`evaristo_cms`).
7. **Verificar en solo lectura**: revisar el informe `-escribir` y correr `npm run verificar:escritura -w @evaristo/compartido -- --id=<wpId>` (o `--muestra`), que tiene que dar 0 diferencias. No se vuelve a correr `migrar:escribir` contra la base real: la idempotencia (todo "sin cambios") ya está probada contra `evaristo_cms_test` por `test:migracion-flujo` (caso F-c).
8. **Volver el interruptor a `false`** y commitearlo. Para el resto de la muestra se repite con más ids (o `--muestra --esperar-articulos=35`) siguiendo el mismo camino.

## Modelo de datos

Hoy el esquema tiene el núcleo del contenido y sus complementos:

| Tabla | Qué guarda |
| --- | --- |
| `secciones` | Las secciones de la revista (al principio 17 públicas y `sin-asignar`, que es interna), con su `orden` en el menú. Se cargan con `db:sembrar` y después las administra el administrador desde el panel. |
| `categorias` | Las categorías de los artículos. |
| `autores` | Los autores, incluidos los que son solo texto (por ejemplo, una redacción). |
| `articulos` | Los artículos: cuerpo en JSON de TipTap, texto plano para el buscador, estado, fechas, sección y categoría principal. |
| `articulos_categorias` | Relación entre artículos y categorías. |
| `articulos_autores` | Relación entre artículos y autores, con el orden en que aparecen. |
| `imagenes` | Biblioteca de imágenes: clave del archivo original (ruta relativa en el almacenamiento), nombre original, tipo, medidas, tamaño, hash SHA-256 e id del adjunto de WordPress. |
| `articulos_galeria` | Galería de cada artículo: imagen, orden, texto alternativo y epígrafe. |
| `fichas_tecnicas` | Ficha técnica del libro reseñado (una por artículo; todos los campos son opcionales). |
| `usuarios` | Usuarios del panel, con rol `REDACTOR`, `EDITOR` o `ADMINISTRADOR` y la contraseña con `scrypt`. Se crean con `npm run usuario:crear`. |
| `sesiones` | Sesiones del panel: solo el SHA-256 del código de la cookie, el usuario y el vencimiento. |
| `articulos_borradores` | Cambios sin publicar de un artículo ya publicado (una fila por artículo): el autoguardado del panel va acá y el sitio sigue mostrando lo publicado. |
| `redirecciones` | Redirecciones desde las URLs viejas de WordPress hacia un artículo, un autor o un destino manual. |

Columnas nuevas en `articulos`: imagen de encabezado (con texto alternativo, crédito y punto focal), datos para redes (descripción e imagen que reemplazan a la bajada y al encabezado) y `altPendientes`, la cantidad de imágenes con texto alternativo pendiente. En `autores`: foto (con texto alternativo y punto focal).

`articulos.visitasWp` guarda el contador de visitas de WordPress (`cb_visit_counter`): un dato de archivo de solo lectura (cerca de 4,1 millones de visitas en total, máximo 27.177 por artículo). Se carga al migrar, no se incrementa y es `null` en los artículos nuevos. Por decisión del 13/10/2026 no se muestra en el sitio público ni en el panel; se trae a pantalla solo si más adelante hace falta.

El texto alternativo del encabezado, de la galería y de la foto del autor vive en cada uso y no en la biblioteca de imágenes: la misma imagen puede usarse en varios lugares con textos distintos.

> `PruebaConexion` es un modelo temporal para probar la conexión y se va a eliminar.

### Convenciones

- Los nombres de tabla van en minúscula y se fijan con `@@map("...")` en cada modelo. MySQL en Windows guarda los nombres de tabla en minúscula y en Linux respeta las mayúsculas, así que en Windows un error de mayúsculas no se vería. `npm run db:verificar` lee `schema.prisma` y falla si algún modelo (salvo `PruebaConexion`) no tiene un `@@map` en minúscula.
- Las migraciones se crean siempre con `npm run db:nueva -- <nombre>` (ver "Intercalación y migraciones nuevas").
- Las relaciones usan `Restrict` para no dejar borrar una sección, categoría o autor en uso, y `Cascade` en las tablas intermedias, la galería, la ficha técnica y las redirecciones, que se borran junto con el artículo (o con el autor, en el caso de sus redirecciones). Una imagen en uso como encabezado, en la galería, en los datos para redes o como foto de un autor tampoco se puede borrar (`Restrict`).

### Scripts del modelo

| Comando | Para qué sirve |
| --- | --- |
| `npm run db:sembrar` | Carga inicial de las secciones (definidas en `packages/compartido/src/secciones.ts`): crea las que faltan y no toca las que ya existen (desde el 23/10/2026 el administrador las renombra, ordena y borra desde el panel). |
| `npm run db:probar-modelo` | Prueba el modelo contra la base real: relaciones, orden de autores, fechas en UTC, cuerpos grandes, imágenes y sus usos, ficha técnica, usuarios, redirecciones, restricciones y unicidad. Todo lo que crea lo borra al final y no toca las secciones sembradas. |

### API del panel (fase 4)

Todas las rutas de `/api/admin` exigen una sesión de editor o administrador y que el pedido venga del propio sitio:

- `GET /api/admin/articulos` (filtro por estado, búsqueda por título y paginación), `GET /api/admin/articulos/:id`, `POST /api/admin/articulos` (siempre crea un BORRADOR), `PUT /api/admin/articulos/:id` (cada guardado manda la `version` que se abrió; si otra persona guardó antes, responde 409 y no pisa nada), `DELETE /api/admin/articulos/:id/borrador` (descarta los cambios sin publicar) y `GET /api/admin/catalogos`.
- Un BORRADOR se guarda directo; uno publicado o programado va a su borrador de cambios y se ve en el sitio recién cuando se publica.
- Ingreso: `POST /api/auth/ingresar`, `POST /api/auth/salir` y `GET /api/auth/yo`.
- La API nunca devuelve `visitasWp`: hay que usar `select` explícito en cada consulta y no devolver el artículo completo.
- Detalle y decisiones en `docs/estado-fase4.md`.

## Servidor único (Express 5 + Panel + Astro)

Todo corre en **un solo proceso de Node** (`apps/api`):

- Express 5 atiende la API bajo `/api`. Cualquier otra ruta de `/api` responde un 404 en JSON.
- El panel de administración (React + Vite) se sirve bajo `/admin` (ver la sección siguiente).
- Para todo lo demás, Express sirve los archivos estáticos del sitio y delega en el handler SSR de Astro (adaptador `@astrojs/node` en modo `middleware`), tomado de `apps/sitio/dist/server/entry.mjs`.
- Escucha solo en `127.0.0.1`, puerto 3000 (se cambia con la variable `PORT`). El `.env` se carga con `--env-file` de Node, sin `dotenv`.
- Si el sitio todavía no se compiló, la API funciona igual y el resto responde 503 con "Falta compilar el sitio: corré npm run build:sitio".
- El orden en el servidor es: `/api`, después `/admin` y por último Astro (archivos estáticos y SSR) para todo lo demás.

### Cómo arrancar todo en local

1. Arrancar MySQL (puerto 3308).
2. `npm ci`
3. `npm run db:generate`
4. `npm run dev` (compila el sitio y el panel, y arranca el servidor)

Después abrir:

- http://127.0.0.1:3000/ : el sitio (hoy, los 12 últimos artículos publicados; la portada real es la fase 5). Los artículos están en `/AAAA/MM/DD/slug/`, los autores en `/author/<slug>/`, las secciones en `/seccion/<slug>/` y las categorías en `/categoria/<slug>/`.
- http://127.0.0.1:3000/admin/ : el panel de administración (ingreso y listado de artículos).
- http://127.0.0.1:3000/api/salud : responde `{"estado":"ok","filas":N}`, o 503 con `{"estado":"error"}` si la base falla.

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Compila el sitio y el panel, y arranca el servidor único. **Ni el sitio ni el panel se recompilan solos**: para ver cambios hay que volver a correr `npm run dev` (o el build correspondiente; el panel no necesita reiniciar el servidor). Para trabajar el panel con recarga en caliente, usá `npm run dev:panel`. |
| `npm run build` | Compila el sitio y después el panel. |
| `npm run build:sitio` | Compila el sitio de Astro en `apps/sitio/dist/` (no se versiona). |
| `npm run build:panel` | Compila el panel con Vite en `apps/panel/dist/` (no se versiona). |
| `npm run dev:panel` | Servidor de desarrollo de Vite para el panel, con recarga en caliente (ver más abajo). |
| `npm run dev:sitio` | `astro dev` del sitio solo, en http://127.0.0.1:4321, con recarga en caliente y el `.env` cargado. No incluye la API. |
| `npm run test:redirecciones` | Pruebas puras del manejador de redirecciones, de las URLs viejas de WordPress que no están en la tabla (etiquetas, feeds, `?p=`, uploads, páginas fijas; decisión 85) y del armado del feed RSS. |
| `npm run test:media` | Pruebas puras de la ruta `/media/<clave>` y de sus variantes de tamaño `?w=N` (archivos e imágenes temporales generadas con `sharp`, sin base). |
| `npm run test:media-originales -- --originales="<carpeta>"` | Comprueba `/media` contra la base real (solo lectura) y la carpeta de originales: bytes y SHA-256 de las 200 imágenes. |
| `npm run test:articulos -- --originales="<carpeta>"` | Recorre la vista pública de los artículos de la base (solo lectura; requiere `build:sitio`): 200 en la URL canónica, 301 si la fecha o la barra no coinciden, 404 para lo no publicado. |
| `npm run test:autores -- --originales="<carpeta>"` | Recorre las páginas de autores y el listado contra la base (solo lectura; requiere `build:sitio`). |
| `npm run test:redirecciones-base` | Recorre las redirecciones de la tabla contra la base real (solo lectura; requiere `build:sitio`). |
| `npm run test:humo -- --originales="<carpeta>"` | Prueba de humo del sitio completo contra la base real (solo lectura; requiere `build:sitio`). |
| `npm run test:fase3` | Compila el sitio y corre las suites de la fase 3 (renderizador, `/media`, redirecciones, artículos, autores y humo). Necesita `MEDIA_DIR` en el entorno o en el `.env`. |
| `npm run test:secciones -- --originales="<carpeta>"` | Recorre las páginas de sección contra la base (solo lectura; requiere `build:sitio`). |
| `npm run test:categorias -- --originales="<carpeta>"` | Recorre las páginas de categoría y comprueba la volanta como enlace (base en solo lectura; requiere `build:sitio`). |
| `npm run dev:desarrollo --workspace=@evaristo/api` | Arranca la API contra `evaristo_cms_dev` (la base de desarrollo del panel). |
| `npm run usuario:crear -- --base-dev --email=… --nombre=… --rol=EDITOR|ADMINISTRADOR` | Crea un usuario del panel; pide la contraseña por teclado. |
| `npm run imagenes:externas -w @evaristo/api -- (--base-dev \| --base-real) --carpeta=<originales> [--escribir]` | Baja las imágenes del cuerpo que apuntan a otros sitios (lista fija y revisada en `herramientas/imagenes-externas.ts`, decisión 90) y las guarda en la carpeta de los originales con su fila en `imagenes`. Sin `--escribir` solo muestra lo que haría. En la real, `--escribir` exige `ESCRITURA_REAL_HABILITADA = true` (ceremonia de la decisión 50) y tipear el nombre de la base. Prueba: `npm run test:imagenes-externas` (contra `_dev`, sin red). |
| `npm run test:busqueda` | Buscador del sitio contra `evaristo_cms_dev` (necesita `npm run build:sitio`): cómo se entiende lo escrito, título, bajada, texto y autor, frases, relevancia, paginación y escape. |
| `npm run test:novedades` | Novedades del sitio contra `evaristo_cms_dev`: página, etiqueta, bloque de la portada, menú y pie. |
| `npm run test:carrusel` | Comportamiento del carrusel de la portada sin navegador (jsdom con el script real): teclado, deslizar, avance automático y pausas, «reducir movimiento». Necesita `npm run build:sitio`. |
| `npm run test:portada` | Portada y «Últimas publicaciones» contra `evaristo_cms_dev` (necesita `npm run build:sitio`): carrusel, banda, bloques de sección, sin repetidos, sin programados ni borradores. |
| `npm run test:seguridad` | Cabeceras de seguridad del panel y del sitio (política de contenido, hashes de los scripts, HSTS en producción y proxies de confianza); necesita `npm run build`. |
| `npm run test:admin-revision` | Revisión de la migración contra `evaristo_cms_dev`: tablero, filtros, marcar avisos como revisados, asignar sección y eliminar borradores (crea y borra datos temporales y deja los avisos como estaban). |
| `npm run test:admin-clasificacion` | Secciones y categorías del panel contra `evaristo_cms_dev`: permisos, direcciones con redirección, orden del menú (mirando el sitio), eliminar y unir (crea y borra datos temporales y deja el orden como estaba). |
| `npm run test:admin-autores` | Autores del panel contra `evaristo_cms_dev`: permisos, bio, redes, foto, dirección con redirección, eliminar y unir (crea y borra datos temporales). |
| `npm run test:admin-usuarios` | Usuarios, roles y propiedad de los artículos contra `evaristo_cms_dev` (crea y borra usuarios, fichas y artículos temporales). |
| `npm run test:auth` | Pruebas de la autenticación y de la recuperación de contraseña (sin base). |
| `npm run test:head` | El `<head>` para buscadores y redes (dirección canónica, descripción, imagen para Open Graph) y la redirección de las páginas sin barra final (sin base). |
| `npm run test:contacto` | Formulario de contacto: validación, ruta, origen, límite, trampa y el correo que arma nodemailer (sin base ni correo). |
| `npm run test:auth-base` | Ingreso, sesiones y recuperación de contraseña contra `evaristo_cms_dev` (crea y borra un usuario temporal). |
| `npm run test:admin-articulos` | Listado de artículos del panel contra `evaristo_cms_dev` (crea y borra un usuario temporal). |
| `npm run test:admin-edicion` | Edición de artículos del panel contra `evaristo_cms_dev` (crea y borra datos temporales; guarda los 35 como borrador de cambios sin alterar lo publicado). |
| `npm run test:admin-imagenes` | Biblioteca de imágenes del panel (`GET /api/admin/imagenes`) contra `evaristo_cms_dev` (solo lee). |
| `npm run test:admin-publicacion` | Publicar, programar, publicar cambios y despublicar contra `evaristo_cms_dev`, mirando también lo que muestra el sitio compilado (hace falta `npm run build:sitio`; crea y borra datos temporales). |
| `npm run test:admin-galeria-ficha` | Galería de imágenes y ficha técnica en la edición contra `evaristo_cms_dev`, mirando también el sitio compilado (hace falta `npm run build:sitio`; crea y borra datos temporales). |
| `npm run test:admin-subida` | Subida y borrado de imágenes (`POST` y `DELETE /api/admin/imagenes`) contra `evaristo_cms_dev`, con imágenes armadas con `sharp` y carpetas temporales (crea y borra datos temporales; no toca la muestra). |
| `npm run test:editor` | Editor del panel con TipTap sobre jsdom: 20 pruebas y la ida y vuelta de los 35 cuerpos de `evaristo_cms_dev` (solo lee). |
| `npm run test:pantalla` | Pantallas del panel (edición, usuarios, autores, secciones y categorías, revisión y menú lateral) montadas en jsdom con la API simulada (sin base ni servidor). |
| `npm run start --workspace=@evaristo/api` | Arranca el servidor único sin compilar nada antes (pensado para producción). |

> **Apagado ordenado:** el servidor atiende SIGINT y SIGTERM (cierra el servidor y desconecta Prisma), pero en Windows no se puede probar porque ahí las señales terminan el proceso sin pasar por los handlers. Se prueba en Linux al desplegar.
>
> **Charset UTF-8:** lo pone el middleware de Astro (`apps/sitio/src/middleware.ts`) en todas las páginas HTML, así que las páginas nuevas no necesitan declararlo.

## Panel de administración (/admin)

El panel es una app React + Vite + TypeScript con `react-router` (`apps/panel`). **Hoy tiene la pantalla de ingreso y el listado de artículos** (con solapas por estado, búsqueda y paginación); todavía no abre ni edita artículos (el editor es el paso 4 de la fase 4, ver `docs/estado-fase4.md`).

**Para probarlo en desarrollo** (contra la base `evaristo_cms_dev`, que se arma según `docs/glosario-comandos-bases.md`): `npm run build:panel`; crear un usuario con `npm run usuario:crear -- --base-dev --email=<email> --nombre="<nombre>" --rol=ADMINISTRADOR` (pide la contraseña por teclado); arrancar la API con `npm run dev:desarrollo --workspace=@evaristo/api` y abrir http://127.0.0.1:3000/admin/.

- **En producción:** `npm run build:panel` genera `apps/panel/dist/` y el mismo servidor Express lo sirve en http://127.0.0.1:3000/admin/. `/admin` (sin barra) redirige a `/admin/`, y cualquier ruta interna sin extensión (por ejemplo `/admin/articulos`) devuelve el `index.html` del panel. Una ruta con extensión que no existe da 404. Si el panel no está compilado, `/admin` responde 503 con "Falta compilar el panel: corré npm run build:panel"; el sitio y la API siguen funcionando, y el servidor lo comprueba en cada pedido, así que no hace falta reiniciarlo después de compilar.
- **En desarrollo, con proxy:** con el servidor Express arriba (`npm run dev` o `npm run start --workspace=@evaristo/api`), correr `npm run dev:panel` en otra terminal. Vite queda en http://127.0.0.1:5173/admin/ con recarga en caliente y reenvía `/api` al puerto 3000. El puerto 5173 es fijo: si está ocupado, Vite falla en lugar de cambiar de puerto.
- **Sin indexación:** todo lo que se sirve bajo `/admin` lleva el encabezado `X-Robots-Tag: noindex, nofollow`, y el HTML del panel incluye `<meta name="robots" content="noindex, nofollow">`.

## Estructura de carpetas

```
evaristo-cultural-cms/
├── apps/
│   ├── sitio/        # Sitio público (Astro)
│   ├── panel/        # Panel de administración (React + Vite), servido en /admin
│   └── api/          # Servidor único (Express 5): /api, /admin y el sitio de Astro
├── despliegue/       # Servidor: systemd, Caddy, MySQL, respaldos y actualización (docs/guia-despliegue.md)
└── packages/
    └── compartido/   # Tipos, editor, renderizador, validador, conversor y schema de Prisma
```

Es un monorepo con npm workspaces. Para chequear los tipos de todos los paquetes:

```bash
npm run typecheck
```

## Cómo seguir en otro equipo

1. Al terminar cada sesión de trabajo, subir todo a GitHub (`git push`).
2. En el equipo nuevo, instalar Node (la versión de `.nvmrc`) y MySQL 8.4 en el puerto 3308.
3. Clonar el repositorio y correr `npm ci`.
4. Crear el `.env` a partir de `.env.example` y completar la clave. Las claves nunca se commitean.
5. Crear las bases de datos siguiendo la sección anterior.
6. Correr `npm run db:generate` y `npm run db:deploy` (ver la sección de base de datos).

### Windows 11: Control Inteligente de Aplicaciones

En Windows 11, el Control Inteligente de Aplicaciones (Smart App Control) puede bloquear el binario nativo del compilador de Astro y hacer fallar `astro build` y `astro dev` con el error 4551 ("Una directiva de Control de aplicaciones bloqueó este archivo"). Para comprobarlo antes de empezar, después de `npm ci`:

```bash
node -e "require('./node_modules/@astrojs/compiler-binding-win32-x64-msvc/astro.win32-x64-msvc.node'); console.log('carga OK')"
```

Si falla, revisá Seguridad de Windows → Control de aplicaciones y navegador → Control Inteligente de Aplicaciones. Desactivarlo es decisión de cada uno: en muchas versiones no se puede volver a activar sin restablecer Windows. Si la máquina la administra una organización, no se toca.
