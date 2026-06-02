# IGO Manager

Monorepo completo listo para ejecutar con Supabase, React Admin y React Native.

## Qué incluye

- **Dashboard administrativo**: React + Vite + Supabase
- **App móvil**: React Native + Expo + Supabase
- **Backend**: Supabase con esquema SQL de ejemplo

## Estructura del repositorio

- `/admin-panel`: dashboard web React
- `/app`: app móvil Expo React Native
- `/supabase`: esquema SQL de Supabase

## Requisitos

- Node.js 18+
- npm 10+
- Expo CLI: `npm install -g expo-cli`
- Supabase CLI opcional: `npm install -g supabase`

## Configuración inicial

1. Copia el archivo de entorno:

```bash
cp .env.example .env
```

2. Actualiza los valores con tu proyecto Supabase:

```text
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
```

> Esta versión usa React para el dashboard administrativo, React Native con Expo para la app móvil y Supabase como backend.

3. Instala dependencias en el monorepo:

```bash
npm install
```

## Ejecutar el proyecto

### 1) Dashboard administrativo

```bash
npm run dev:admin
```

- Abre `http://localhost:4173`
- El dashboard web usa la configuración de Supabase desde `.env`
- Actualiza datos en tiempo real con las tablas `tasks` y `profiles`

### 2) App móvil

```bash
npm run dev:mobile
```

- Expo abrirá el proyecto móvil
- Ejecuta en Android, iOS o web desde la interfaz de Expo
- La app carga Supabase desde `app/app.config.js`

### 3) Comandos útiles

```bash
npm run build:admin
npm run dev:mobile
npm --workspace app run android
npm --workspace app run ios
npm --workspace app run web
```

> Si quieres generar paquetes nativos, usa `eas build` después de configurar EAS.

## Supabase

### 1) Crea tu proyecto

- Crea un proyecto en https://app.supabase.com
- Copia la URL y la ANON KEY a `.env`

### 2) Aplica el esquema

- Abre el editor SQL del proyecto en Supabase y pega el contenido de `/supabase/schema.sql`, o ejecútalo con tu cliente SQL.
- Si usas la CLI local de Supabase, puedes hacer:

```bash
supabase db shell
\i supabase/schema.sql
```

- Asegúrate de tener las tablas `profiles`, `tasks` y `app_settings`.

### 3) Local con la CLI (opcional)

```bash
supabase login
supabase init
supabase start
supabase db reset
```

## Configuración de la app

- Dashboard: `admin-panel/src/lib/supabase.ts`
- Móvil: `app/src/lib/supabase.ts`
- Ambos usan el mismo proyecto Supabase

## Notas importantes

- El archivo `.env` no debe subirse al repositorio
- Reinicia `npm run dev:mobile` si haces cambios en `.env`
- Si usas Supabase local, ajusta `SUPABASE_URL` y `SUPABASE_ANON_KEY`

## Validación rápida

```bash
npm install
npm run dev:admin
npm run dev:mobile
```

> Si ves la interfaz en el navegador y la app Expo abre sin errores, el proyecto está listo para probar.
