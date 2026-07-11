import { describe, expect, it } from 'vitest'
import type { Recipe } from './mealblocks.ts'
import { recipeMatchesFilters } from './mealblocks.ts'

const recipe: Recipe = {
  id: 'recipe-1',
  name: 'Rice bowl',
  mealTypes: ['lunch', 'dinner'],
  tags: ['fish', 'rice', 'vegetables'],
  description: '',
  ingredients: ['Riso'],
  steps: [],
}

describe('recipeMatchesFilters', () => {
  it('matches a compatible meal when no tag filter is active', () => {
    expect(recipeMatchesFilters(recipe, 'lunch', [])).toBe(true)
  })

  it('never matches an incompatible meal', () => {
    expect(recipeMatchesFilters(recipe, 'breakfast', ['fish'])).toBe(false)
  })

  it('uses OR semantics for multiple selected tags', () => {
    expect(recipeMatchesFilters(recipe, 'dinner', ['meat', 'rice'])).toBe(true)
    expect(recipeMatchesFilters(recipe, 'dinner', ['meat', 'eggs'])).toBe(false)
  })
})
