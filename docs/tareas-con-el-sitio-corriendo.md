# Tareas para hacer con el sitio corriendo

Creado el 7/11/2026. Son ajustes que Mariano decidió hacer **a mano, desde el panel, una vez que el sitio esté publicado** (decisión 90 de `plan-implementacion.md`). No bloquean el lanzamiento.

**Cambio del 27/11/2026 (decisión 93):** se empiezan **antes del lanzamiento**, con el panel en la Lenovo contra la base real (`npm run dev:real`) y un respaldo de la real antes de cada jornada. Al instalar el VPS, el último respaldo es lo que se carga y **no se edita más en la Lenovo**; lo que falte, en el servidor.

**Las fases (5/12/2026, a pedido de Mariano):**

| Fase | Qué | ¿Antes del lanzamiento? |
|---|---|---|
| **A. Preparación** | Respaldo, carpetas de imágenes de la real, primer administrador y una edición de prueba (abajo) | Sí |
| ✅ **B. Arreglos puntuales** (hecha el 6/12/2026) | Punto 1 (textos alternativos «null»), los títulos vacíos (5562 y 5602), los casos sueltos de `pendientes.md`, sección 7 (19899, 593, 18633) | Sí |
| ✅ **C. Títulos y notas al pie** (hecha el 6 y el 7/12/2026) | `revisar_autor_en_titulo` (51), las ~40 notas al pie que no cierran (2435, 620, 34…) y las 11 firmas en el cuerpo (`firma_en_cuerpo`) | Conviene |
| **D. Listados para Roxana** | Puntos 2 y 3 (`sin-asignar`, borradores, los 32 sin título) y las autorías dudosas: Claude arma las listas, Roxana decide, se aplica | No: **pasa a después del lanzamiento, entera** (decidido por Mariano el 7/12/2026), incluido «Sin asignar» |
| **E. Después del lanzamiento** | Las 44 direcciones numéricas (5/12/2026), `palabra_ambigua` (361) y `palabra_desconocida` (66) en títulos (decidido por Mariano el 5/12/2026), los ~1.037 de Textos, los 2.431 textos alternativos pendientes, las ~369 fichas técnicas y las bios | No |

**Fase C, en tres etapas (decidido por Mariano el 6/12/2026), una por jornada y en este orden:**
1. ✅ **Hecha el 6/12/2026 (verificada en la real).** **Las 11 firmas en el cuerpo** (`firma_en_cuerpo`): 4435 (con el cargo), 4649 (coautor Darío Durban, que WordPress no tiene) y 9 de cuentas de revistaseda donde la firma es el autor real (4640, 4642, 4644, 4645, 4647, 4650, 4657, 5339 y 5377): quitar la línea «Por …» y, si corresponde, cargar el autor correcto. Detalle en `pendientes.md`, sección 7. Es la más rápida.
2. ✅ **Hecha el 7/12/2026 (verificada en la real).** **Los 51 títulos con el autor adentro** (`revisar_autor_en_titulo`): revisar cada uno y, si corresponde, pasar el nombre a la bajada.
3. ✅ **Hecha el 7/12/2026 (verificada en la real).** **Las ~40 notas al pie que no cierran** (resultaron 29 artículos) (entre otras, el 620 con el ancla al final de la nota, el 2435 con 59 marcas sin nota y el 34 con una primera nota «Notas:»): la más laboriosa, cada una puede tener un problema distinto.

Antes de cada etapa, Claude arma la lista con los ids del CMS leyendo la real (solo lectura), como en la fase B; Mariano corrige desde el panel y Claude verifica en la base. La fase D (listas para Roxana) se hace después del lanzamiento (decidido por Mariano el 7/12/2026): ya en producción, Claude arma las listas desde un respaldo del servidor bajado a la Lenovo (no tiene acceso a la base del VPS) y Mariano corrige desde el panel del servidor.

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

**Etapa 2, la lista (leída en la real el 6/12/2026).** Son 52 con el aviso `revisar_autor_en_titulo` (no 51: el 2702 es un borrador duplicado del 2708). Ninguno tiene borrador pendiente ni el aviso revisado. Todos tienen la forma «A | B» y ninguno tiene bajada. En cada uno: corregir título y bajada, «Publicar cambios» y marcar el aviso como revisado en «Revisión de la migración». Las propuestas de abajo son de Claude; las decide Mariano.

