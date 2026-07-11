import { createContext } from 'react'
import type {
  MealblocksState,
  MealType,
  Recipe,
  RecipeDraft,
} from '../domain/mealblocks.ts'

export interface MealblocksContextValue {
  state: MealblocksState
  recipes: Recipe[]
  selections: Partial<Record<MealType, string>>
  createRecipe: (draft: RecipeDraft) => Recipe
  updateRecipe: (recipe: Recipe) => void
  deleteRecipe: (recipeId: string) => void
  setSelection: (mealType: MealType, recipeId: string) => void
  clearSelection: (mealType: MealType) => void
}

export const MealblocksContext = createContext<MealblocksContextValue | null>(null)

