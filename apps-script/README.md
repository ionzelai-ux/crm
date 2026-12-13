# Backend del CRM (Google Apps Script)

`Code.gs` es la copia versionada del Apps Script que vive en el Google Sheet del CRM
(Extensiones → Apps Script). Lo usan las tres apps: el CRM, la app de Equipo
(team.codektraining.es) y la web (codektraining.es).

## Leads de Meta (v31, sin Make)

Desde la v31 el propio Apps Script trae los leads de Meta: `importarLeadsMeta()` corre cada
5 minutos (disparador de tiempo), lee todos los formularios activos de la página CODEK
Training y mete los nuevos con `anadirLead` (no duplica teléfonos). Si Meta corta la conexión
llega un correo a `PROMO_AVISO`. El escenario de Make ("Integration Facebook Lead Ads") quedó
apagado: su conexión con Facebook caducó en agosto de 2026.

Para ponerlo en marcha o renovar la conexión:

1. Saca un token de usuario **de larga duración** de una app de Meta for Developers con los
   permisos `pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`,
   `pages_manage_ads` y `leads_retrieval`.
2. Apps Script → Configuración del proyecto → Propiedades del script → añade
   `META_USER_TOKEN` con ese token.
3. Ejecuta `configurarLeadsMeta()` en el editor: guarda el token de la página (no caduca),
   borra el de usuario, crea el disparador y hace la primera importación.

`pararLeadsMeta()` quita el disparador.

Los disparadores de tiempo ejecutan el código guardado en el editor, no la versión implementada.

## Cómo publicar un cambio sin romper nada

1. Copia el contenido de `Code.gs` y pégalo en el editor de Apps Script (sustituye todo).
2. Guarda.
3. **Implementar → Gestionar implementaciones → ✏️ (editar) → Versión: "Nueva versión" → Implementar.**

No uses "Nueva implementación": crea una URL `/exec` distinta y el CRM, la app de
Equipo, la web y Make seguirían apuntando a la antigua.
