import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import {
  type MealblocksState,
  type MealType,
  type Recipe,
  type RecipeDraft,
} from '../domain/mealblocks.ts'
import {
  getBrowserStorage,
  loadMealblocksState,
  saveMealblocksState,
} from '../data/storage.ts'
import {
  MealblocksContext,
  type MealblocksContextValue,
} from './mealblocksContext.ts'
import { mealblocksReducer } from './mealblocksReducer.ts'

export interface MealblocksProviderProps {
  children: ReactNode
  storage?: Storage | null
  initialState?: MealblocksState
}

function cloneRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    mealTypes: [...recipe.mealTypes],
    tags: [...recipe.tags],
    ingredients: [...recipe.ingredients],
    steps: [...recipe.steps],
  }
}

export function MealblocksProvider({
  children,
  storage,
  initialState,
}: MealblocksProviderProps) {
  const [activeStorage] = useState<Storage | null>(() =>
    storage === undefined ? getBrowserStorage() : storage,
  )
  const [state, dispatch] = useReducer(
    mealblocksReducer,
    undefined,
    () => initialState ?? loadMealblocksState(activeStorage),
  )

  useEffect(() => {
    saveMealblocksState(state, activeStorage)
  }, [activeStorage, state])

  const createRecipe = useCallback((draft: RecipeDraft): Recipe => {
    const recipe = cloneRecipe({ ...draft, id: globalThis.crypto.randomUUID() })
    dispatch({ type: 'recipe/create', recipe })
    return recipe
  }, [])

  const updateRecipe = useCallback((recipe: Recipe) => {
    dispatch({ type: 'recipe/update', recipe: cloneRecipe(recipe) })
  }, [])

  const deleteRecipe = useCallback((recipeId: string) => {
    dispatch({ type: 'recipe/delete', recipeId })
  }, [])

  const setSelection = useCallback(
    (mealType: MealType, recipeId: string) => {
      dispatch({ type: 'selection/set', mealType, recipeId })
    },
    [],
  )

  const clearSelection = useCallback((mealType: MealType) => {
    dispatch({ type: 'selection/clear', mealType })
  }, [])

  const value = useMemo<MealblocksContextValue>(
    () => ({
      state,
      recipes: state.recipes,
      selections: state.selections,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      setSelection,
      clearSelection,
    }),
    [
      clearSelection,
      createRecipe,
      deleteRecipe,
      setSelection,
      state,
      updateRecipe,
    ],
  )

  return (
    <MealblocksContext.Provider value={value}>
      {children}
    </MealblocksContext.Provider>
  )
}
