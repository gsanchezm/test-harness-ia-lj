// Credenciales del SUT confirmadas en TEST_PLAN.md (login UI prefilled + POST /api/auth/login 200).
// Fuente unica reutilizada por el flujo de UI y por las specs de API del slice auth.
export interface Credentials {
  username: string;
  password: string;
}

export const STANDARD_USER: Credentials = {
  username: 'standard_user',
  password: 'pizza123',
};
