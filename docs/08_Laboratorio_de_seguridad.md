# 08 · Laboratorio de seguridad (solo docente)

Propósito: que el docente muestre, en un entorno aislado y con datos de prueba, cómo se ve un control ausente frente al mismo control presente, y qué rastro deja cada caso en la bitácora. Los estudiantes observan y documentan; no reciben acceso.

## Aislamiento obligatorio

1. **Build separado.** Las debilidades existen solo si `APP_BUILD=laboratorio` en tiempo de compilación. El build seguro no contiene ese código: una prueba automática busca los marcadores `// LAB:` en el bundle y en las funciones del build seguro y falla si los encuentra.
2. **Sitio separado.** `hce-valleandino-lab` en Netlify, con autenticación básica en una Edge Function (credenciales por variable de entorno), `noindex`, sin enlaces públicos.
3. **Base separada.** Rama `lab` de Neon creada desde `main`. El rol de la aplicación en `lab` no tiene permisos DDL. `scripts/reiniciar-lab.ts` restaura la rama desde `main` antes de cada sesión, conservando el endpoint. Verifica la copia y después anonimiza las identidades personales y reemplaza las claves por otras exclusivas del laboratorio.
4. **Indicador visible.** Banda superior roja: «Entorno de laboratorio · controles desactivados para enseñanza».
5. **Sin terceros.** Nada en el laboratorio se conecta a servicios externos ni envía correos.

## Escenarios

Cada escenario tiene un identificador `Lxx`, un interruptor propio (variable `LAB_ESCENARIOS=L01,L03,...`) y una prueba que confirma ambos comportamientos.

| ID | Control evaluado | En laboratorio | En entorno seguro | Evidencia en bitácora |
|---|---|---|---|---|
| L01 | Política de contraseñas (NIST SP 800-63B-4) | Acepta contraseñas cortas y comunes al crear o cambiar la clave de una cuenta de prueba | Exige 15 caracteres y rechaza contraseñas filtradas | CAMBIO_CLAVE EXITO / DENEGADO con motivo |
| L02 | Consultas parametrizadas (OWASP A03, inyección) | El buscador de pacientes arma la consulta concatenando el texto ingresado; un texto manipulado devuelve pacientes que no coinciden | Consulta parametrizada y validación de longitud y caracteres | LECTURA PACIENTE con número de resultados |
| L03 | Autorización por objeto (OWASP A01, control de acceso roto) | La API entrega la atención a cualquier usuario autenticado, incluido ADMISION | Verifica rol y motivo antes de responder | ACCESO_DENEGADO con regla aplicada |
| L04 | Datos mínimos en la sesión | La cookie guarda usuario, rol y nombre legibles en texto | Identificador opaco; datos en el servidor | Sin evento: se observa en las herramientas del navegador |
| L05 | Secretos fuera del cliente | El bundle incluye un comentario con un usuario y clave de una cuenta de prueba inexistente en `main` | Revisión de build: ningún secreto en el cliente | Sin evento: se observa en el código fuente del navegador |
| L06 | Baja de cuentas (PROC-BAJ-07) | Ignora `fecha_baja`: U060 ingresa | Rechaza la cuenta cesada y revoca sesiones | LOGIN DENEGADO «cuenta cesada» |
| L07 | Cobertura de la bitácora | Las lecturas de resultados no se registran y los LOGIN no guardan IP ni sesión | Todos los eventos con contexto completo | Comparación de la vista de bitácora en ambos entornos |

## Límites

- No incluir instrucciones de ataque, cadenas de inyección ni herramientas automatizadas en la interfaz, la documentación del estudiante o los commits. El docente usa los casos de prueba de `tests/lab/`, que no se publican en el sitio.
- La inyección de L02 no debe permitir modificar ni borrar datos: el rol de la aplicación en `lab` es de solo lectura sobre las tablas que consulta el buscador.
- No hay fuerza bruta, escaneo de puertos ni pruebas contra otros sitios.

## Material docente que debe entregar Codex

`docs/LAB_operacion.md`: cómo reiniciar la rama, activar escenarios, verificar que el build seguro no los contiene y restaurar después de la clase.
