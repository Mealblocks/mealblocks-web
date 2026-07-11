import {
  MEAL_TYPES,
  type MealblocksState,
  type MealType,
  type Recipe,
} from '../domain/mealblocks.ts'

export type MealblocksAction =
  | { type: 'recipe/create'; recipe: Recipe }
  | { type: 'recipe/update'; recipe: Recipe }
  | { type: 'recipe/delete'; recipeId: string }
  | { type: 'selection/set'; mealType: MealType; recipeId: string }
  | { type: 'selection/clear'; mealType: MealType }

export function mealblocksReducer(
  state: MealblocksState,
  action: MealblocksAction,
): MealblocksState {
  switch (action.type) {
    case 'recipe/create': {
      if (state.recipes.some(({ id }) => id === action.recipe.id)) {
        return state
      }

      return { ...state, recipes: [...state.recipes, action.recipe] }
    }
    case 'recipe/update': {
      if (!state.recipes.some(({ id }) => id === action.recipe.id)) {
        return state
      }

      const selections = { ...state.selections }
      for (const mealType of MEAL_TYPES) {
        if (
          selections[mealType] === action.recipe.id &&
          !action.recipe.mealTypes.includes(mealType)
        ) {
          delete selections[mealType]
        }
      }

      return {
        ...state,
        recipes: state.recipes.map((recipe) =>
          recipe.id === action.recipe.id ? action.recipe : recipe,
        ),
        selections,
      }
    }
    case 'recipe/delete': {
      if (!state.recipes.some(({ id }) => id === action.recipeId)) {
        return state
      }

      const selections = { ...state.selections }
      for (const mealType of MEAL_TYPES) {
        if (selections[mealType] === action.recipeId) {
          delete selections[mealType]
        }
      }

      return {
        ...state,
        recipes: state.recipes.filter(({ id }) => id !== action.recipeId),
        selections,
      }
    }
    case 'selection/set': {
      const recipe = state.recipes.find(({ id }) => id === action.recipeId)
      if (!recipe?.mealTypes.includes(action.mealType)) {
        return state
      }

      return {
        ...state,
        selections: {
          ...state.selections,
          [action.mealType]: action.recipeId,
        },
      }
    }
    case 'selection/clear': {
      if (state.selections[action.mealType] === undefined) {
        return state
      }

      const selections = { ...state.selections }
      delete selections[action.mealType]
      return { ...state, selections }
    }
  }
}

