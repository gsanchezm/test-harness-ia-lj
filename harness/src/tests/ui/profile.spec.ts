import { test, expect } from '../../shared/fixtures';

// TEST_PLAN.md U7 (ui, slice profile): editar y guardar persiste tras recargar.
// `profilePage` ya llega autenticado y con el perfil abierto. U7 edita `notes`
// (A7 edita `address`), asi ambas specs de perfil no se cruzan.
test.describe('profile (ui)', () => {
  test('U7 editar y guardar notas persiste tras recargar', async ({ profilePage }) => {
    const note = `QA notes ${Date.now()}`;

    await profilePage.setNotes(note);
    const message = await profilePage.save();
    expect(message).toBe('Profile saved');

    await profilePage.open(); // recarga /profile
    await expect(profilePage.notes).toHaveValue(note);
  });
});
