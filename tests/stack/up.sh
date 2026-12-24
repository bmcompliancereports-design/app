#!/usr/bin/env bash
# Starts a throwaway Supabase (Postgres, Auth, REST, Storage) in Docker, applies the
# real migration, creates one test admin, and writes .env.local. Test use only.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ -e .env.local ] && ! grep -q '^# local test stack' .env.local; then
  echo ".env.local exists and was not made by this script. Move it away first." >&2; exit 1
fi
PG=supabase/postgres:17.12.0.013 AUTH=supabase/gotrue:v2.200.0 REST=postgrest/postgrest:latest STORE=supabase/storage-api:v1.112.43
SECRET=local-test-secret-local-test-secret-0000
PW=postgres
jwt() { node -e '
const c=require("crypto"),b=(o)=>Buffer.from(JSON.stringify(o)).toString("base64url");
const h=b({alg:"HS256",typ:"JWT"})+"."+b({role:process.argv[2],iss:"supabase",iat:1700000000,exp:4000000000});
console.log(h+"."+c.createHmac("sha256",process.argv[1]).update(h).digest("base64url"))' "$SECRET" "$1"; }
ANON=$(jwt anon); SERVICE=$(jwt service_role)

tests/stack/down.sh
docker run -d --name nmp-db --network host -e POSTGRES_PASSWORD=$PW -e JWT_SECRET=$SECRET $PG postgres -c config_file=/etc/postgresql/postgresql.conf -p 55432 >/dev/null
sql() { docker exec -i -e PGPASSWORD=$PW nmp-db psql -h 127.0.0.1 -p 55432 -U "${U:-postgres}" -d postgres -v ON_ERROR_STOP=1 -q "$@"; }
for _ in $(seq 60); do U=supabase_admin sql -c 'select 1' >/dev/null 2>&1 && break; sleep 0.5; done
U=supabase_admin sql -c "alter role authenticator password '$PW'; alter role supabase_auth_admin password '$PW'; alter role supabase_storage_admin password '$PW';"

docker run -d --name nmp-auth --network host -e GOTRUE_API_HOST=127.0.0.1 -e PORT=55441 -e GOTRUE_API_PORT=55441 -e API_EXTERNAL_URL=http://127.0.0.1:55440/auth/v1 \
  -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_DATABASE_URL="postgres://supabase_auth_admin:$PW@127.0.0.1:55432/postgres" \
  -e GOTRUE_SITE_URL=http://127.0.0.1:3100 -e GOTRUE_JWT_SECRET=$SECRET -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated \
  -e GOTRUE_JWT_ADMIN_ROLES=service_role -e GOTRUE_MAILER_AUTOCONFIRM=true -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true $AUTH >/dev/null
docker run -d --name nmp-store --network host -e SERVER_PORT=55443 -e SERVER_HOST=127.0.0.1 -e ANON_KEY=$ANON -e SERVICE_KEY=$SERVICE -e AUTH_JWT_SECRET=$SECRET -e PGRST_JWT_SECRET=$SECRET \
  -e DATABASE_URL="postgres://supabase_storage_admin:$PW@127.0.0.1:55432/postgres" -e STORAGE_BACKEND=file -e FILE_STORAGE_BACKEND_PATH=/tmp/storage \
  -e TENANT_ID=stub -e REGION=stub -e GLOBAL_S3_BUCKET=stub -e FILE_SIZE_LIMIT=5242880 -e ENABLE_IMAGE_TRANSFORMATION=false -e POSTGREST_URL=http://127.0.0.1:55442 $STORE >/dev/null
node tests/stack/gateway.mjs >/dev/null 2>&1 & echo $! > tests/stack/.gateway.pid

for _ in $(seq 120); do
  sql -tAc "select 1 from information_schema.columns where table_schema='storage' and table_name='buckets' and column_name='allowed_mime_types'" 2>/dev/null | grep -q 1 \
    && curl -fs http://127.0.0.1:55441/health >/dev/null && curl -fs http://127.0.0.1:55443/status >/dev/null && break
  sleep 0.5
done
for f in supabase/migrations/*.sql; do sql -1 < "$f"; done
docker run -d --name nmp-rest --network host -e PGRST_DB_URI="postgres://authenticator:$PW@127.0.0.1:55432/postgres" -e PGRST_DB_SCHEMAS=public \
  -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET=$SECRET -e PGRST_SERVER_PORT=55442 -e PGRST_SERVER_HOST=127.0.0.1 $REST >/dev/null

mk() { curl -fs -X POST http://127.0.0.1:55440/auth/v1/admin/users -H "apikey: $SERVICE" -H "content-type: application/json" \
  -d "{\"email\":\"$1\",\"password\":\"test-password-only\",\"email_confirm\":true}" >/dev/null; }
mk admin@example.test; mk stranger@example.test
sql -c "insert into public.admins (user_id) select id from auth.users where email='admin@example.test'"
for _ in $(seq 60); do curl -fs "http://127.0.0.1:55440/rest/v1/site_settings?select=id" -H "apikey: $ANON" >/dev/null && break; sleep 0.3; done

cat > .env.local <<ENV
# local test stack — written by tests/stack/up.sh
SUPABASE_URL=http://127.0.0.1:55440
SUPABASE_ANON_KEY=$ANON
SUPABASE_SERVICE_ROLE_KEY=$SERVICE
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3100
ENV
echo "stack ready"
