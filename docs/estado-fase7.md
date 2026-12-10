# Fase 7: migración completa y lanzamiento

Estado al 7/12/2026. Lo duradero de la fase 7. El plan con el que se llegó hasta acá, etapa por etapa, está en `plan-proximos-pasos.md` (temporal); las decisiones, en `plan-implementacion.md` (79 a 91); la guía para instalar el sitio, en `guia-despliegue.md`; los pendientes técnicos, en `pendientes.md`; lo manual para después del lanzamiento, en `tareas-con-el-sitio-corriendo.md`.

## Dónde estamos

**La migración está hecha y verificada (7/11/2026), y el despliegue está preparado (11/11/2026).** Falta el lanzamiento: la editorial aprobó el VPS el 27/11/2026, y la elección del proveedor y la configuración empiezan el lunes 30/11/2026.

**Esperando a la editorial:**
- ~~que elija el hosting~~: **Roxana dio el OK al VPS (27/11/2026).** La búsqueda del proveedor y la configuración arrancan el lunes 30/11/2026, siguiendo `guia-despliegue.md` (requisitos en «Lo que falta para el lanzamiento», punto 1; el correo, en «Antes de empezar: el correo» de la guía);
- el texto de «Quiénes somos» sobre la revista (hoy está la presentación de Evaristo Editorial, en la versión que pasó Mariano el 27/11/2026; falta la mención a Evaristo Cultural, que Mariano ya le pidió a Roxana);
- los datos para el correo del formulario de contacto: el correo de la editorial donde tienen que llegar los mensajes (llegan con «Responder» a quien escribió; no hay pantalla de gestión), y de dónde sale el correo con un VPS (la editorial **no tiene** casillas `@evaristocultural.com.ar`, 5/12/2026; se ve con lo que ofrezca el proveedor): lo que hay que averiguar y las opciones están en `guia-despliegue.md`, «Antes de empezar: el correo» (27/11/2026);
- la devolución sobre los cambios del front «menos lavado».

**Hecho el 5 y 6/12/2026 (cierre de la jornada, 6/12):**
- **Correcciones (decisión 93):** las fases A a E definidas; A y B hechas y verificadas en la real (respaldo `evaristo_cms-jornada-correcciones-2026-12-06T0151Z.sql`; administrador de Mariano creado; 5 textos alternativos «null»; títulos de 767, 774 y 198). Las 44 direcciones numéricas y las palabras dudosas en títulos pasan a la fase E.
- **Panel** (detalle en `estado-fase4.md`, paso 8): ventana de confirmación propia en lugar de `window.confirm`; Inter y Fraunces servidas desde el panel; la hora con «am» y «pm»; «Editar» y «Ver en el sitio» como botones de ícono en el listado; íconos de Lucide (con la licencia ISC en el panel y en el sitio); sin scroll de costado en el celular. `test:pantalla`: 101.
- **Correo:** la editorial no tiene casillas `@evaristocultural.com.ar`; se ve con el proveedor del VPS.
- Sin push (lo hace Mariano). `ESCRITURA_REAL_HABILITADA` sigue en `false` (no se usó: las correcciones van por el panel).

**Hecho el 11/11/2026:**
- **Para la editorial**, por si se arrepiente de algo o le pasa algo al equipo: el paquete de garantía de WordPress (base y `uploads`, con `LEEME` y hashes) y la copia navegable sin conexión de los 2.637 publicados, los dos ya en Drive, compartidos con la directora.
- **Sitio:** la página de contacto con su formulario (front, API y envío por SMTP con `nodemailer`), «Quiénes somos» con texto provisorio, «Autores» solo en el footer, campos de formulario con fondo #f5f5f3, y **el `<head>` para buscadores y redes** (canónica, descripción, Open Graph con la imagen de cada nota) con **la redirección de las páginas sin barra final** (punto 6).
- **Panel:** **recuperación de contraseña por correo** (decisión 92): «¿Olvidaste tu contraseña?» en el ingreso, enlace que vale una hora y una sola vez, con el mismo SMTP del formulario. Su migración, `recuperacion_clave`, está aplicada en `_dev`, `_test` y **la real** (con aprobación y respaldo previo: `CMS-EVARISTO(ASSETS)\respaldos\evaristo_cms-antes-recuperacion-clave-2026-11-11T2024Z.sql`; los datos no cambiaron).
- **Base:** Prisma conecta solo después de reiniciar MySQL (decisión 91).
- **Despliegue:** la guía para un VPS genérico y los archivos de `despliegue/`, con los respaldos y la prueba de restauración probados en la Lenovo.

