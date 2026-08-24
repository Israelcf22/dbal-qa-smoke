import { test, expect, ADMIN_API_BASE_URL, MOBILE_API_BASE_URL } from './fixtures';

// Cubre: conexion a BD via Entra ID / Managed Identity, en ambas APIs por separado
// (cada App Service tiene su propia identidad administrada).
test.describe('Lectura de BD via Entra ID / Managed Identity', () => {
  test('Admin API: catalogo de empresas se lee correctamente', async ({ request, adminSession }) => {
    const res = await request.get(`${ADMIN_API_BASE_URL}/api/Catalog/GetEnterprisesAll`, {
      headers: { Authorization: `Bearer ${adminSession.token}` },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  });

  test('Admin API: perfil del usuario logueado se lee correctamente (consulta parametrizada por UserCode)', async ({
    request,
    adminSession,
  }) => {
    const res = await request.get(`${ADMIN_API_BASE_URL}/api/Desafio/GetProfileByUser/${adminSession.userCode}`, {
      headers: { Authorization: `Bearer ${adminSession.token}` },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  });

  test('Mobile API: catalogo de habilidades se lee correctamente', async ({ request, mobileSession }) => {
    const res = await request.get(`${MOBILE_API_BASE_URL}/api/Catalog/GetSkillsAll`, {
      headers: { Authorization: `Bearer ${mobileSession.token}` },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  });

  test('Mobile API: perfil del usuario logueado se lee correctamente', async ({ request, mobileSession }) => {
    const res = await request.get(`${MOBILE_API_BASE_URL}/api/Desafio/GetProfileByUser/${mobileSession.userCode}`, {
      headers: { Authorization: `Bearer ${mobileSession.token}` },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  });
});