*Grupo 1. El nombre va a la derecha y es el autor del artículo (ya figura en la firma):* el título pasa a ser la parte izquierda.

| Id | Hoy | Propuesta |
|---|---|---|
| 199 | Gotas de lluvia \| Yasunari Kawabata | «Gotas de lluvia» |
| 202 | Simón el mago \| Por Danilo Kiš | «Simón el mago» |
| 619 | El novelista en el mundo de hoy \| Conversación entre Kazuo Ishiguro y Kenzaburo Oé | «El novelista en el mundo de hoy», bajada «Conversación entre Kazuo Ishiguro y Kenzaburo Oé» |
| 621 | El bar de la estación \| Alicia Carosio | «El bar de la estación» |
| 1175 | La madre, el hijo y la muerte \| Nicolás Arispe | «La madre, el hijo y la muerte» |
| 1263 | A Criança em ruínas \| Selección de poesías de José Luís Peixoto | «A Criança em ruínas», bajada «Selección de poesías» |
| 1974 | Inventario \| Mario Benedetti | «Inventario» |
| 2133 | El caso clara Beter \| César Tiempo | «El caso Clara Beter» (con mayúscula) |
| 2637 | La más linda del baile \| Leonardo Oyola | «La más linda del baile» |

*Grupo 2. El nombre va a la derecha y no es el autor del artículo:* 1878 «Leonardo y Maquiavelo \| Patrick Boucheron» (de Luis Adrian Vives, sobre el libro de Boucheron) → «Leonardo y Maquiavelo», bajada «Un ensayo de Patrick Boucheron» (lo que puso Mariano el 6/12/2026).

**Decidido por Mariano (6/12/2026) para el grupo 4:** la bajada lleva solo el nombre; cuando Roxana los vea (fase D) se ajustan, por ejemplo con el tipo de obra («Una novela de …»).

*Grupo 3. El nombre va a la izquierda y es el autor del artículo:*

| Id | Hoy | Propuesta |
|---|---|---|
| 357 | Marcelo Figueras \| 2º Encuentro Internacional de Literatura Fantástica | «2º Encuentro Internacional de Literatura Fantástica» |
| 1364 | Carlos Gardini 1948-2017 \| Primera línea | «Primera línea», bajada «Carlos Gardini (1948-2017)» |
| 1415 | Etgar Keret en la Feria del libro \| Viernes 28 18hs Zona Futuro | «Etgar Keret en la Feria del libro», bajada «Viernes 28, 18 h, Zona Futuro» |

*Grupo 4. El nombre va a la izquierda y es de quien trata el artículo (el reseñado, el entrevistado, el músico):* el título pasa a ser la parte derecha y el nombre va a la bajada.

| Id | Título propuesto | Bajada propuesta |
|---|---|---|
| 114 | La flor del diente de León | Federico Racca |
| 506 | El hombre que prefería hacer preguntas | James Salter |
| 633 | Globalización e hibridación cultural | Mark Ravina |
| 860 | Haciendo todo el tiempo, sin parar | Javier Barilaro |
| 878 | Arquitectura de un color | Yukio Mishima |
| 972 | Desnuda y a los gritos | Gabriela Wiener |
| 1024 | Las mejores pesadillas | Salvador Sanz |
| 1295 | La tilinga de barrio norte | María Angélica Bosco (con tilde) |
| 2098 | Lectura y Traducción en América Latina | Abdellatif Laâbi |
| 2379 | Virgin Blues | Akiyuki Nosaka |
| 2384 | Band Wagon (1975) | Shigeru Suzuki |
| 2429 | Escuché antes esa canción... | Harry James |
| 2553 | Nacionalismo económico en el pensamiento latinoamericano de los años 30 (con mayúscula) | Ricardo Rojas |
| 2640 | California dreamin´ | José Feliciano |
| 2693 | Del otro lado | Damián Kepel |
| 2696 | Como la noche adentro de los ojos | Daniel Lipara |
| 2697 | Mientras vivas | Alejandro Hosne |
| 2704 | Cosmópolis, retratos de Nueva York (con mayúscula) | Fabián Soberón |
| 2705 | La leyenda del santo volador | Marcelo Rubio |
| 2706 | Perros de tribunales | Daniela Rafael |
| 2708 | Todos los demonios están aquí | Marcelo Figueras |
| 2709 | ¿Para qué necesitamos las obras maestras? | Ricardo Ibarlucía |
| 2722 | La tierra de la gran promesa | Juan Villoro |
| 2723 | El desencanto | Roxana Artal |
| 2735 | Hotel Acapulco | Diego Meret |
| 2736 | El llovedor | Marcelo Rubio |

