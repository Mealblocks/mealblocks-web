import { describe, expect, it } from 'vitest'
import type { MealblocksState, Recipe } from '../domain/mealblocks.ts'
import { mealblocksReducer } from './mealblocksReducer.ts'

const recipe: Recipe = {
  id: 'recipe-1',
  name: 'Frittata',
  mealTypes: ['breakfast', 'lunch'],
  tags: ['eggs'],
  description: '',
  ingredients: ['Uova'],
  steps: [],
}

const initialState = (selections: MealblocksState['selections'] = {}): MealblocksState => ({
  version: 1,
  recipes: [recipe],
  selections,
})

describe('mealblocksReducer selections', () => {
  it('assigns compatible recipes and rejects incompatible assignments', () => {
    const assigned = mealblocksReducer(initialState(), {
      type: 'selection/set',
      mealType: 'lunch',
      recipeId: recipe.id,
    })
    expect(assigned.selections).toEqual({ lunch: recipe.id })

    const rejected = mealblocksReducer(assigned, {
      type: 'selection/set',
      mealType: 'dinner',
      recipeId: recipe.id,
    })
    expect(rejected).toBe(assigned)
  })

  it('clears an assigned meal', () => {
    const state = initialState({ breakfast: recipe.id })
    const result = mealblocksReducer(state, {
      type: 'selection/clear',
      mealType: 'breakfast',
    })

    expect(result.selections).toEqual({})
  })

  it('deletes a recipe and every selection that references it', () => {
    const state = initialState({ breakfast: recipe.id, lunch: recipe.id })
    const result = mealblocksReducer(state, {
      type: 'recipe/delete',
      recipeId: recipe.id,
    })

    expect(result.recipes).toEqual([])
    expect(result.selections).toEqual({})
  })

  it('clears only selections made incompatible by a recipe update', () => {
    const state = initialState({ breakfast: recipe.id, lunch: recipe.id })
    const updatedRecipe = { ...recipe, mealTypes: ['lunch'] as const }
    const result = mealblocksReducer(state, {
      type: 'recipe/update',
      recipe: { ...updatedRecipe, mealTypes: [...updatedRecipe.mealTypes] },
    })

    expect(result.recipes[0].mealTypes).toEqual(['lunch'])
    expect(result.selections).toEqual({ lunch: recipe.id })
  })
})
