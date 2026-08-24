import { test, expect, ADMIN_API_BASE_URL, MOBILE_API_BASE_URL } from './fixtures';

function isJwtShaped(token: string): boolean {
  return token.split('.').length === 3;
}

// Cubre: Login, generacion de token, JWT secret leido desde Key Vault.
test.describe('Login / JWT', () => {
  test('Login valido en Admin API entrega un token con forma de JWT', async ({ adminSession }) => {
    expect(isJwtShaped(adminSession.token)).toBeTruthy();
    expect(adminSession.userCode).toBeTruthy();
  });

  test('Login valido en Mobile API entrega un token con forma de JWT', async ({ mobileSession }) => {
    expect(isJwtShaped(mobileSession.token)).toBeTruthy();
  });

  test('Credenciales invalidas en Admin API no deben producir un 500', async ({ request }) => {
    const res = await request.post(`${ADMIN_API_BASE_URL}/api/Security/Login`, {
      data: { emailOrUserName: 'usuario-que-no-existe@test.local', password: 'password-incorrecta-a-proposito' },
    });
    expect(res.status(), 'credenciales invalidas deberian dar 400/401/404, no 500').toBeLessThan(500);
  });

  test('Credenciales invalidas en Mobile API no deben producir un 500', async ({ request }) => {
    const res = await request.post(`${MOBILE_API_BASE_URL}/api/Security/Login`, {
      data: { email: 'usuario-que-no-existe@test.local', password: 'password-incorrecta-a-proposito' },
    });
    expect(res.status()).toBeLessThan(500);
  });
});
