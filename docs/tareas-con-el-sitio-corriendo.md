# Tareas para hacer con el sitio corriendo

Creado el 7/11/2026. Son ajustes que Mariano decidió hacer **a mano, desde el panel, una vez que el sitio esté publicado** (decisión 90 de `plan-implementacion.md`). No bloquean el lanzamiento.

**Cambio del 27/11/2026 (decisión 93):** se empiezan **antes del lanzamiento**, con el panel en la Lenovo contra la base real (`npm run dev`, sin `--base-dev`) y un respaldo de la real antes de cada jornada. Antes de la primera jornada:
1. Comprobar el 3308 (`Test-NetConnection 127.0.0.1 -Port 3308`) y respaldar la real con `mysqldump --result-file` en `CMS-EVARISTO(ASSETS)\respaldos\`.
2. En el `.env`: `MEDIA_DIR` = `CMS-EVARISTO(ASSETS)\wordpress-2026-10-31\originales`; `MEDIA_DIR_SUBIDAS` = una carpeta nueva solo para la real (va al VPS como `/srv/evaristo/datos/subidas`); `MEDIA_DIR_VARIANTES` = otra carpeta (caché, se puede borrar).
3. Crear el primer administrador en la real: `npm run usuario:crear -- --base-real --email=<correo> --nombre="<Nombre>" --rol=ADMINISTRADOR`.

Orden: primero lo mecánico (puntos 1 y 4: textos alternativos «null», títulos vacíos y dudosos, notas al pie) y los listados para que Roxana decida (puntos 2 y 3, firmas y autorías); los ~1.037 de Textos y los 2.431 textos alternativos pendientes siguen después del lanzamiento. Al instalar el VPS, el último respaldo es lo que se carga y **no se edita más en la Lenovo**; lo que falte, en el servidor.

Al terminar cada una, tacharla acá; cuando estén todas, borrar este documento (con `git rm`, sacando su fila del índice de `CLAUDE.md`).

## 1. Textos alternativos «null» y «undefined» (5 imágenes)

Vinieron así de WordPress. En cada una, escribir un texto alternativo real (o dejarlo vacío, y queda como pendiente).

| Artículo (id en el CMS) | Título | Imágenes |
|---|---|---|
| 1510 | Álex de la Iglesia en estado puro | `HELHER_ESCRIBANO-A-1188.jpg` (alt «null») |
| 684 | El regreso de Yen-Tchin-King | `lafcadio-1-466e76d8bce5.jpg` (alt «undefined»; bajada del Internet Archive el 7/11/2026) |
| 686 | Chile-Asia: Es tiempo de iniciar un diálogo intercultural | `chile1.jpg` (alt «undefined») |
| 687 | La felicidad de Tomo-chan | `banana1.jpg` y `banana2.jpg` (alt «undefined») |

## 2. Artículos en `sin-asignar`

El lector los ve sin nada arriba del título (sin cintillo de sección). Pasarlos a la sección que corresponda desde la ficha del artículo en el panel. Son 8 publicados (16 contando borradores); la lista sale filtrando por la sección «Sin asignar» en el listado de artículos del panel.

## 3. Borradores, uno por uno

Quedan como borrador hasta revisarlos de a uno con la editorial (publicar, corregir o borrar).
- **17 están en el CMS** como BORRADOR (la fecha de creación está en el aviso `fecha_borrador`).
- **32 no se migraron** porque no tienen título (decisión 82), entre ellos el privado 19300. Solo están en el dump de WordPress (`evaristo_lectura_nueva`): para revisarlos hay que traerlos primero (pedírselo a Claude cuando se llegue a este punto).

## 4. Revisión manual del contenido migrado

Lo de `pendientes.md`, sección 7 (títulos dudosos, notas al pie, firmas en el cuerpo, autorías, bios, textos alternativos pendientes), desde la herramienta «Revisión» del panel.
