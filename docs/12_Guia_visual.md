# 12 · Guía visual

La HCE debe parecer una herramienta clínica real y sobria, legible al compartir pantalla en una videoconferencia.

## Principios

- **Densidad clínica, no de panel publicitario:** tablas claras, etiquetas cortas, mucha información visible sin desplazarse.
- **Legible en pantalla compartida:** texto base de 15 px, títulos de 20 a 24 px, contraste AA como mínimo.
- **El color comunica estado, no decora.**

## Paleta

| Uso | Color |
|---|---|
| Texto principal | `#111111` |
| Texto secundario | `#5F6368` |
| Fondo de la aplicación | `#F7F7F8`; tarjetas `#FFFFFF` con borde `#E2E2E2` |
| Acción principal | `#1F5FAD` |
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