**Lo que sigue (no depende del proveedor):**
0. **Correcciones del contenido migrado antes de lanzar (decisión 93), divididas en las fases A a E el 5/12/2026** (`tareas-con-el-sitio-corriendo.md`). **Fases A (5/12/2026) y B (6/12/2026) hechas**: respaldo, `.env.real` y `npm run dev:real`, administrador en la real, textos alternativos «null» y títulos. **Fase C hecha (6 y 7/12/2026)**, en tres etapas: firmas en el cuerpo, títulos con el autor adentro y notas al pie (detalle en `tareas-con-el-sitio-corriendo.md`). **La fase D (listas para Roxana) pasa entera a después del lanzamiento, incluido «Sin asignar»** (decidido por Mariano el 7/12/2026: es poco y casi no se ve), igual que la E. Último respaldo de la real: `evaristo_cms-jornada-correcciones-2026-12-07T1549Z.sql`, con copia en el pendrive. Si se vuelve a editar la real en la Lenovo antes del lanzamiento, respaldo antes de la jornada.
1. **Cierre de la fase 4** (punto 9). **Quedó pendiente a pedido de Mariano (11/11/2026):** ~~repasar los mensajes del panel~~ y ~~mirar el panel y el sitio en un navegador~~ (los dos hechos el 7/12/2026, ver `estado-fase4.md`, paso 8). **La prueba con alguien de la editorial (`guia-prueba-editorial.md`) pasa a después del lanzamiento, en producción (decidido por Mariano el 7/12/2026)**; la fase 4 se cierra cuando esa prueba se apruebe.
2. Los cambios del front «menos lavado», cuando haya devolución de la directora.
3. Opcional: borrar `plan-proximos-pasos.md` (temporal; lo vigente ya está acá y en `pendientes.md`).

**Cuando esté el VPS:** seguir `guia-despliegue.md` (anotar ahí lo que haya que corregir: el servicio, Caddy y MySQL en Ubuntu todavía no se probaron), cargar el SMTP y probar un envío real del formulario y de la recuperación de contraseña, revisar SPF y DKIM del remitente, poner `SITIO_URL`, crear el primer administrador, la revisión final y el cambio de DNS (puntos 7 y 8).

## Lo hecho

