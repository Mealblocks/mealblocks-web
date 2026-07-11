import { describe, expect, it } from 'vitest'
import type { MealblocksState, Recipe } from '../domain/mealblocks.ts'
import {
  MEALBLOCKS_STORAGE_KEY,
  loadMealblocksState,
  parseMealblocksState,
  saveMealblocksState,
} from './storage.ts'

const recipe: Recipe = {
  id: 'recipe-1',
  name: 'Pasta e ceci',
  mealTypes: ['lunch'],
  tags: ['pasta', 'legumes'],
  description: 'Un piatto completo.',
  ingredients: ['Pasta', 'Ceci'],
  steps: ['Cuoci e unisci.'],
}

describe('mealblocks storage', () => {
  it('installs independent seed data when storage has no document', () => {
    const first = loadMealblocksState(window.localStorage)
    const second = loadMealblocksState(window.localStorage)

    expect(first.version).toBe(1)
    expect(first.recipes.length).toBeGreaterThanOrEqual(8)
    expect(first.selections).toEqual({})
    expect(first.recipes).not.toBe(second.recipes)
    expect(first.recipes[0]).not.toBe(second.recipes[0])
  })

  it('parses valid recipes while discarding duplicates and invalid selections', () => {
    const parsed = parseMealblocksState({
      version: 1,
      recipes: [
        recipe,
        { ...recipe, name: 'Duplicata' },
        { ...recipe, id: 'invalid-recipe', mealTypes: [], tags: [] },
      ],
      selections: {
        lunch: recipe.id,
        dinner: recipe.id,
        breakfast: 'missing-recipe',
      },
    })

    expect(parsed).toEqual({
      version: 1,
      recipes: [recipe],
      selections: { lunch: recipe.id },
    })
  })

  it('persists and reloads a valid state document', () => {
    const state: MealblocksState = {
      version: 1,
      recipes: [recipe],
      selections: { lunch: recipe.id },
    }

    expect(saveMealblocksState(state, window.localStorage)).toBe(true)
    expect(JSON.parse(window.localStorage.getItem(MEALBLOCKS_STORAGE_KEY) ?? '')).toEqual(state)
    expect(loadMealblocksState(window.localStorage)).toEqual(state)
  })

  it('uses an empty state for corrupted or structurally invalid stored data', () => {
    window.localStorage.setItem(MEALBLOCKS_STORAGE_KEY, '{not-json')
    expect(loadMealblocksState(window.localStorage)).toEqual({
      version: 1,
      recipes: [],
      selections: {},
    })

    window.localStorage.setItem(MEALBLOCKS_STORAGE_KEY, JSON.stringify({ version: 2 }))
    expect(loadMealblocksState(window.localStorage)).toEqual({
      version: 1,
      recipes: [],
      selections: {},
    })
  })
})
