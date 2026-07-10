import type { Page, Locator } from '@playwright/test';
import { BasePage } from '../core/BasePage';

// ProfilePage: formulario de perfil editable (nombre, telefono, direccion, notas).
// Al guardar, el SUT muestra un dialogo nativo alert("Profile saved").
export class ProfilePage extends BasePage {
  protected readonly path = '/profile';

  readonly notes: Locator;
  private readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.notes = page.getByTestId('profile-notes');
    this.saveButton = page.getByTestId('profile-save-btn-desktop');
  }

  protected async ready(): Promise<void> {
    await this.page.getByTestId('screen-profile').waitFor({ state: 'visible' });
  }

  async setNotes(value: string): Promise<void> {
    await this.notes.fill(value);
  }

  // Guarda y captura el mensaje del dialogo nativo de confirmacion.
  // Registra el handler antes del click para no perder el evento.
  async save(): Promise<string> {
    const dialogMessage = this.page.waitForEvent('dialog').then(async (dialog) => {
      const message = dialog.message();
      await dialog.accept();
      return message;
    });
    await this.saveButton.click();
    return dialogMessage;
  }
}
