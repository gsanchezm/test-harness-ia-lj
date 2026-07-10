import type { Page } from '@playwright/test';

// BasePage aplica el patron Template Method para los page objects:
// define el flujo comun de apertura y deja que cada subclase declare
// su ruta y como verificar que la pagina quedo lista.
export abstract class BasePage {
  protected constructor(protected readonly page: Page) {}

  // Ruta relativa de la pagina; se resuelve contra baseURL del proyecto UI.
  protected abstract readonly path: string;

  // Punto de extension: cada subclase confirma que su pagina cargo.
  protected abstract ready(): Promise<void>;

  // Template Method: navegar y esperar a que la pagina este lista.
  async open(): Promise<this> {
    await this.page.goto(this.path);
    await this.ready();
    return this;
  }
}
