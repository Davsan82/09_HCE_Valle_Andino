// Función para el Editor avanzado. Las credenciales se introducen en el conector.
(Servidor as text, BaseDatos as text, Desde as datetimezone, Hasta as datetimezone) as table =>
let
    Conexion = PostgreSQL.Database(Servidor, BaseDatos, [CreateNavigationProperties=false, CommandTimeout=#duration(0,0,1,0)]),
    Bitacora = Conexion{[Schema="hce_audit",Item="v_bitacora_unificada"]}[Data],
    Rango = if Desde >= Hasta then error "Hasta debe ser posterior a Desde." else Table.SelectRows(Bitacora, each [momento] >= Desde and [momento] < Hasta),
    Columnas = Table.SelectColumns(Rango, {"evento_id","momento","actor","rol","accion","recurso_tipo","recurso_id","paciente_id","atencion_id","resultado","ip","sesion","origen","dataset_id","entorno","motivo"})
in
    Columnas
