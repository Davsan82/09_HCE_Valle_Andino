# 12 · Guía visual

La HCE debe parecer una herramienta clínica real y sobria, legible al compartir pantalla en una videoconferencia.

## Principios

- **Densidad clínica, no de panel publicitario:** tablas claras, etiquetas cortas, mucha información visible sin desplazarse.
- **Legible en pantalla compartida:** texto base de 15 px, títulos de 20 a 24 px, contraste AA como mínimo.
- **El color refuerza la identidad y comunica estado**, sin competir con la información clínica.

## Paleta

| Uso | Color |
|---|---|
| Texto principal | `#193849`; títulos `#173E50` |
| Texto secundario | `#536C78` |
| Fondo de la aplicación | `#F1F6F7`; tarjetas `#FFFFFF` con borde `#DCE9E9` |
| Acción principal | `#107C78` |
| Correcto / a tiempo | `#1E7F5C` sobre `#E3F4EC` |
| Advertencia / tardío / denegado | `#8A5300` sobre `#FFF1D6` |
| Crítico / sin registro / alergia | `#B42318` sobre `#FDE8E7` |
| Banda «Entorno seguro» | `#1E7F5C` |
| Banda «Entorno de laboratorio» | `#B42318` |

Tipografía: Inter (o la del sistema). IDs y códigos en monoespaciada.

## Componentes clave

- **Banner del paciente:** fijo en la parte superior de toda la historia; nombre en negrita, ID en monoespaciada, edad, sexo, grupo y alergias en una pastilla roja.
- **Tabla de resultados:** columna de minutos hasta el aviso con semáforo (≤ 60 verde, > 60 ámbar, sin aviso rojo) y etiqueta CRÍTICO.
- **Bitácora:** tabla filtrable; filas DENEGADO en ámbar; celdas vacías de IP o sesión marcadas con «sin registro» en rojo.
- **Vista FHIR:** dos columnas: a la izquierda la ficha de la HCE, a la derecha el JSON; al pasar el cursor por un campo, se resalta su par.
- **Estados vacíos y errores:** mensajes en español que digan qué pasó y qué hacer.

## Accesibilidad

Navegación por teclado, foco visible, etiquetas en formularios, y nada que dependa solo del color (el semáforo lleva también texto).

## Identidad y adaptación visual · 30/11/2026

El pedido de renovación visual del docente amplía la paleta anterior: verde agua `#107C78` para acciones e identidad, azul profundo `#173E50` para navegación y títulos, fondos claros `#F1F6F7`, con acentos azul y ámbar en los accesos. Se conservan estados clínicos rojos, verdes y ámbar diferenciados con texto.

Login e inicio incorporan la ilustración vectorial original `web/public/valle-andino.svg` (centro de salud y paisaje andino), y el icono propio `favicon.svg`. Los recursos se sirven desde el mismo sitio, sin imágenes de terceros, fuentes externas ni datos de pacientes. Las tarjetas, controles, tablas, pestañas, camas, avisos y paneles comparten superficies, bordes y estados de foco.

A 960 px o menos, la navegación pasa a un menú desplegable con botón, estado `aria-expanded`, cierre al elegir destino y tecla Escape. Hay enlace para saltar al contenido, controles táctiles, foco visible y reducción de movimiento. En móviles, formularios y detalles se apilan; filtros y pestañas se reorganizan; las tablas se desplazan dentro de su contenedor. El JSON FHIR y los hashes largos pueden partirse sin ensanchar la página. El modo presentación mantiene su aumento del 15 % y sus permisos.

Pruebas responsive en 320, 390, 768, 1024 y 1366 px, recorriendo inicio, admisión, paciente, atención, laboratorio, farmacia, hospitalización, documentos, bitácora, FHIR, docente, cuentas, ayuda y cambio de contraseña. Capturas de login e inicio en móvil y escritorio en `artifacts/ux-*.png`.

Referencias visuales actuales para Claude: [ENTREGA_CLAUDE.md](ENTREGA_CLAUDE.md), con cuatro capturas versionadas del sitio publicado.
