# Supabase Backend para IGO Manager

Esta carpeta contiene la configuración mínima para usar Supabase como backend y base de datos.

## Pasos básicos

1. Crear un proyecto en [https://app.supabase.com](https://app.supabase.com).
2. Copiar la URL y la ANON KEY en el archivo raíz `.env`.
3. Ejecutar las migraciones o crear las tablas con el contenido de `schema.sql`.

## Tablas incluidas

- `profiles`: usuarios del sistema.
- `tasks`: tareas o órdenes de gestión.
- `app_settings`: configuración administrativa.

## Configuración local

Si usas `supabase cli` puedes iniciar localmente con:

```bash
npm install -g supabase
supabase login
supabase init
supabase start
supabase db reset
```

> Asegúrate de colocar `SUPABASE_URL` y `SUPABASE_ANON_KEY` en el archivo `.env` del proyecto.
