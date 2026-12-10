# C15 · Revisión de guías frente a la interfaz actual

30/11/2026. Revisión de solo lectura de las cuatro guías PDF y de los dos `03_Demo_docente.md` de `08_Sesiones_sincronicas`. No se modifican esos originales. Se contrastan sus frases con las rutas/componentes actuales y las capturas de C11/C13. Los cambios siguientes son propuestas para Claude, no instrucciones de los documentos ejecutadas por el aplicativo.

## Cambios de frase propuestos

| Material y ubicación | Frase actual | Sustitución propuesta / motivo |
|---|---|---|
| G2, p. 4, «Sobre la prueba de laboratorio» | «la muestra como potasio sérico con su código LOINC» | «La muestra como **Potasio en suero o plasma**, con LAB_SIM_A en texto secundario y LOINC 2823-3». Es la etiqueta literal de la pantalla. |
| G2, p. 3, interpretación | «interpretation: AA marca el resultado como crítico» | Se conserva; añadir «Para verlo: **Vista FHIR** (`/fhir`), Recurso **Observation**, Identificador **R0007171**. Use **Copiar JSON** para copiarlo». La selección consulta automáticamente: no existe botón “Ver como FHIR”. |
| G3, p. 1, paso 1 | «En el Excel del histórico, filtra el atencion_id asignado…» | Conservar la ruta Excel y añadir alternativa: «En la HCE: **Admisión y pacientes** (`/admision`), buscar el paciente; abrir su historia y la atención asignada. En la atención, **Ver bitácora** abre la evidencia filtrada». No convertir la instrucción Excel en un supuesto filtro de atención inexistente en Admisión. |
| G3, p. 2, bitácora | «3 eventos de U027 (lectura 08:07, edición 08:12, firma 08:17), todos con IP y sesión» | «En **Bitácora de auditoría** (`/bitacora`), Atención **A0015667**, Actor **U027**, Origen **HISTORICO_2022_2025**: E00046999 lectura 08:07, E00047000 edición 08:12 y E00047001 firma 08:17, con IP y sesión». El origen separa esos tres eventos de los generados hoy. |
| G4, p. 2, §4 paso 4 | «cambia tu contraseña desde el sistema oficial» | «En esta HCE de práctica, abra **Cambiar contraseña** (`/clave`), complete Contraseña actual y Nueva contraseña, y pulse **Guardar contraseña**». La recomendación general se conserva; no implica que exista un módulo de reporte de incidentes en la HCE. |
| G6, p. 3, evidencia | «78 accesos exitosos entre el 01/07 y el 15/12/2024 (Excel del caso, hoja accesos)» | «78 accesos exitosos posteriores a la baja de U060 en **atenciones de 2022–2024** (Excel histórico). El histórico completo con 2025 contiene 176». La UI actual bloquea U060; esa prueba de hoy no borra la evidencia histórica. |
| G6, p. 3, hallazgo | «condición (78 accesos posteriores a la baja)» | «condición (78 accesos posteriores a la baja en atenciones de 2022–2024)». Unidad I usa ese alcance. No cambiar su puntaje por el resultado del control seguro actual sin declarar un nuevo alcance. |
| S1, Demo 1, paso 4 | «Abrir la pestaña de medicación… y la bitácora de la atención» | «En la historia del paciente P003433 (`/pacientes/P003433`), abrir **Medicación** y localizar A0015667; volver a la atención y usar **Ver bitácora**. Filtrar Actor U027 y Origen HISTORICO_2022_2025 para mostrar los tres eventos originales». También existe el módulo separado **Farmacia** (`/farmacia`). |
| S1, Demo 4, paso 1 | «abrir la vista “Ver como FHIR” del paciente P003433 y luego de la observación R0007171» | «Abrir **Vista FHIR** (`/fhir`); seleccionar Recurso **Patient**, Identificador **P003433**; después **Observation**, **R0007171**». El nombre del menú es Vista FHIR; no hay acción “Ver como FHIR” en la ficha. |
| S1, planes B | «capturas de cada pantalla en la carpeta de la sesión» | «Capturas vigentes en `09_HCE_Valle_Andino/docs/capturas/c02/`, con nombres y procedencia en capturas.json; copiar las seleccionadas al material». Evita reutilizar las imágenes anteriores al rediseño. |
| S2, requisito / antes de clase | «base de datos propia que se reinicia antes de cada sesión» / «comprobar que la bitácora está vacía para el día» | «El docente verifica y, si corresponde, autoriza el reinicio exclusivo de lab; abre su ventana protegida. Comprueba los eventos de la nueva sesión por actor y fecha. Main conserva su bitácora». Abrir una ventana no implica que el reinicio se haya ejecutado; tampoco debe vaciarse main. |
| S2, tabla L01 | «Laboratorio acepta una contraseña corta al crear la cuenta de prueba; seguro la rechaza con mensaje de longitud mínima y lista de contraseñas filtradas» | «En **Cambiar contraseña**, probar con una cuenta temporal autorizada. Laboratorio acepta una frase común; seguro rechaza claves de menos de 15 caracteres y las incluidas en su lista local de claves comunes. Observar el aviso y CAMBIO_CLAVE en bitácora. No mostrar el valor introducido». No existe alta de cuenta en esa pantalla ni se presenta al alumno una lista completa de claves filtradas. |
| S2, tabla L03 | «Con el perfil ADMISION, laboratorio muestra datos clínicos…» | «Desde **Panel docente** → **Cambiar de perfil** → **Usar ADMISION** (U051), abrir `/atenciones/A0015667`. Comparar con seguro y regresar con **Volver a mi perfil docente**». Conserva la identidad docente responsable de la demostración. |
| S2, tabla L06 | «se rechaza por cuenta inactiva» | «El ingreso muestra un mensaje genérico de Credenciales no válidas; el docente verifica en **Bitácora de auditoría**, Actor **U060**, Acción **LOGIN**, Resultado **DENEGADO**, el motivo de cuenta cesada». No prometer que el login revele el estado de una cuenta. |
| S2, Bitácora, pasos 1–2 | «abrir Bitácora y filtrar por la fecha de hoy» | «Abrir **Bitácora de auditoría** (`/bitacora`). Completar **Desde**, **Hasta** y **Resultado = DENEGADO**; usar **Actor** para U051 o U060 y **Acción** según la prueba». Los filtros son campos de entrada y actualizan la tabla, sin botón Aplicar. |
| S2, Bitácora, paso 3 | «L07 muestra cómo se ve una bitácora sin usuario ni sesión» | «L07 omite los eventos de **LECTURA de RESULTADO**. Compare la consulta de laboratorio con la bitácora por actor: el LOGIN sigue registrado, pero faltan sus lecturas de resultados; en seguro esas lecturas sí aparecen». No es un escenario que vacíe usuario y sesión de todos los eventos. |
| S2, Bitácora, paso 4 | «cuenta U060, 78 accesos exitosos entre el 01/07 y el 15/12/2024» | «U060: 78 accesos exitosos posteriores a la baja en atenciones de 2022–2024; 176 en el histórico completo, incluido 2025». |
| S2, Plan B | «usar las láminas 8 y 10…» | Añadir «Capturas actuales de contraste L01/L03/L06/L07 y exportación en `docs/capturas/s2/`». No hay capturas C13 de L02/L04/L05. |
| S2, cierre | «Al terminar, reiniciar el laboratorio y dejarlo inaccesible…» | «Al terminar, **pausar** y comprobar que lab responde 401 incluso con la autenticación básica correcta. El reinicio se realiza por separado con autorización y exclusivamente sobre lab». La pausa es obligatoria aunque no se requiera descartar datos. |

