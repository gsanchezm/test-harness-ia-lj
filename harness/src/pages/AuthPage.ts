import type { Page, Locator } from '@playwright/test';
import { BasePage } from '../core/BasePage';

// AuthPage modela la pantalla de login del SUT.
// Los inputs no exponen label/role accesible, por eso se usan test ids estables
// (tercera preferencia de AGENTS.md; la app esta instrumentada a proposito con data-testid).
export class AuthPage extends BasePage {
  protected readonly path = '/';

  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly signInButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username-desktop');
    this.passwordInput = page.getByTestId('password-desktop');
    this.signInButton = page.getByTestId('login-button-desktop');
  }

  // La pagina esta lista cuando el contenedor de login es visible.
  protected async ready(): Promise<void> {
    await this.page.getByTestId('screen-login').waitFor({ state: 'visible' });
  }

  // Completa el formulario y envia. No verifica el destino: eso lo asegura el flujo/spec.
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
