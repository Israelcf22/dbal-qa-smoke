// Roster de usuarios de prueba (datos de entorno dev, no productivo). La password es
// unica para todos y vive en .env (TEST_USER_PASSWORD), nunca aqui.
//
// "apis" indica en cual(es) backend puede iniciar sesion ese rol, verificado a mano
// contra el ambiente real:
//   - Lider es el unico rol que loguea en AMBAS apis.
//   - AdministradorGeneral, DesarrolloOrganizacional y RecursosHumanos: solo Admin API.
//   - Mentor y Usuario: solo Mobile API.

export type Api = 'admin' | 'mobile';

export type TestUser = {
  role: string;
  email: string;
  userCode: string;
  apis: Api[];
};

export const TEST_USERS: TestUser[] = [
  {
    role: 'AdministradorGeneral',
    email: 'adiaz@test.desafiobal.local',
    userCode: '7CA8661A-C405-4C92-9CA9-EE4FC32BD3CD',
    apis: ['admin'],
  },
  {
    role: 'Mentor',
    email: 'testalejandro.hernandez@test.desafiobal.local',
    userCode: '30293053-6345-45A4-A892-8709E34710F5',
    apis: ['mobile'],
  },
  {
    role: 'DesarrolloOrganizacional',
    email: 'smalfavon@test.desafiobal.local',
    userCode: '9DBD4F94-D6A3-4D52-91B1-E7C8431344F9',
    apis: ['admin'],
  },
  {
    role: 'Lider',
    email: 'testalberto_krebs@test.desafiobal.local',
    userCode: 'D11461C6-0F3D-476D-A56D-B334BA6EBBA5',
    apis: ['admin', 'mobile'],
  },
  {
    role: 'RecursosHumanos',
    email: 'apoco@test.desafiobal.local',
    userCode: 'F03126D8-245D-483B-AEF9-2F2FC00CF251',
    apis: ['admin'],
  },
  {
    role: 'Usuario',
    email: 'testatecolapa@test.desafiobal.local',
    userCode: 'C43CD959-ED6D-4FB2-BD87-F50A07D93EA9',
    apis: ['mobile'],
  },
];

export function findUser(role: string): TestUser {
  const user = TEST_USERS.find((u) => u.role === role);
  if (!user) throw new Error(`No hay usuario de prueba con rol "${role}" en test-users.ts`);
  return user;
}