*Grupo 5. La otra parte sola no se sostiene como título:* dejarlos como están (marcar el aviso como revisado) o escribirles un título nuevo. Son 108 «Mercedes Roffé \| Poesía», 1328 «Selección de poesías \| Sacha Amaral», 912 y 949 «Jóse José \| 2ª Entrega» y «\| 3a Entrega» (además, «Jóse» parece errata de «José»), 1294 «John Berger \| 90 años siempre bienvenidos», 1780 «Hebe Uhart \| 1936-2018», 1978 «Peter Handke \| Nobel 2019», 2057 «Guillermo Arriaga \| Premio Alfaguara de Novela 2020», 2316 «Diego Maradona \| 1960 - 2020», 2409 «Roberto Carlos \| Los años ´60», 2716 «Martín Sancia Kawamichi \| U» y 2727 «Damián Vives \| In memoriam».

**Decidido por Mariano (7/12/2026):** los 12 del grupo 5 quedan como están (solo se marca el aviso como revisado), salvo el 2409, que quedó «Los años ´60» con bajada «Roberto Carlos».

**Resultado (verificado en la real el 7/12/2026):** los 51 están publicados, sin cambios pendientes y con el aviso revisado; ninguno tiene la barra en el título salvo los 11 del grupo 5 que quedan como estaban. Mariano escribió bajadas propias en el 1415 («El próximo viernes 28, a las 18, el autor está en la Zona Futuro»), el 2723 («Libro de poesía de Roxana Artal») y el 1878, y el 1974 quedó «Inventario Uno».

*Fuera de esta etapa:* el 2702 (borrador, duplicado del 2708) lo eliminó Mariano el 7/12/2026 (comprobado en la real); el 2708 queda publicado. Su dirección viene de WordPress con una errata (`martcelo-figueras-…`): si se quiere, se corrige en la fase E, junto con las direcciones numéricas. El 114, el 2705 y el 2706 están en «Sin asignar» (también fase D), pero el título se puede corregir ya.

**Etapa 3, la lista (leída en la real el 7/12/2026, comparada con `wordpress.sql` del 31/10).** Son 29 artículos con avisos de notas (`marca_sin_nota` 17, `nota_sin_marca` 9, `nota_vacia` 2, `notas_texto_plano_ambiguas` 7; los «~40» contaban avisos, no artículos). Los 29 están publicados, sin borrador pendiente y con el aviso sin revisar. El 34 ya no tiene aviso: lo arregló la migración (`nota_en_parrafo_siguiente`). En cada uno: hacer lo de su grupo, «Publicar cambios» y marcar los avisos como revisados en «Revisión de la migración». Las propuestas son de Claude; las decide Mariano. El sitio numera las notas convertidas 1, 2, 3… en orden, así que en los mixtos conviene convertir todas.

*Grupo 1. Nada que corregir (las notas están completas; el aviso salió por anclas raras de Word, o la marca apuntaba a un archivo local que nunca se subió y no se ve):* 91, 92, 94, 95, 636, 681, 738, 739 y 2138. Solo marcar el aviso como revisado.

*Grupo 2. Marcas «[n]» sin nota (tampoco la tenía WordPress):* propuesta, borrar la marca.

| Id | wpId | Dónde |
|---|---|---|
| 580 | 3785 | «…you just didn't know me”[1].» |
| 627 | 4245 | «…en el Malba[1]» (primer párrafo) |
| 717 | 5005 | «…La Habana elegante 2004)[1]:» |
| 749 | 5309 | «Muladeva era un rajput[1].» |
| 774 | 5602 | [1] a [6] (párrafos 4, 5, 13 y 15) |
| 311 | 1543 | [1] a [4] y [6] a [8] (la 5 sí está convertida) |
| 595 | 3918 | [15] a [25] (desde «VI – INODORO PEREYRA [15]») y el título «NOTAS» vacío del final (las 1 a 14 están convertidas) |

*Grupo 3. Mixtos o chicos: la marca «[n]» en el texto y su nota como texto al final:* convertir con el botón «Nota al pie» (poner el cursor donde está la marca, borrarla, insertar la nota y pegar su texto) y borrar la línea de la lista del final.