| Etapa | Qué | Cuándo |
|---|---|---|
| 0 | Descarga definitiva de WordPress (base y `wp-content/uploads`, 7,54 GB) | 31/10/2026 |
| 0b | Originales extraídos con la clave del CMS (10.975, `wordpress-2026-10-31\originales`, con `mapa-originales.csv`) y copiados a `backup2` | 4/11/2026 |
| 1 | Trabajo técnico previo: variantes de tamaño de las imágenes (83), arreglos de datos (84), URLs viejas de WordPress y feed RSS (85), limpieza de la taxonomía vieja (87), correos fuera de las bios (89) | 4 al 7/11/2026 |
| 2 | Ensayo general en `evaristo_cms_test` (88): estado ok en 1 min 46 s, 0 diferencias; encontró y se arreglaron un conflicto de claves de imagen y dos falsos positivos del verificador | 7/11/2026 |
| 3 | **Migración real** con la ceremonia de la decisión 50: respaldo, las 9 migraciones pendientes, intento en seco (37 filas a reescribir), escritura, verificación y el interruptor de vuelta en `false` | 7/11/2026 |
| — | Sitio sin los respaldos para la base vieja y letra capital desde el artículo | 7/11/2026 |
| — | Las 10 imágenes del cuerpo que apuntaban a otros sitios, bajadas y guardadas; el píxel de Gmail del 552, quitado (90) | 7/11/2026 |
| — | Paquete de garantía para la directora: `CMS-EVARISTO(ASSETS)\entrega-roxana-2026-11-11\` (copia de `wordpress.sql`, `uploads-completo.tar` y `lista-completa.tsv` del 31/10, hashes verificados, `LEEME.txt` con cómo restaurarlo en un WordPress nuevo y `SHA256SUMS.txt`). Mariano lo sube a Google Drive, compartido solo con ella | 11/11/2026 |
| — | Página de contacto (decisión 90): front, API y envío por SMTP (`nodemailer` 10.2.1). «Quiénes somos» con texto provisorio. «Autores» sale del header (queda en el footer) | 11/11/2026 |
| — | Prisma conecta solo después de reiniciar MySQL (decisión 91) | 11/11/2026 |
| — | Despliegue preparado para un VPS genérico (`guia-despliegue.md` y `despliegue/`), con respaldos y restauración probados en la Lenovo | 11/11/2026 |
| — | El `<head>` para buscadores y redes, y la redirección de las páginas sin barra final | 11/11/2026 |
| — | Recuperación de contraseña del panel (decisión 92); migración `recuperacion_clave` aplicada a la real con respaldo previo | 11/11/2026 |
| — | Copia navegable sin conexión para la directora (`copia:navegable`): `CMS-EVARISTO(ASSETS)\copia-navegable-2026-11-11\` y `copia-navegable-evaristo-cultural-2026-11-11.zip` (1,34 GB, 13.873 archivos). Los 2.637 publicados de 2.637, 3.783 páginas, 10.060 recursos, 0 enlaces rotos (revisados archivo por archivo), imágenes de hasta 1200 px, tipografías incluidas, sin buscador. «Pathfinder.jpg» está dañada en el origen y va como original | 11/11/2026 |

**Resultado de la migración:** 2.619 artículos creados y 35 reescritos, 0 fallidos y 0 conflictos. La real quedó con:
- 2.654 artículos (2.637 publicados y 17 borradores);
- 424 autores (194 con foto);
- 10.061 imágenes;
- 3.088 redirecciones;
- 9 secciones y 12 categorías del modelo nuevo.

La limpieza borró 10 secciones y 3 categorías viejas. Verificación independiente contra WordPress (`verificar:escritura --todos`): 69.931 comprobaciones y 0 diferencias. Las pruebas del sitio contra la real pasan con el corpus completo, salvo `test:humo` por los 4 textos alternativos «null» (manual, después del lanzamiento).

**Respaldos de la real** en `CMS-EVARISTO(ASSETS)\respaldos\`:
- `evaristo_cms-antes-migracion-completa-2026-11-07T1531Z.sql`;
- `evaristo_cms-antes-imagenes-externas-2026-11-07T1833Z.sql`.

## Herramientas de la fase

| Comando | Para qué |
|---|---|
| `migrar:escribir` (con `--todos`, `--sobrescribir --esperar-sobrescribir=N`, `--limpiar-taxonomia`) | La migración; solo con el interruptor abierto y desde la terminal de Mariano |
| `verificar:escritura --todos --wordpress=evaristo_lectura_nueva` con `--originales`, `--mapa` y `--avatares` | Comparación independiente contra WordPress (sin el mapa da diferencias falsas de imágenes). Desde el 7/11/2026 marca los 8 artículos de las imágenes externas en el control (f): es esperado |
| `ensayo:preparar` y `ensayo:migrar` | Ensayo en `evaristo_cms_test` con una copia de la real |
| `imagenes:externas` (`apps/api`) | Baja las imágenes externas de una lista fija revisada; ya no queda ninguna |
| `npm run corpus` | El conversor sobre todo WordPress, en vivo |
| `copia:navegable` (`apps/api`) con `--originales` y `--salida` (carpeta nueva) | Copia del sitio público que se abre desde el disco, sin servidor ni internet. Lee la real en solo lectura (como `test:humo`). Necesita `build:sitio`. Unos 6 minutos |

Al pegar comandos largos en PowerShell, la terminal puede cortarlos en varios renglones y ejecutar solo el primero. Conviene armar los argumentos en variables cortas (`$X = @(...)` y `npm run ... -- @X`), como se hizo en la migración.

## Lo que falta para el lanzamiento (Etapa 4)

1. **Hosting.** Hace falta un **VPS**: un hosting compartido de PHP no sirve. Requisitos:
   - Ubuntu 24.04 con SSH y root;
   - 2 GB de RAM como mínimo (4 GB cómodo);
   - 40 GB de SSD;
   - Node 22.12 o más nuevo y MySQL 8.4;
   - HTTPS con Let's Encrypt (nginx o Caddy);
   - control de los DNS;
   - correo saliente (SMTP) para el formulario de contacto y la recuperación de contraseña, con **SPF y DKIM configurados para el dominio del remitente** (`CORREO_REMITENTE`), para que los mensajes no caigan en spam. Los mensajes del formulario llegan a `CONTACTO_DESTINO` y se contestan con «Responder» desde esa casilla (van con Reply-To a quien escribió); no se guardan en el sitio. Si la editorial quiere contestar como `@evaristocultural.com.ar`, el destino tiene que ser una casilla de ese dominio (o un Gmail con «enviar como»);
   - snapshots.

   ~~Lo decide la editorial.~~ **La editorial aprobó un plan de VPS chico y lo elige Mariano (7/12/2026).**

   **Cambio al 10/12/2026: se vuelve a Nuthost, a confirmar.** La renovación de Hostinger pasa de USD 8 a USD 24 por mes desde el segundo año (unos ARS 720.000 por año, contra ARS 276.000 de Nuthost), y contratar 24 meses al precio de promoción (casi ARS 500.000 de una vez) le pareció mucho a la dueña de la editorial. La página de compra de Nuthost confirma Ubuntu (sin decir la versión), Self Managed (root) sin costo, sin panel y backup automático de 1 copia incluido; el anual sale ARS 276.000 con IVA (ARS 228.099,17 sin IVA, o sea ARS 23.000 por mes, sin el 30% de descuento). El 10/12/2026 se le volvió a escribir a Nuthost con preguntas cerradas para esa combinación (Lite X4, Self Managed, sin panel): (1) Ubuntu 24.04 LTS, (2) salida por el 587 y el 465 hacia un SMTP externo, (3) datacenter, Argentina o Canadá, (4) pago mensual, su precio y cuánto dura el descuento. **Si 1 y 2 son «sí», se contrata Nuthost** y la guía sigue sin cambios; si solo hay 22.04, se ajusta la guía; si el 587 y el 465 están cerrados, el correo pasa a la API de un servicio (cambio de código). Mientras tanto, lo de Hostinger queda como referencia.

   **Elegido el 7/12/2026 (en revisión, ver arriba): Hostinger, plan «KVM 2»**: 2 núcleos (AMD EPYC), 8 GB de RAM, 100 GB SSD NVMe, 8 TB de transferencia, red de 1 Gbps, backups semanales gratis, firewall administrable desde su panel; ARS 20.100 por mes, con contratación anual (ARS 241.200 el primer año). Cumple de sobra todos los requisitos de hardware. Se prefirió a Nuthost porque por unos ARS 4.000 más por mes trae el doble de RAM y 2,5 veces más disco, y porque Nuthost no confirmó ni Ubuntu 24.04 ni el correo. El dominio gratis del plan no se usa: se apunta `evaristocultural.com.ar` al VPS cambiando los registros A/AAAA. Antes de cambiarlos, revisar dónde se administran hoy los DNS (si están en el hosting de WordPress, no darlo de baja antes de moverlos) y no tocar MX, SPF ni DKIM si el dominio tiene correo.

   **Antes de pagar:** (a) mirar el total final con IVA; (b) mirar el precio de renovación desde el segundo año; (c) ~~preguntar al chat de soporte si el VPS permite salir por el puerto 587~~: **soporte no contestó (10/12/2026)**. Según la documentación de Hostinger (guía de errores SMTP, noviembre de 2026), los VPS no cierran el 25 saliente (sí los planes Web y Cloud) y no se mencionan bloqueos del 465 ni del 587; un foro no oficial dice lo contrario. Hay un tope de 5 correos por minuto para el correo de VPS (no está claro si cuenta para un SMTP externo; alcanza igual). **No frena la compra:** se prueba apenas se cree el VPS (`guia-despliegue.md`, paso 1.4, con `nc`); si estuvieran cerrados, se pide que los habiliten o el envío pasa a la API de un servicio (cambio de código). **Al crearlo:** elegir Ubuntu 24.04 sin plantilla ni panel preinstalado, y el datacenter de San Pablo (Brasil), el más cercano porque no tienen en Argentina. Confirmar si el plan trae un snapshot manual para usar antes de cada actualización. **Clave SSH:** se usa la de la Lenovo (`~\.ssh\id_ed25519`, ed25519, huella `SHA256:r1arQb…MGMI`), que tiene frase de paso desde el 10/12/2026; al crear el VPS se pega `id_ed25519.pub` donde Hostinger pide la clave SSH.

   Descartado: **Nuthost, «VPS Lite X4»**: 2 vCores, 4 GB de RAM, 40 GB SSD NVMe, transferencia ilimitada (200 Mbit/s), backup automatizado, IPv4 e IPv6 y protección anti-DDoS; ARS 16.100 por mes con un 30% de ahorro (ARS 23.000 sin el descuento). En hardware cumple el nivel «cómodo» de todo (procesador, memoria y disco).

   **Consulta técnica enviada al área técnica de Nuthost el 7/12/2026; respondieron el mismo día, en parte.** Se les preguntó: (1) si se puede instalar Ubuntu 24.04 LTS; (2) acceso SSH como root, con clave SSH; (3) si el puerto 587 de salida está habilitado para el correo del sitio (y si no, si lo habilitan); (4) cómo es el backup automatizado: frecuencia, cuántas copias, si es el disco entero, si se restaura desde el panel y si hay snapshots manuales; (5) dónde está el datacenter; (6) si el precio con descuento es por pagar por adelantado o solo los primeros meses, y cuánto queda después; (7) si la IPv4 es fija y dedicada; (8) si hay un firewall propio delante del servidor o se pueden abrir los puertos 80, 443 y 22. Si responden que sí a 1 a 3, el plan sirve sin cambios en `guia-despliegue.md`.

   **Respuesta del área técnica (7/12/2026):**
   - Hay dos modalidades: **Self Managed** (root por SSH; uno instala y administra todo: sistema, servicios, seguridad, firewall y respaldos) y **Full Managed** (lo administran ellos; los cambios se piden a soporte). **Hace falta la Self Managed**: la guía instala Node, MySQL y Caddy por nuestra cuenta, y con la Full Managed cada paso pasaría por soporte.
   - (2) Root por SSH: **sí**, en la Self Managed. No dijeron si se entra con clave SSH (se puede configurar uno mismo una vez adentro).
   - (1) Ubuntu 24.04 LTS: **sin confirmar**; dicen que depende del plan y la modalidad y que hay que confirmarlo antes de contratar.
   - (5) Datacenter: tienen en **Argentina y Canadá**; cuál toca depende del servicio. Sin confirmar para el VPS Lite X4.
   - (3) Puerto 587, (4) backups automáticos y snapshots, (8) firewall: **dependen de la modalidad; derivaron la consulta al área comercial**. Sin respuesta todavía.
   - (6) Precio después del descuento y (7) IPv4 fija: **no los contestaron**.

   Falta la respuesta del área comercial. Para que sirva hace falta: Self Managed con Ubuntu 24.04 y salida por el 587. Si el 587 no se habilita, el correo puede salir por un servicio externo por el puerto 465 o una API (habría que verlo). Si el backup automatizado no viene en la Self Managed, alcanzan los respaldos de la guía (`despliegue/`), pero conviene tener snapshots antes de cada actualización.
2. **Despliegue: preparado para un VPS genérico (11/11/2026), falta hacerlo en el servidor.** Guía paso a paso en `guia-despliegue.md` (Ubuntu 24.04, Node 24, MySQL 8.4 en `127.0.0.1:3308` como en la Lenovo, Caddy con HTTPS) y los archivos en `despliegue/`: el servicio de systemd (`evaristo.service`, Node con `--import tsx`, se reinicia solo), `Caddyfile`, la configuración de MySQL, la plantilla de usuarios (la app usa `evaristo_app`, sin permisos de estructura), el `.env` de ejemplo, `actualizar.sh` (respalda, actualiza, compila y reinicia; se corta si hay migraciones nuevas) y `manifiesto.mjs` (huellas SHA-256 para comprobar que las imágenes llegaron enteras). Nuevo comando `db:estado` (`prisma migrate status`). Lo que no se pudo probar sin servidor (el servicio, Caddy, MySQL en Ubuntu) se prueba la primera vez que se siga la guía.
3. ~~**Que Prisma conecte solo después de un reinicio de MySQL**~~ **Hecho el 11/11/2026 (decisión 91):** `allowPublicKeyRetrieval` solo con la base en la misma máquina (`src/conexion-local.ts`), verificado con la caché fría después de reiniciar `MySQL84`. En el VPS, la base tiene que estar en el mismo servidor (o, si fuera otra máquina, con TLS).
4. **Respaldos automáticos: preparados (11/11/2026).** `despliegue/respaldar.sh` (la base con `mysqldump` y las imágenes subidas desde el panel, todos los días a las 4:15, 14 días) y `despliegue/probar-restauracion.sh` (carga el respaldo en `evaristo_cms_restauracion`, compara tabla por tabla con `COUNT` y `CHECKSUM TABLE`, y la borra), con su temporizador de systemd; los originales migrados no se respaldan a diario (no cambian y ya tienen tres copias). Fuera del servidor: snapshots del proveedor y bajar los respaldos a la Lenovo cada semana (`preparar-descarga.sh`). Probado en la Lenovo contra `evaristo_cms_dev` (11/11/2026): el respaldo, la rotación y la restauración (17 tablas iguales en 1 s; con una fila agregada después del respaldo, la prueba la marca y falla, y la base de prueba se borra igual). Para probarlo en la Lenovo, `evaristo` tiene `GRANT ALL ON evaristo_cms_restauracion.*` (dado el 11/11/2026).
5. **«Quiénes somos» y contacto.** «Quiénes somos» está en `/quienes-somos/` (11/11/2026) con un texto provisorio, la presentación de Evaristo Editorial; falta el texto de la revista (se cambia en `apps/sitio/src/pages/quienes-somos.astro`). **Contacto, el front está hecho (11/11/2026):** `/contacto/` con nombre, correo y mensaje, etiqueta flotante y errores al salir del campo (los primeros campos de formulario del sitio público: `.campo`, `.campo-error`, `.aviso-pagina` y `.btn--grande` en `sitio.css`), una trampa para robots (`sitio`) y el enlace del footer. La validación y los textos de los avisos están en `@evaristo/compartido/contacto`, para que la API use los mismos. Con JavaScript manda un JSON por `fetch` a `POST /api/contacto` y muestra el resultado sin recargar (200 enviado, 400 faltan datos, 429 demasiados mensajes, otro error); sin JavaScript manda el formulario y la API tiene que volver a `/contacto/?estado=enviado|datos|limite|error`. No usa la base. **La API está hecha (11/11/2026, `apps/api/src/contacto.ts`):** `POST /api/contacto` valida con `validarContacto`, exige que el pedido venga del propio sitio (`protegerOrigen`, que se sacó de `crearAuth` para compartirlo), limita a 5 mensajes enviados por hora y por dirección (los datos mal no gastan el cupo), contesta como enviado sin mandar nada si viene la trampa `sitio`, y responde JSON si el pedido es JSON o redirige con 303 a `/contacto/?estado=…` si es un formulario común. El envío es una función que se le pasa (`EnviarContacto`); `armarCorreoContacto` arma el correo (a la editorial, con Reply-To a quien escribió y el nombre en una sola línea) y **el envío por SMTP está hecho con `nodemailer` 10.2.1** (aprobada e instalada el 11/11/2026): se configura con `SMTP_HOST`, `SMTP_PUERTO`, `SMTP_SEGURO`, `SMTP_USUARIO`, `SMTP_CLAVE`, `CONTACTO_DESTINO` y `CORREO_REMITENTE` (README y `.env.example`); una configuración incompleta corta el arranque. Sin `SMTP_HOST`, en desarrollo el mensaje se anota en la consola y la página dice «enviado»; en producción responde 503 («No pudimos enviar el mensaje»). Pruebas: `npm run test:contacto` (24, sin base ni correo; una arma el correo real con nodemailer sin mandarlo). **Falta para que llegue de verdad:** los datos SMTP del hosting, el correo de la editorial donde tienen que llegar los mensajes y una dirección remitente del dominio; y probar un envío real una vez que estén. La copia navegable deja afuera `/contacto/`.
6. ~~**`<head>`**~~ **Hecho el 11/11/2026:** cada página indexable lleva `description` (la propia o la del sitio, cortada a 160 caracteres), `link rel=canonical` (con `SITIO_URL`; de la consulta solo queda `?pagina=N`) y Open Graph (`og:title`, `og:description`, `og:url`, `og:type`, `og:locale`, `og:site_name`, `twitter:card`); las notas, además, `og:image` con sus medidas (la imagen para redes que vino de WordPress o la de encabezado, en la variante de 1200 px) y `article:published_time`, y la descripción para redes si la tienen (`redesDescripcion`, 1.230 notas migradas de Webdados). La 404 y el buscador no llevan canónica ni Open Graph. Las páginas sin barra final redirigen con 301 a la dirección con barra (`apps/api/src/barra-final.ts`; no se tocan `/api`, `/admin`, `/media`, los archivos, las rutas que empiezan con `//` ni las mal codificadas). Código en `apps/sitio/src/lib/metadatos.ts` y `layouts/Base.astro`. Pruebas: `npm run test:head` (16, sin base) y `test:humo` (contra la real: las páginas fijas sin barra y las inexistentes). En el servidor, `SITIO_URL` tiene que estar (sin ella, detrás de Caddy las direcciones saldrían con `http://`).
7. **Primer administrador** en la real (`npm run usuario:crear -- --base-real`) y los usuarios de la editorial.
8. **Revisión final:** celular, accesibilidad, velocidad, metadatos para redes. Después, cambio de DNS y seguimiento de los 404 los primeros días.
9. **Cierre de la fase 4 (paso 8):** repasar los mensajes del panel y la prueba del panel con alguien de la editorial (`guia-prueba-editorial.md`). **Pendiente** (Mariano lo dejó para más adelante el 11/11/2026). La prueba se hace después del lanzamiento, en producción (decidido por Mariano el 7/12/2026).

**Próximo paso propuesto (10/12/2026):** esperar la respuesta de Nuthost a las preguntas cerradas (punto 1); si confirma Ubuntu 24.04 y la salida del correo, contratar el «VPS Lite X4» Self Managed y seguir `guia-despliegue.md` (antes de instalar nada, probar la salida del correo con `nc`, paso 1.4). De la fase 4 solo queda la prueba con la editorial, después del lanzamiento. Lo que se resuelva en producción (fases D y E, la prueba) se hace junto con la editorial.
