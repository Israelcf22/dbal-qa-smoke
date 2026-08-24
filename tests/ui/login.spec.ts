import { test, expect } from '@playwright/test';
import { findUser } from '../api/test-users';

const PORTAL_URL = process.env.PORTAL_URL ?? 'https://desafiobaldevnew.z19.web.core.windows.net';
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD;
const ADMIN_USER = findUser('AdministradorGeneral');

// Los campos del Portal son web components (bside-components-ui-input-email, etc.) que
// replican el "placeholder" tanto en el host custom-element como en el <input> interno,
// por eso se ancla el selector al tag "input" (si no, hay colision de "strict mode" en
// Playwright: matchea 2 elementos).
const emailInput = (page: import('@playwright/test').Page) =>
  page.locator('input[placeholder="Correo electrónico"]');
const passwordInput = (page: import('@playwright/test').Page) =>
  page.locator('input[placeholder="Contraseña"]');

test.describe('Portal - login end-to-end (UI)', () => {
  test.skip(!TEST_USER_PASSWORD, 'Completa TEST_USER_PASSWORD en .env');

  test('Login exitoso saca al usuario de la pantalla de login', async ({ page }) => {
    await page.goto(PORTAL_URL);
    await emailInput(page).fill(ADMIN_USER.email);
    await passwordInput(page).fill(TEST_USER_PASSWORD!);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect(passwordInput(page)).toBeHidden({ timeout: 15_000 });
  });

  test('La sesion persiste tras recargar la pagina (validacion de JWT desde Key Vault)', async ({ page }) => {
    await page.goto(PORTAL_URL);
    await emailInput(page).fill(ADMIN_USER.email);
    await passwordInput(page).fill(TEST_USER_PASSWORD!);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(passwordInput(page)).toBeHidden({ timeout: 15_000 });

    await page.reload();
    await expect(passwordInput(page)).toHaveCount(0);
  });
});
