# Capturas para sesión 2 · C13

Capturadas el 30/11/2026 desde los sitios publicados, durante una ventana protegida de lab. Lab quedó pausado después. Ventana 1600 × 900, escala 2, PNG de 3200 × 1800. Procedencia, hashes y comprobaciones en [capturas.json](capturas.json).

| Evidencia | Archivos |
|---|---|
| Bitácora DENEGADO | `01_bitacora_denegados.png` |
| U051 sin acceso clínico | `02_acceso_denegado_U051.png` |
| U060 rechazado | `03_ingreso_rechazado_U060.png` |
| Exportación auditada | `04_evento_exportacion.png`, `04_exportacion.zip`, `bitacora_20261130_1614.csv` y su `.sha256` |
| L01, clave común | `L01_seguro.png` / `L01_laboratorio.png`, más sus `_bitacora.png` |
| L03, Admisión y atención | `L03_seguro.png` / `L03_laboratorio.png`, más sus `_bitacora.png` |
| L06, cuenta cesada | `L06_seguro.png` / `L06_laboratorio.png`, más sus `_bitacora.png` |
| L07, lecturas de resultados | `L07_seguro_resultados.png` / `L07_laboratorio_resultados.png`, más sus `_login_bitacora.png` y `_lecturas_bitacora.png` |

En L07, LOGIN sirve como control de sesión: sigue presente en los dos entornos. Las nuevas lecturas de RESULTADO fueron 20 en seguro y cero en lab. No confundir ausencia de esos eventos con eliminación de toda la bitácora o de los campos usuario/sesión.

Las cuentas QA visibles eran temporales y fueron eliminadas con sus sesiones. No corresponden a alumnos. Las contraseñas se vaciaron antes de cada imagen. La exportación contiene únicamente los tres eventos históricos de U027 para A0015667. No hay capturas de L02, L04 ni L05.

Regeneración técnica: `npx tsx scripts/capturas-s2.ts`, con las variables y archivos privados locales, Chromium disponible y ventana de lab habilitada por el operador. Después se debe pausar lab y comprobar 401 incluso con autenticación básica válida. El script de capturas no reinicia ramas ni abre la ventana por sí solo. No entregar acceso al laboratorio a los estudiantes.
