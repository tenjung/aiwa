# Aiwa App (Expo)

## Install

```bash
cd /Volumes/data/Dev/aiwa/aiwa-app
npm install
```

## Env

```bash
cp .env.example .env
```

Set values:
- EXPO_PUBLIC_SUPABASE_URL
- EXPO_PUBLIC_SUPABASE_ANON_KEY
- EXPO_PUBLIC_SUPABASE_DB_SCHEMA (`aiwa` 권장)

## Run

```bash
npm run start
```

## Typecheck

```bash
npm run typecheck
```

## Docs
- IA: `/Volumes/data/Dev/aiwa/aiwa-app/docs/IA.md`
- Supabase schema: `/Volumes/data/Dev/aiwa/aiwa-app/supabase/schema.sql`

## Supabase namespace rule
- 이 프로젝트는 DB 오브젝트를 `aiwa` 스키마에만 생성/조회합니다.
- 앱 클라이언트 기본 스키마도 `EXPO_PUBLIC_SUPABASE_DB_SCHEMA=aiwa`로 고정합니다.
- 다른 프로젝트는 각자 별도 스키마를 사용해 충돌을 방지하세요.

## Stack
- Expo + React Native
- Expo Router
- React Query
- Zustand
- Supabase
- Expo Notifications
