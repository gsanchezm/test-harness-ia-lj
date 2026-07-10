import type { Page, Locator } from '@playwright/test';

// MenuPage modela el app-shell (banner de navegacion) presente en toda pagina autenticada.
// Es un componente compartido, no una pantalla con ruta propia, por eso no extiende BasePage.
export class MenuPage {
  private readonly catalogLink: Locator;
  private readonly checkoutLink: Locator;
  private readonly profileLink: Locator;
  private readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.catalogLink = page.getByTestId('nav-catalog');
    this.checkoutLink = page.getByTestId('nav-checkout');
    this.profileLink = page.getByTestId('nav-profile');
    this.logoutButton = page.getByTestId('logout-btn');
  }

  // El nombre de usuario se muestra en el banner (sin test id propio):
  // se localiza por rol de banner + texto.
  username(name: string): Locator {
    return this.page.getByRole('banner').getByText(name, { exact: true });
  }

  async goToCatalog(): Promise<void> {
    await this.catalogLink.click();
  }

  async goToCheckout(): Promise<void> {
    await this.checkoutLink.click();
  }

  async goToProfile(): Promise<void> {
    await this.profileLink.click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
