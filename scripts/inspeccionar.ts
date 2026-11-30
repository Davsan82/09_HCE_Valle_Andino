import {run} from './db.js';
await run(async c=>{console.log((await c.query("SELECT current_database() AS base,current_user AS usuario,version() AS version")).rows);console.log((await c.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY 1,2")).rows);});
