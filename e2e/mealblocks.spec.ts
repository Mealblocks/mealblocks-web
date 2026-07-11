import { expect, test } from '@playwright/test'

test('creates, assigns, persists, edits, and deletes a recipe', async ({ page }) => {
  await page.goto('./#/')
  await page.evaluate(() => window.localStorage.clear())

  await page.goto('./#/ricette/nuova?pasto=dinner')
  await page.getByRole('textbox', { name: 'Nome' }).fill('Zuppa di ceci')
  await page.getByRole('checkbox', { name: 'Legumi' }).check()
  await page.getByRole('textbox', { name: 'Ingrediente 1' }).fill('Ceci')
  await page.getByRole('button', { name: 'Aggiungi passaggio' }).click()
  await page.getByRole('textbox', { name: 'Passaggio 1' }).fill('Cuoci i ceci nel brodo.')
  await page.getByRole('button', { name: 'Crea ricetta' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Zuppa di ceci' })).toBeVisible()
  await expect(page.getByText('Cuoci i ceci nel brodo.')).toBeVisible()

  await page.goto('./#/scegli/dinner')
  const recipeCard = page
    .getByRole('heading', { name: 'Zuppa di ceci' })
    .locator('xpath=ancestor::article')
  await recipeCard.getByRole('button', { name: 'Scegli' }).click()

  await expect(page.getByRole('link', { name: 'Zuppa di ceci' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: 'Zuppa di ceci' })).toBeVisible()

  await page.getByRole('link', { name: 'Zuppa di ceci' }).click()
  await page.getByRole('link', { name: 'Modifica' }).click()
  await page.getByRole('textbox', { name: 'Nome' }).fill('Zuppa rustica di ceci')
  await page.getByRole('button', { name: 'Salva modifiche' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Zuppa rustica di ceci' })).toBeVisible()

  await page.goto('./#/ricette')
  const editedCard = page
    .getByRole('heading', { name: 'Zuppa rustica di ceci' })
    .locator('xpath=ancestor::article')
  await editedCard.getByRole('button', { name: 'Elimina Zuppa rustica di ceci' }).click()
  await page.getByRole('button', { name: 'Elimina', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Zuppa rustica di ceci' })).toHaveCount(0)

  await page.goto('./#/')
  await expect(page.getByRole('link', { name: 'Scegli una ricetta per cena' })).toBeVisible()
})

test('loads and reloads a nested route from the production base path', async ({ page }) => {
  await page.goto('./#/ricette')
  await expect(page.getByRole('heading', { level: 1, name: 'Ricette' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Ricette' })).toBeVisible()
})
