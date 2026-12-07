# Tareas para hacer con el sitio corriendo

Creado el 7/11/2026. Son ajustes que Mariano decidió hacer **a mano, desde el panel, una vez que el sitio esté publicado** (decisión 90 de `plan-implementacion.md`). No bloquean el lanzamiento.

**Cambio del 27/11/2026 (decisión 93):** se empiezan **antes del lanzamiento**, con el panel en la Lenovo contra la base real (`npm run dev:real`) y un respaldo de la real antes de cada jornada. Al instalar el VPS, el último respaldo es lo que se carga y **no se edita más en la Lenovo**; lo que falte, en el servidor.

**Las fases (5/12/2026, a pedido de Mariano):**

| Fase | Qué | ¿Antes del lanzamiento? |
|---|---|---|
| **A. Preparación** | Respaldo, carpetas de imágenes de la real, primer administrador y una edición de prueba (abajo) | Sí |
| ✅ **B. Arreglos puntuales** (hecha el 6/12/2026) | Punto 1 (textos alternativos «null»), los títulos vacíos (5562 y 5602), los casos sueltos de `pendientes.md`, sección 7 (19899, 593, 18633) | Sí |
| **C. Títulos y notas al pie** | `revisar_autor_en_titulo` (51), las ~40 notas al pie que no cierran (2435, 620, 34…) y las 11 firmas en el cuerpo (`firma_en_cuerpo`) | Conviene |
| **D. Listados para Roxana** | Puntos 2 y 3 (`sin-asignar`, borradores, los 32 sin título) y las autorías dudosas: Claude arma las listas, Roxana decide, se aplica | Lo que esté resuelto |
| **E. Después del lanzamiento** | Las 44 direcciones numéricas (5/12/2026), `palabra_ambigua` (361) y `palabra_desconocida` (66) en títulos (decidido por Mariano el 5/12/2026), los ~1.037 de Textos, los 2.431 textos alternativos pendientes, las ~369 fichas técnicas y las bios | No |

**Fase C, en tres etapas (decidido por Mariano el 6/12/2026), una por jornada y en este orden:**
1. ✅ **Hecha el 6/12/2026 (verificada en la real).** **Las 11 firmas en el cuerpo** (`firma_en_cuerpo`): 4435 (con el cargo), 4649 (coautor Darío Durban, que WordPress no tiene) y 9 de cuentas de revistaseda donde la firma es el autor real (4640, 4642, 4644, 4645, 4647, 4650, 4657, 5339 y 5377): quitar la línea «Por …» y, si corresponde, cargar el autor correcto. Detalle en `pendientes.md`, sección 7. Es la más rápida.
2. **Los 51 títulos con el autor adentro** (`revisar_autor_en_titulo`): revisar cada uno y, si corresponde, pasar el nombre a la bajada.
3. **Las ~40 notas al pie que no cierran** (entre otras, el 620 con el ancla al final de la nota, el 2435 con 59 marcas sin nota y el 34 con una primera nota «Notas:»): la más laboriosa, cada una puede tener un problema distinto.

Antes de cada etapa, Claude arma la lista con los ids del CMS leyendo la real (solo lectura), como en la fase B; Mariano corrige desde el panel y Claude verifica en la base. La fase D (listas para Roxana) se puede preparar en paralelo.

**Etapa 1, la lista (leída en la real el 6/12/2026).** Los 11 están publicados, sin borrador pendiente y con el aviso sin revisar. En cada uno: borrar la línea «Por …» del comienzo del cuerpo, dejar el autor correcto, «Publicar cambios» y marcar el aviso como revisado en «Revisión de la migración».

