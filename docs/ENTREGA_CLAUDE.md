# Entrega visual a Claude · 30/11/2026

Aplicativo publicado: https://hce-valle-andino.netlify.app. Las cinco fases están implementadas y la renovación UX/UI incorpora identidad propia, ilustraciones originales, navegación móvil y adaptación de los módulos. Estado funcional y resultados completos en [ESTADO.md](ESTADO.md); pedidos en [CAMBIOS.md](CAMBIOS.md); identidad en [12_Guia_visual.md](12_Guia_visual.md).

## Capturas para los materiales

Imágenes obtenidas directamente del sitio publicado, con escala 1 y captura de página completa. Computadora: ventana de 1366 × 900; celular: 390 × 844. La altura del PNG puede superar la ventana porque incluye todo el contenido. El inicio usa un docente de demostración temporal, eliminado después de capturar; no es la cuenta personal del usuario.

### Login · computadora

![Login en computadora](capturas/ux/login-computadora.png)

### Inicio · computadora

![Inicio en computadora](capturas/ux/inicio-computadora.png)

### Login · celular

![Login en celular](capturas/ux/login-celular.png)

### Inicio · celular

![Inicio en celular](capturas/ux/inicio-celular.png)

## Continuidad

- Las cuatro imágenes y `capturas.json` están versionados para que también estén disponibles desde GitHub; las capturas técnicas anteriores de `artifacts/` siguen siendo locales.
- Para regenerarlas: configurar las variables locales privadas y Chromium, y ejecutar `npm run capturas:ux`. El script crea y elimina su propia cuenta y sesiones; no cambia claves de usuarios reales.
- G1 es el único material de ayuda pendiente de Claude; G2/G3 permanecen sin cambios. No publicar los archivos de `.hce-private`.
- Las últimas pruebas de UX/UI fueron 34/34 Playwright y 36 comprobaciones de publicación, documentadas en ESTADO. Esta entrega añade capturas y documentación, sin cambiar la interfaz ni sus permisos.
