# Diccionario y contrato de datos · v1

Origen: generador local determinista, semilla 1469. 100% sintetico. Corte 31/01/2026. Todos los timestamps son hora local America/Lima (UTC−05:00), sin zona incorporada. CSV UTF-8, coma, encabezado, comillas dobles si se necesitan; campo vacio = NULL. Booleanos CSV true/false; fechas ISO 8601; decimal punto si se amplian variables. IDs siempre texto. No hay importes ni valores biologicos.

Granos: servicios=servicio; usuarios=cuenta; pacientes=persona ficticia; atenciones=atencion; accesos=solicitud/evento; autorizaciones=aprobacion de un evento (maximo una por acceso); resultados=resultado validado. Tres accesos por atencion es una simplificacion deliberada del generador, no un patron exigible en produccion. Una atencion puede no tener resultado. No hay borrados ni correcciones entre lotes.

## servicios

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| servicio_id | text | No | PK. Clave de servicio; FK desde atenciones. |
| nombre | text | No | Nombre del servicio simulado. |

## usuarios

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| usuario_id | text | No | PK. Clave de usuario; actor del evento, no necesariamente profesional tratante. |
| alias | text | No | Etiqueta artificial; no es nombre real ni dato anonimizado de una persona real. |
| rol | text | No | ASISTENCIAL, CALIDAD, ADMISION o SOPORTE; contrastar matriz del caso. |
| fecha_alta | date | No | Primer dia de vigencia de la cuenta. |
| fecha_baja | date | Si | Ultimo dia autorizado; NULL = sin baja registrada en el caso. |

## pacientes

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| paciente_id | text | No | PK. Clave estable de paciente sintetico; no DNI ni historia clinica real. |
| alias | text | No | Etiqueta artificial; no es nombre real ni dato anonimizado de una persona real. |
| anio_nacimiento | integer | No | Anio sintetico 1940–2020; no permite conocer la edad exacta. |
| sexo_registrado | text | No | F, M o NO_CONSIGNADO; etiqueta administrativa simulada. |
| zona | text | No | URBANA, PERIURBANA o RURAL; sin direccion real. |

## atenciones

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| atencion_id | text | No | PK. Clave de atencion y vinculo de hechos; cada fila representa una atencion. |
| paciente_id | text | No | Clave estable de paciente sintetico; no DNI ni historia clinica real. |
| servicio_id | text | No | Clave de servicio; FK desde atenciones. |
| profesional_id | text | No | FK usuarios; profesional asignado a la atencion. |
| inicio | timestamp | No | Inicio local de la atencion; determina cohorte/anio analitico. |
| cierre | timestamp | Si | Cierre local; NULL = no hay cierre registrado al corte. |
| diagnostico_codigo | text | Si | SIM_D01..SIM_D04 sin significado clinico; NULL = componente ausente. |
| plan_registrado | boolean | No | Booleano; true = componente registrado, false = ausente. No juzga pertinencia clinica. |
| firma_usuario_id | text | Si | FK usuarios; NULL = no existe firmante registrado al corte. |
| canal | text | No | PRESENCIAL o TELECONSULTA; simulado. |

## accesos

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| acceso_id | text | No | PK. Clave unica de evento, incluso si fue denegado. |
| atencion_id | text | No | Clave de atencion y vinculo de hechos; cada fila representa una atencion. |
| usuario_id | text | No | Clave de usuario; actor del evento, no necesariamente profesional tratante. |
| momento | timestamp | No | Fecha-hora local de la solicitud. Puede ser posterior al inicio de atencion. |
| accion | text | No | LECTURA, EDICION o FIRMA solicitada; no prueba exito. |
| resultado | text | No | EXITO o DENEGADO. Solo EXITO indica que la operacion se registro como permitida. |
| origen_ip | text | Si | IP de documentacion 192.0.2.0/24; NULL = origen no registrado. No identifica una persona. |
| motivo | text | No | ATENCION, REVISION, ADMISION o SOPORTE; declaracion del evento, no autorizacion. |
| sesion_id | text | Si | Etiqueta unica sintetica de sesion; NULL = no registrada. |

## autorizaciones

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| autorizacion_id | text | No | PK. Clave del registro independiente de autorizacion extraordinaria. |
| acceso_id | text | No | Clave unica de evento, incluso si fue denegado. |
| aprobador_id | text | No | FK usuarios; U050 representa calidad. |
| fecha_aprobacion | timestamp | No | Fecha-hora de aprobacion; debe ser previa al evento para justificar horario. |
| justificacion | text | No | Descripcion de la revision extraordinaria autorizada. |

## resultados

| Campo | PostgreSQL / Power BI | Nulo | Descripcion |
|---|---|---|---|
| resultado_id | text | No | PK. Clave de un resultado de laboratorio; no confundir con accesos.resultado. |
| atencion_id | text | No | Clave de atencion y vinculo de hechos; cada fila representa una atencion. |
| prueba | text | No | LAB_SIM_A/B/C; etiqueta sin unidades ni valores clinicos. |
| validado | timestamp | No | Fecha-hora local de validacion del resultado. |
| es_critico | boolean | No | Marca booleana simulada; no inferida de valores biologicos. |
| notificado | timestamp | Si | Fecha-hora registrada de notificacion; NULL = no consta. En no criticos no aplica. |
| receptor_id | text | Si | FK usuarios; receptor de la notificacion; NULL = no consta/no aplica. |

## Integridad y anomalías

Las claves primarias y foraneas son validas. Los defectos se encuentran en el contenido y los controles: campos documentales ausentes, cierre tardio/ausente, metadatos de acceso incompletos, eventos con cuentas dadas de baja, horario extraordinario y notificacion tardia/ausente de criticos. No se introdujeron claves huerfanas ni fechas ilegibles: permiten una primera carga relacional sin reparar destructivamente evidencia. Un mismo registro puede satisfacer varias reglas. No hay columna de verdad docente en los archivos de estudiantes.

Nulos no criticos en notificado/receptor son no aplicables; nulos criticos requieren revisar evidencia. NULL en fecha_baja no significa una fecha futura ni garantiza que la cuenta debiera estar activa fuera del alcance. NO_CONSIGNADO es una categoria explicita de sexo, no NULL.

Las dimensiones servicios y usuarios se entregan una vez en el lote base. Pacientes base contiene P000001..P006500; incremento P006501..P008500. El incremento reutiliza tambien pacientes antiguos por FK. Si se necesita migracion real con cambios de atributos, definir reglas de upsert/SCD antes de reutilizar este ejemplo.