| Id (CMS) | wpId | Título | Autor hoy | Firma | Qué hacer con el autor |
|---|---|---|---|---|---|
| 651 | 4435 | La paz debe ser construida sobre bases sólidas… | Tzipi Livni (#217) | «Por Tzipi Livni, Canciller israelí» | Ya está bien: solo quitar la firma |
| 690 | 4649 | Mara, Señor de las Pesadillas | Martin Lo Coco (#48) | «Por Martín Lo Coco y Darío Durban» | Sumar como coautor a **Dario Seb Durban (#42)**: es él (confirmado por Mariano el 6/12/2026) |
| 688 | 4647 | Kao: El rostro | revistaseda (#51) | «Por Michitaro Tada» | Cambiar a Michitaro Tada (#223, ya existe) |
| 681 | 4640 | Tres poemas | revistaseda (#51) | «Por Miyazawa Kenji.» | Crear el autor y cambiarlo |
| 683 | 4642 | Viaje a Oriente (1871-1874)… | revistaseda (#51) | «Por Abel Alexander» | Crear y cambiar |
| 685 | 4644 | Auge y caida de Masyumi… | revistaseda (#51) | «Por Javier Gil Pérez» | Crear y cambiar |
| 686 | 4645 | Chile-Asia: Es tiempo de iniciar un diálogo intercultural | revistaseda (#51) | «Por Claudio Coloma» | Crear y cambiar |
| 691 | 4650 | En busca de un Dharma puro… | revistaseda (#51) | «Por Agustín Lopez Huete.» | Crear y cambiar |
| 695 | 4657 | Alocución en recuerdo de Isaac Rabin | revistaseda (#51) | «Por David Grossman.» | Crear y cambiar |
| 754 | 5339 | En el reino de las paradojas | revistaseda (#51) | «Por Diego Oscar Ramos» | Crear y cambiar |
| 758 | 5377 | Facundo | revistaseda (#51) | «Por Domingo F. Sarmiento» | Crear y cambiar |

101 (wpId 620) y 684 (wpId 4643) no entran: su aviso es `firma_en_cuerpo_quitada` (solo informa que la migración ya quitó la firma) y no hay nada que hacer.

**Resultado (verificado en la real el 6/12/2026):** en los 11 no queda la firma (ni en el cuerpo ni en el texto del buscador), están publicados sin cambios pendientes, el aviso está revisado y el autor es el de la tabla. Se crearon 8 autores (Miyazawa Kenji, Abel Alexander, Javier Gil Pérez, Claudio Coloma, Agustín Lopez Huete, David Grossman, Diego Oscar Ramos y Domingo F. Sarmiento); «Lopez» queda sin tilde, como en la firma, salvo que la directora pida corregirlo. Un duplicado de Lopez Huete que se creó sin querer ya se borró. revistaseda queda con 9 artículos.

**Fase A, paso a paso:**
1. ✅ Comprobar el 3308 (`Test-NetConnection 127.0.0.1 -Port 3308`) y respaldar la real con `mysqldump --result-file` en `CMS-EVARISTO(ASSETS)\respaldos\`. Primer respaldo de las jornadas: `evaristo_cms-jornada-correcciones-2026-12-06T0151Z.sql` (5/12/2026, 64 MB, 18 tablas, completo). Los siguientes, con el mismo nombre y su fecha.
2. ✅ Carpetas de imágenes (5/12/2026): están en `.env.real` (fuera de git, sin claves), que `npm run dev:real` superpone al `.env`, así el desarrollo contra `_dev` sigue con las suyas. `MEDIA_DIR` = `CMS-EVARISTO(ASSETS)\wordpress-2026-10-31\originales`; `MEDIA_DIR_SUBIDAS` = `CMS-EVARISTO(ASSETS)\real\subidas` (va al VPS como `/srv/evaristo/datos/subidas`); `MEDIA_DIR_VARIANTES` = `CMS-EVARISTO(ASSETS)\real\variantes` (caché, se puede borrar).
3. ✅ (5/12/2026, Mariano) Crear el primer administrador en la real (la contraseña se escribe por teclado, desde la terminal de Mariano): `npm run usuario:crear -- --base-real --email=<correo> --nombre="<Nombre>" --rol=ADMINISTRADOR`.
4. ✅ (5/12/2026: anduvo bien) `npm run dev:real`, entrar al panel, abrir un artículo, hacer un cambio mínimo, ver que el sitio lo muestre (con sus imágenes) y deshacerlo.

Al terminar cada una, tacharla acá; cuando estén todas, borrar este documento (con `git rm`, sacando su fila del índice de `CLAUDE.md`).

## 1. ~~Textos alternativos «null» y «undefined» (5 imágenes)~~ ✅ Hecho el 6/12/2026 (fase B; verificado en la real: no queda ninguno)

Vinieron así de WordPress. En cada una, escribir un texto alternativo real (o dejarlo vacío, y queda como pendiente).

| Artículo (id en el CMS) | Título | Imágenes |
|---|---|---|
| 1510 | Álex de la Iglesia en estado puro | `HELHER_ESCRIBANO-A-1188.jpg` (alt «null») |
| 684 | El regreso de Yen-Tchin-King | `lafcadio-1-466e76d8bce5.jpg` (alt «undefined»; bajada del Internet Archive el 7/11/2026) |
| 686 | Chile-Asia: Es tiempo de iniciar un diálogo intercultural | `chile1.jpg` (alt «undefined») |
| 687 | La felicidad de Tomo-chan | `banana1.jpg` y `banana2.jpg` (alt «undefined») |

En el panel: `http://127.0.0.1:3000/admin/articulos/<id>` (los cuatro están publicados: después de corregir, «Publicar cambios»).

## Fase B: los títulos (revisado en la real el 5/12/2026) ✅ Hecho el 6/12/2026

**Resultado (verificado en la real):** 767 → «El delicioso pueblo de los abanicos» y 774 → «La eternidad y un día» (sin bajada); 198 → «Entrevista a Yasutaka Tsutsui» (nombre corregido, sin bajada); 2183 y 117 quedan como estaban (decisión de Mariano). Queda para la fase E, si se quiere: «Jóse José» (857 y 949), que parece errata de «José José».

| Id (CMS) | wpId | Hoy | Qué hacer |
|---|---|---|---|
| 767 | 5562 | «Artículo a titular 5562» (título provisorio de la migración) | Ponerle título. Es el prólogo de Rubén Darío a un libro de Enrique Gómez Carrillo sobre Japón («Es Gómez Carrillo que vuelve del Japón»); tiene 36 notas en texto plano |
| 774 | 5602 | «Artículo a titular 5602» (ídem) | Ponerle título. Trata de Sherezade y *Las mil y una noches* («La figura del cuenta-cuentos…») |
| 198 | 593 | «Entrevista a Yasukata Tsutsui» | **El nombre está mal escrito:** es Yasu**ta**ka (así lo escribe el cuerpo). Corregirlo y, si se quiere seguir la regla de las entrevistas, pasar «Entrevista a Yasutaka Tsutsui» a la bajada y darle un título propio |
| 2183 | 18633 | «Entrevista a Juan Mendoza» (en WordPress el título venía vacío tras la barra) | Igual que el anterior: si se sigue la regla, a la bajada y un título propio (la novela de la que habla es *Mi reflejo en una montaña cubierta de nieve*) |
| 117 | 19899 | «Millie Jackson», bajada «I Cry» (en WordPress, «MILLIE JACKSON \| I Cry») | Mirar si queda bien así; si no, se deja como está |

**Direcciones numéricas:** no son 2 sino **44** publicados con slug numérico (vienen así de WordPress, por ejemplo `/2007/02/17/4265/`; `1917` es el título de la película y está bien). Cambiarlos se hace desde el panel despublicando y volviendo a publicar con la fecha original y la dirección nueva (la API crea la redirección 301 desde la vieja), unos 2 minutos por artículo. **Decidido por Mariano (5/12/2026): van en la fase E**, después del lanzamiento (funcionan; es solo estético).

## 2. Artículos en `sin-asignar`

El lector los ve sin nada arriba del título (sin cintillo de sección). Pasarlos a la sección que corresponda desde la ficha del artículo en el panel. Son 8 publicados (16 contando borradores); la lista sale filtrando por la sección «Sin asignar» en el listado de artículos del panel.

## 3. Borradores, uno por uno

Quedan como borrador hasta revisarlos de a uno con la editorial (publicar, corregir o borrar).
- **17 están en el CMS** como BORRADOR (la fecha de creación está en el aviso `fecha_borrador`).
- **32 no se migraron** porque no tienen título (decisión 82), entre ellos el privado 19300. Solo están en el dump de WordPress (`evaristo_lectura_nueva`): para revisarlos hay que traerlos primero (pedírselo a Claude cuando se llegue a este punto).

## 4. Revisión manual del contenido migrado

Lo de `pendientes.md`, sección 7 (títulos dudosos, notas al pie, firmas en el cuerpo, autorías, bios, textos alternativos pendientes), desde la herramienta «Revisión» del panel.
