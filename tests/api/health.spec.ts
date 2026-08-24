import { test, expect } from '@playwright/test';
import { ADMIN_API_BASE_URL, MOBILE_API_BASE_URL } from './fixtures';

// Si la app no logra leer sus secretos de Key Vault al arrancar (JWT secret, connection
// strings, etc.), en la mayoria de configuraciones .NET esto tumba el arranque o hace
// que TODAS las rutas respondan 500. Pedir el swagger.json es una forma barata de
// detectar ese escenario sin necesitar login.
test.describe('Arranque de la app (deteccion indirecta de fallas de Key Vault)', () => {
  test('Admin API expone su swagger.json', async ({ request }) => {
    const res = await request.get(`${ADMIN_API_BASE_URL}/swagger/v1/swagger.json`);
    expect(res.status(), 'Un 500 aca sugiere falla leyendo secretos de Key Vault en el arranque').toBe(200);
  });

  test('Mobile API expone su swagger.json', async ({ request }) => {
    const res = await request.get(`${MOBILE_API_BASE_URL}/swagger/v1/swagger.json`);
    expect(res.status(), 'Un 500 aca sugiere falla leyendo secretos de Key Vault en el arranque').toBe(200);
  });
});
