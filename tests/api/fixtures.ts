import { test as base, expect, APIRequestContext } from '@playwright/test';
import { findUser } from './test-users';

export const ADMIN_API_BASE_URL =
  process.env.ADMIN_API_BASE_URL ?? 'https://dbal-service-dev.azurewebsites.net';
export const MOBILE_API_BASE_URL =
  process.env.MOBILE_API_BASE_URL ?? 'https://dbal-service-app-dev.azurewebsites.net';

// Password unica para todos los usuarios de prueba (ver test-users.ts para el roster
// de emails/roles). Definida solo en .env, nunca en codigo.
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD;

// Usuarios "default" para los fixtures adminSession/mobileSession de las specs que no
// necesitan un rol especifico.
const DEFAULT_ADMIN_USER = findUser('AdministradorGeneral');
const DEFAULT_MOBILE_USER = findUser('Mentor');

function requireCreds(email?: string, password?: string) {
  if (!email || !password) {
    throw new Error(
      'Falta TEST_USER_PASSWORD. Copia .env.example a .env y completalo localmente ' +
        '(nunca lo compartas en el chat con Claude).'
    );
  }
}

export type Session = {
  token: string;
  userCode: string;
  raw: unknown;
};

// El cuerpo real de /api/Security/Login puede venir envuelto en un objeto "IResult"
// (ej. { isSuccess, result: {...} } o { data: {...} }) segun como este implementado
// el filtro/wrapper de respuestas. Este helper intenta las formas mas comunes.
function unwrapLoginPayload(body: any): any {
  if (body?.token) return body;
  if (body?.result?.token) return body.result;
  if (body?.data?.token) return body.data;
  return body;
}

export async function login(
  request: APIRequestContext,
  baseURL: string,
  email: string | undefined,
  password: string | undefined,
  // Admin API: RequestLogin { emailOrUserName, password }
  // Mobile API: RequestLoginCandidate { email, password, deviceInfo? }
  emailField: 'emailOrUserName' | 'email' = 'emailOrUserName'
): Promise<Session> {
  requireCreds(email, password);
  const res = await request.post(`${baseURL}/api/Security/Login`, {
    data: { [emailField]: email, password },
  });
  const bodyText = await res.text();
  if (!res.ok()) {
    throw new Error(`Login fallo contra ${baseURL}: HTTP ${res.status()} ${bodyText}`);
  }
  const body = JSON.parse(bodyText);
  const payload = unwrapLoginPayload(body);
  if (!payload?.token) {
    throw new Error(
      `Login respondio 200 pero no se encontro "token" en el body. Ajusta unwrapLoginPayload() ` +
        `en tests/api/fixtures.ts segun la forma real de la respuesta: ${bodyText}`
    );
  }
  return { token: payload.token, userCode: payload.userCode, raw: body };
}

export const test = base.extend<{
  adminSession: Session;
  mobileSession: Session;
}>({
  adminSession: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext();
    const session = await login(ctx, ADMIN_API_BASE_URL, DEFAULT_ADMIN_USER.email, TEST_USER_PASSWORD);
    await use(session);
    await ctx.dispose();
  },
  mobileSession: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext();
    const session = await login(
      ctx,
      MOBILE_API_BASE_URL,
      DEFAULT_MOBILE_USER.email,
      TEST_USER_PASSWORD,
      'email'
    );
    await use(session);
    await ctx.dispose();
  },
});

export { expect, TEST_USER_PASSWORD };