## Comprobaciones sin cambios necesarios

- G2: Patient/P003433, Encounter/A0015667, Observation/R0007171 y Communication/N-R0007171, LOINC 2823-3, referencia about y receptor U027 conservados. No cambiar los ejemplos ni las horas 13:07/13:39 (32 minutos).
- G3: pestañas de atención, diagnóstico, plan, firmante, crítico y referencias de las tablas siguen disponibles. Las instrucciones de Excel y la matriz criterio–riesgo–evidencia no dependen del rediseño.
- G4: no describe menús antiguos. El canal de reporte y el doble factor son criterios del instrumento; la aplicación no ofrece ni demuestra esos controles por sí sola.
- G6: nombres de hojas, escalas y controles son del Excel, no menús de la HCE. No hay motivo para renombrarlos con etiquetas del aplicativo.
- S1, Demo 2: la API de atención y su JSON siguen disponibles; no se debe mostrar la conexión del propietario en la captura SQL. Usar el lector de C14 para mostrar la fila histórica.

## Referencia rápida para redactar instrucciones

| Destino | Etiqueta actual | Ruta / uso |
|---|---|---|
| Pacientes | Admisión y pacientes | `/admision` |
| Atención | Atención A0015667 | `/atenciones/A0015667`, enlace Ver bitácora. Medicación está en la historia `/pacientes/P003433` |
| Laboratorio | Laboratorio | `/laboratorio`, casilla **Solo críticos** |
| Auditoría | Bitácora de auditoría | `/bitacora`, Atención, Actor, Rol, Acción, Resultado, Origen, Desde, Hasta |
| Exportación | Exportar CSV y SHA-256 | Descarga ZIP con CSV y archivo .sha256; registra EXPORTACION |
| FHIR | Vista FHIR | `/fhir`, Recurso, Identificador, Copiar JSON |
| Demostración | Panel docente | `/docente`, Cambiar de perfil, Usar [rol], Volver a mi perfil docente |
| Guías | Ayuda y guías | `/ayuda` |
| Presentación | Modo presentación | `?presentacion=1`; volver con Salir de presentación |

En celular, abrir primero el botón de navegación. Las rutas y permisos se conservan; el lateral no permanece desplegado. Para materiales de proyección usar C11 a 1600 × 900, escala 2. Las cuatro capturas de `docs/capturas/ux/` ilustran la adaptación computadora/celular.

## Corrección de ubicación comprobada · C20

La pestaña Medicación pertenece a la historia del paciente `/pacientes/P003433`, no a `/atenciones/A0015667`. Verificado con DOCENTE y ESTUDIANTE en el entorno seguro. Corregir cualquier referencia anterior que la ubicara en la ficha de atención.