| Id | wpId | Notas a convertir |
|---|---|---|
| 93 | 4265 | [2] a [5] (el texto de las cuatro está junto en el último párrafo) |
| 101 | 620 | [3], [4], [5] y [10] (el resto ya está convertido) |
| 674 | 4620 | [2] «El rey sapo» y [3] «El yerno piadoso» |
| 755 | 5353 | [5] y [6] |
| 393 | 2318 | [1] («Martínez Estrada, en el Qué es esto[1]»); la [2] (sobre Léon Bloy) no tiene marca, tampoco en WordPress: dejarla al final o ubicarla |
| 574 | 3733 | La única nota (Wikipedia, «Masacre de Puerto Montt»): la marca se perdió; va después de «Pampa Irigoin» |

*Grupo 4. Todas las notas como texto, con la lista al final (se leen bien, igual que en WordPress):*

| Id | wpId | Notas |
|---|---|---|
| 404 | 2423 | ~100 (Walsh, 2ª parte; la numeración sigue entre las partes) |
| 405 | 2435 | ~60, de [180] a [239] (Walsh, 3ª parte) |
| 773 | 5592 | 69 |
| 767 | 5562 | 36 (el cuerpo son 4 párrafos y después las notas) |
| 780 | 5680 | 31 |
| 685 | 4644 | 29 (la lista del final, «NOTAS AL PIE», está numerada sin corchetes: «1ABDILLAH (1997)») |
| 2663 | 21950 | 1: una aclaración general al final, sin marca en el texto |

**Decidido por Mariano (7/12/2026):** los 7 del grupo 4 quedan como texto, como en WordPress (solo se marca el aviso como revisado).

**Resultado (verificado en la real el 7/12/2026):** los 29 están publicados, sin cambios pendientes, sin notas vacías y con los avisos de notas revisados; fuera de los 6 que quedan como texto, ninguno tiene marcas «[n]» sueltas en el cuerpo. Grupo 2: marcas sin nota borradas (en el 595, también el título «NOTAS» vacío). Grupo 3: el 93 quedó con 17 notas, el 101 con 53, el 674 con 3, el 755 con 22, el 393 y el 574 con 1. El 405 tenía un borrador que solo agregaba la alineación a la izquierda (texto idéntico) y se publicó: en el sitio no cambia nada.

*Confirmado por Mariano (7/12/2026):* en el 2663 se borró a propósito la aclaración del final («En el texto: los versos en cursiva corresponden a las citas del libro de Miguel Espejo…») y en el 393, también a propósito, la nota 2 (la de Léon Bloy), que no tenía marca. El texto original sigue en `wordpress.sql`. *Se deja así (decidido por Mariano el 7/12/2026):* en el 101, seis notas al pie empiezan con el número viejo entre corchetes ([2], [7], [8], [9], [11] y [12], «[2] Charles A. Kupchan…»), como vinieron de la migración. El 93, el 393, el 574 y el 2663 terminan con un párrafo vacío (no se ve).

**Fase A, paso a paso:**
1. ✅ Comprobar el 3308 (`Test-NetConnection 127.0.0.1 -Port 3308`) y respaldar la real con `mysqldump --result-file` en `CMS-EVARISTO(ASSETS)\respaldos\`. Primer respaldo de las jornadas: `evaristo_cms-jornada-correcciones-2026-12-06T0151Z.sql` (5/12/2026, 64 MB, 18 tablas, completo). Los siguientes, con el mismo nombre y su fecha. Después de las etapas 1 y 2 de la fase C: `evaristo_cms-jornada-correcciones-2026-12-07T0310Z.sql` (7/12/2026, 18 tablas, completo), con una copia en el pendrive de Mariano (`E:\evaristo-respaldos\2026-12-07T0310Z\`, verificada con el hash, junto con `real\subidas`: 2 archivos). Después de la fase C y antes de la D: `evaristo_cms-jornada-correcciones-2026-12-07T1549Z.sql` (7/12/2026, 65 MB, 18 tablas, completo; SHA-256 `e85a75d2…bddc40`), con una copia en el pendrive (`E:\evaristo-respaldos\2026-12-07T1549Z\`, verificada con el hash, junto con `real\subidas`: 2 archivos).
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
