import 'dotenv/config';
// Las pruebas nunca seleccionan el destino del aplicativo por omisión.
process.env.DB_TARGET='validacion';
const target=process.env.VALIDATION_DATABASE_URL,main=process.env.MIGRATION_DATABASE_URL;
if(!target||!main||new URL(target).hostname===new URL(main).hostname) throw new Error('Se requiere una rama de validación independiente');
