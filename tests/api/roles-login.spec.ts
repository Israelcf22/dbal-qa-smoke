import { test, expect } from '@playwright/test';
import { login, ADMIN_API_BASE_URL, MOBILE_API_BASE_URL, TEST_USER_PASSWORD } from './fixtures';
import { TEST_USERS, Api } from './test-users';

const API_CONFIG: Record<Api, { baseURL: string; emailField: 'emailOrUserName' | 'email' }> = {
  admin: { baseURL: ADMIN_API_BASE_URL, emailField: 'emailOrUserName' },
  mobile: { baseURL: MOBILE_API_BASE_URL, emailField: 'email' },
};

// Cubre: que el cambio de JWT secret (Key Vault) y de conexion a BD (Entra ID) no rompio
// el login de NINGUN tipo de rol. Cada usuario se prueba solo contra la(s) API(s) donde
// su rol tiene acceso (ver test-users.ts, verificado a mano contra el ambiente real).
test.describe('Login por rol', () => {
  for (const user of TEST_USERS) {
    for (const api of user.apis) {
      const { baseURL, emailField } = API_CONFIG[api];
      test(`${user.role} puede iniciar sesion en ${api} API`, async ({ playwright }) => {
        const ctx = await playwright.request.newContext();
        const session = await login(ctx, baseURL, user.email, TEST_USER_PASSWORD, emailField);
        expect(session.token.split('.').length).toBe(3);
        await ctx.dispose();
      });
    }
  }
});
