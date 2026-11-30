# 02 · Arquitectura

```mermaid
flowchart LR
 U["Navegador del usuario"] -->|HTTPS| W["web/ · React en Netlify"]
 W -->|fetch con cookie de sesión| F["netlify/functions/ · API"]
 F -->|consultas parametrizadas, rol app| D[("Neon PostgreSQL")]
 F -->|metadatos y URL firmada| B["Netlify Blobs · documentos adjuntos"]
 F --> L["hce_audit.evento"]
 D --> V["Vistas de auditoría (rol lector)"]
 V --> SQL["SQL / Power BI / CSV"]
```

## Componentes

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Interfaz | React + Vite + TypeScript, React Router | Pantallas, sin lógica de permisos (solo oculta lo que el servidor ya niega). |
| API | Netlify Functions (Node 22, TypeScript) | Autenticación, autorización por recurso, consultas, registro de eventos. |
| Base de datos | Neon PostgreSQL 18.7, base `neondb`, AWS us-east-2 | Esquemas `ipress_sim` (histórico, lectura), `hce_app` (operación), `hce_audit` (bitácora). |
| Archivos | Netlify Blobs | Documentos adjuntos de prueba (informes en PDF). En la base solo metadatos. |
| Sesión | Cookie `httpOnly`, `Secure`, `SameSite=Lax` con identificador opaco; datos de sesión en `hce_app.sesion`. | |

El navegador nunca recibe `DATABASE_URL` ni ninguna clave de servicio.

## Entornos

| Entorno | Sitio Netlify | Rama de Neon | Build | Quién accede |
|---|---|---|---|---|
| Seguro | `hce-valle-andino` | Rama de destino `br-bold-boat-berx80bn` | `APP_BUILD=seguro` | Docente y estudiantes |
| Laboratorio | `hce-valleandino-lab` | `lab` (se reinicia desde `main`) | `APP_BUILD=laboratorio` | Solo docente, protegido por autenticación básica en una Edge Function |

- El build de laboratorio se genera con una variable de compilación; el build seguro no contiene el código de las debilidades (se excluye por compilación condicional), no solo lo desactiva.
- La cabecera de la interfaz muestra siempre el entorno: «Entorno seguro» o «Entorno de laboratorio» (banda de color distinta).
- El laboratorio añade `X-Robots-Tag: noindex` y no se enlaza desde ningún lugar.

## Roles de base de datos

| Rol | Permisos |
|---|---|
| `hce_owner` | Migraciones. Solo para el docente y CI. |
| `hce_app` | SELECT en `ipress_sim`; SELECT/INSERT/UPDATE en `hce_app`; INSERT en `hce_audit.evento` (sin UPDATE ni DELETE). |
| `auditor_lectura` | SELECT en vistas `hce_audit.v_*` e `ipress_sim.*`. Para SQL y Power BI de los estudiantes. |
