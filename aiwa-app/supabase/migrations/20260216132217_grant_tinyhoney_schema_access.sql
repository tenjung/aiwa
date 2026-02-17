
-- tinyhoney 스키마를 PostgREST API에 노출하기 위한 권한 부여
GRANT USAGE ON SCHEMA tinyhoney TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA tinyhoney TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA tinyhoney TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA tinyhoney TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA tinyhoney GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA tinyhoney GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA tinyhoney GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- PostgREST에 tinyhoney 스키마 추가 (pgrst.db_schemas 설정 업데이트)
ALTER ROLE authenticator SET pgrst.db_schemas = 'public, tinyhoney';

-- PostgREST 설정 리로드를 위한 NOTIFY
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';
;
