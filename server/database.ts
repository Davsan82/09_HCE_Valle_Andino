import pg from "pg";
let pool: pg.Pool | undefined;
export function database() {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url || new URL(url).username !== "hce_app")
      throw new Error("Se requiere una conexión con el rol de aplicación");
    pool = new pg.Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 15000,
      options: "-c timezone=America/Lima",
      types: {
        getTypeParser(oid: number, format?: string) {
          return oid === 1114
            ? (value: string) => value.replace(" ", "T") + "-05:00"
            : pg.types.getTypeParser(oid, format as "text");
        },
      },
    });
  }
  return pool;
}
