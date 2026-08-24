# dbal-qa-smoke

Smoke tests automatizados, **por fuera** del proyecto de pruebas manuales, para
validar rapidamente el cambio de infraestructura de DBAL:

- Conexion a BD: user/password -> **Entra ID via Managed Identity**
- Secretos (JWT secret, Blob Storage connection string, etc.): `appsettings.json` -> **Key Vault**

No prueba logica de negocio ni reglas de validacion (eso no cambio). Prueba que la
plomeria nueva (identidad administrada + Key Vault) funcione de punta a punta.

## Que cubre cada archivo

| Archivo | Que valida | Por que |
|---|---|---|
| `tests/api/health.spec.ts` | `GET /swagger/v1/swagger.json` en ambas APIs | Si Key Vault falla en el arranque, muchas apps .NET caen con 500 en todo. Es la señal mas barata de un problema de Key Vault. |
| `tests/api/auth.spec.ts` | Login valido e invalido en Admin y Mobile API | JWT secret leido desde Key Vault; generacion de token. |
| `tests/api/db-read-smoke.spec.ts` | Lecturas autenticadas de catalogo y perfil en ambas APIs | Conexion a BD via Entra ID/Managed Identity, en las dos identidades administradas por separado. |
| `tests/api/file-upload.spec.ts` | Subida de foto de perfil (Mobile API) | Blob Storage connection string desde Key Vault. **Escribe datos reales**, deshabilitado por defecto. |
| `tests/ui/login.spec.ts` | Login real en el Portal + persistencia de sesion tras reload | Cadena completa frontend -> Mobile/Admin API -> JWT. |

No se automatizo la prueba de envio de correo (Brevo) porque, segun el brief, requiere
cambiar el email de un usuario de prueba en la BD a uno real tuyo -- eso es una prueba
manual de una sola vez, no algo para correr en cada ejecucion (ademas el plan gratuito
de Brevo tiene limite de 300 emails/dia). Notification Hub tampoco se cubre: no esta
configurado en dev segun el brief.

## Setup

```bash
cd dbal-qa-smoke
npm install
npx playwright install chromium
```

`.env` ya existe con la password de prueba y las URLs cargadas (esta en `.gitignore`,
nunca se sube a un repo ni se pega en el chat con Claude). Solo falta completar
`TEST_USER_EMAIL` con un usuario de prueba concreto que exista en la BD de dev.

## Correr las pruebas

```bash
npm run test:api   # solo API (health, auth, db-read, file-upload si esta habilitado)
npm run test:ui    # solo UI (login en el Portal)
npm test           # todo
npm run report     # abre el reporte HTML de la ultima corrida
```

Para habilitar la prueba que escribe datos (subida de foto), en `.env`:

```
RUN_MUTATING_TESTS=true
```

Usa un usuario de prueba dedicado para eso, no uno que te importe conservar intacto.

## Pendiente / supuestos a confirmar

1. **Comparacion contra el ambiente anterior**: el brief solo da la URL del frontend
   viejo (`desafiobaldev.z21...`), no la del backend viejo. Si ese backend con
   user/password sigue vivo en algun App Service, agrega sus URLs en
   `ADMIN_API_BASE_URL_LEGACY` / `MOBILE_API_BASE_URL_LEGACY` en `.env` y avisame para
   sumar specs que comparen respuesta por respuesta. Si no sigue vivo, la comparacion
   se hace solo manualmente contra el frontend `z21` como indica el protocolo de bugs
   del brief.
2. **Header de autenticacion**: el swagger no documenta el security scheme (no trae
   `securitySchemes`), asi que asumi `Authorization: Bearer {token}` por ser el estandar
   .NET/JWT. Si el Portal usa otro mecanismo (cookie, header custom), avisame para
   ajustar `tests/api/fixtures.ts`.
3. **Forma exacta de la respuesta de login**: el swagger muestra `ResponseLoginIResult`
   pero no expande el wrapper (`IResult` sugiere que el token puede venir anidado, ej.
   `{ result: { token, userCode, ... } }`). `unwrapLoginPayload()` en `fixtures.ts` prueba
   las formas mas comunes; si la primera corrida falla con "no se encontro token",
   pega ahi el JSON real (sin credenciales) y lo ajusto.
4. **Selectores post-login del Portal**: no pude ver el dashboard sin credenciales
   reales, asi que `tests/ui/login.spec.ts` solo verifica que el formulario de login
   desaparezca. Si quieres un assert mas fuerte (nombre de usuario visible, URL de
   dashboard, etc.), dime que elemento buscar.

## Sobre el manejo de credenciales

Esto se armo respetando la restriccion que pusiste: ningun usuario/password pasa por el
chat. Los tests leen `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` de tu `.env` local en
tiempo de ejecucion; yo (Claude) nunca los veo.
