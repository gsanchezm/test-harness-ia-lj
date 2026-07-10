import type { Page } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { STANDARD_USER, type Credentials } from '../data/credentials';

// AuthFlow orquesta el inicio de sesion por UI. Es el punto de reuso de login
// para el resto de slices (catalog, checkout, profile) que requieren estar autenticados.
export class AuthFlow {
  constructor(private readonly page: Page) {}

  // Abre el login y autentica con las credenciales dadas.
  async login(credentials: Credentials): Promise<void> {
    const auth = await new AuthPage(this.page).open();
    await auth.login(credentials.username, credentials.password);
  }

  // Atajo para el usuario estandar (comportamiento "standard").
  // Espera el aterrizaje autenticado en /catalog para que quien llame pueda
  // navegar de inmediato sin carreras con el guardado del token.
  async loginAsStandardUser(): Promise<void> {
    await this.login(STANDARD_USER);
    await this.page.waitForURL(/\/catalog$/);
  }
}
