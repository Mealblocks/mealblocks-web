import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import type { MealblocksState, Recipe } from '../domain/mealblocks.ts'
import { MealblocksProvider } from '../state/MealblocksContext.tsx'

const lunchRecipe: Recipe = {
  id: 'lunch-recipe',
  name: 'Pasta e ceci',
  mealTypes: ['lunch'],
  tags: ['pasta', 'legumes'],
  description: 'Pasta con ceci e rosmarino.',
  ingredients: ['Pasta', 'Ceci'],
  steps: [],
}

function renderApp(initialEntry: string, recipes: Recipe[] = [lunchRecipe]) {
  const initialState: MealblocksState = {
    version: 1,
    recipes,
    selections: {},
  }

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <MealblocksProvider initialState={initialState} storage={null}>
        <App />
      </MealblocksProvider>
    </MemoryRouter>,
  )
}

describe('Mealblocks user flows', () => {
  it('moves from the dashboard to the chooser and assigns a recipe', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(screen.getByRole('link', { name: 'Scegli una ricetta per pranzo' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Scegli per pranzo' })).toBeInTheDocument()

    const recipeCard = screen.getByRole('heading', { name: lunchRecipe.name }).closest('article')
    expect(recipeCard).not.toBeNull()
    await user.click(within(recipeCard as HTMLElement).getByRole('button', { name: 'Scegli' }))

    expect(screen.getByRole('heading', { level: 1, name: 'I tuoi pasti' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: lunchRecipe.name })).toBeInTheDocument()
    expect(screen.getByLabelText('1 pasti scelti su 4')).toBeInTheDocument()
  })

  it('shows all required validation errors before creating a normalized recipe', async () => {
    const user = userEvent.setup()
    const randomUuid = vi.spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValue('00000000-0000-4000-8000-000000000001')
    renderApp('/ricette/nuova', [])

    await user.click(screen.getByRole('button', { name: 'Crea ricetta' }))
    expect(screen.getByText('Inserisci il nome della ricetta.')).toBeInTheDocument()
    expect(screen.getByText('Seleziona almeno un pasto.')).toBeInTheDocument()
    expect(screen.getByText('Seleziona almeno un contenuto.')).toBeInTheDocument()
    expect(screen.getByText('Inserisci almeno un ingrediente.')).toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: /^Nome/ }), '  Zuppa di ceci  ')
    await user.click(screen.getByRole('checkbox', { name: 'Cena' }))
    await user.click(screen.getByRole('checkbox', { name: 'Legumi' }))
    await user.type(screen.getByRole('textbox', { name: 'Ingrediente 1' }), '  Ceci  ')
    await user.click(screen.getByRole('button', { name: 'Crea ricetta' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Zuppa di ceci' })).toBeInTheDocument()
    expect(screen.getByText('Ceci')).toBeInTheDocument()
    expect(randomUuid).toHaveBeenCalledOnce()
  })

  it('searches the recipe library and confirms destructive deletion', async () => {
    const user = userEvent.setup()
    renderApp('/ricette')

    const search = screen.getByRole('searchbox', { name: 'Cerca ricette' })
    await user.type(search, 'pesce')
    expect(screen.getByRole('heading', { name: 'Nessun risultato' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Azzera ricerca' }))
    expect(screen.getByRole('heading', { name: lunchRecipe.name })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: `Elimina ${lunchRecipe.name}` }))
    const firstDialog = screen.getByRole('alertdialog', { name: 'Eliminare la ricetta?' })
    expect(within(firstDialog).getByText(lunchRecipe.name)).toBeInTheDocument()
    await user.click(within(firstDialog).getByRole('button', { name: 'Annulla' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: `Elimina ${lunchRecipe.name}` }))
    const confirmation = screen.getByRole('alertdialog', { name: 'Eliminare la ricetta?' })
    await user.click(within(confirmation).getByRole('button', { name: 'Elimina' }))

    expect(screen.getByRole('heading', { name: 'Nessuna ricetta' })).toBeInTheDocument()
  })

  it('clears an active chooser filter when no recipes match', async () => {
    const user = userEvent.setup()
    renderApp('/scegli/lunch')

    await user.click(screen.getByRole('button', { name: 'Pesce' }))
    expect(screen.getByRole('heading', { name: 'Nessuna ricetta trovata' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Rimuovi filtri' }))
    expect(screen.getByRole('heading', { name: lunchRecipe.name })).toBeInTheDocument()
  })

  it('shows recipe details and the empty preparation state', () => {
    renderApp(`/ricette/${lunchRecipe.id}`)

    expect(screen.getByRole('heading', { level: 1, name: lunchRecipe.name })).toBeInTheDocument()
    const ingredients = screen.getByRole('heading', { name: 'Ingredienti' }).closest('section')
    expect(ingredients).not.toBeNull()
    expect(within(ingredients as HTMLElement).getByText('Pasta')).toBeInTheDocument()
    expect(within(ingredients as HTMLElement).getByText('Ceci')).toBeInTheDocument()
    expect(screen.getByText('Nessun passaggio salvato.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Modifica' })).toHaveAttribute(
      'href',
      `/ricette/${lunchRecipe.id}/modifica`,
    )
  })

  it('redirects an invalid meal chooser back to the dashboard', () => {
    renderApp('/scegli/not-a-meal')

    expect(screen.getByRole('heading', { level: 1, name: 'I tuoi pasti' })).toBeInTheDocument()
  })
})
