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
})
