import * as fs from 'fs';
import * as path from 'path';
import { test, expect, MOBILE_API_BASE_URL } from './fixtures';

const RUN_MUTATING = process.env.RUN_MUTATING_TESTS === 'true';

// Cubre: Blob Storage connection string leida desde Key Vault (subida de archivos).
// ESCRIBE datos reales (reemplaza la foto de perfil del usuario de prueba), por eso
// esta detras de un flag explicito.
test.describe('Subida de archivo (Blob Storage via Key Vault)', () => {
  test.skip(
    !RUN_MUTATING,
    'Prueba deshabilitada por defecto porque MODIFICA datos reales. Activala con RUN_MUTATING_TESTS=true ' +
      'en .env y correla solo contra un usuario de prueba dedicado.'
  );

  test('Mobile API: subir foto de perfil escribe en Blob Storage sin error', async ({ request, mobileSession }) => {
    const imagePath = path.join(__dirname, '..', 'fixtures', 'test-avatar.png');
    const res = await request.post(`${MOBILE_API_BASE_URL}/api/Desafio/UpdateProfilePicture`, {
      headers: { Authorization: `Bearer ${mobileSession.token}` },
      multipart: {
        UserCode: mobileSession.userCode,
        FilePicture: fs.createReadStream(imagePath),
      },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  });
});
