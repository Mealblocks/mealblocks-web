import {
  FOOD_TAGS,
  MEAL_TYPES,
  type FoodTag,
  type MealblocksState,
  type MealType,
  type Recipe,
} from '../domain/mealblocks.ts'
import { cloneSeedRecipes } from './seedRecipes.ts'

export const MEALBLOCKS_STORAGE_KEY = 'mealblocks:v1'

const mealTypeSet = new Set<string>(MEAL_TYPES)
const foodTagSet = new Set<string>(FOOD_TAGS)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isMealType(value: unknown): value is MealType {
  return typeof value === 'string' && mealTypeSet.has(value)
}

function isFoodTag(value: unknown): value is FoodTag {
  return typeof value === 'string' && foodTagSet.has(value)
}

function parseStringArray(value: unknown, allowEmpty = true): string[] | null {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0)) {
    return null
  }

  return value.every(isNonEmptyString) ? [...new Set(value)] : null
}

function parseRecipe(value: unknown): Recipe | null {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.name)) {
    return null
  }

  const mealTypes = Array.isArray(value.mealTypes)
    ? [...new Set(value.mealTypes.filter(isMealType))]
    : []
  const tags = Array.isArray(value.tags)
    ? [...new Set(value.tags.filter(isFoodTag))]
    : []
  const ingredients = parseStringArray(value.ingredients, false)
  const steps = parseStringArray(value.steps)

  if (
    mealTypes.length === 0 ||
    tags.length === 0 ||
    typeof value.description !== 'string' ||
    ingredients === null ||
    steps === null
  ) {
    return null
  }

  return {
    id: value.id,
    name: value.name,
    mealTypes,
    tags,
    description: value.description,
    ingredients,
    steps,
  }
}

function emptyState(): MealblocksState {
  return { version: 1, recipes: [], selections: {} }
}

export function createInitialMealblocksState(): MealblocksState {
  return { version: 1, recipes: cloneSeedRecipes(), selections: {} }
}

export function parseMealblocksState(value: unknown): MealblocksState | null {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.recipes) ||
    !isRecord(value.selections)
  ) {
    return null
  }

  const recipes: Recipe[] = []
  const recipeIds = new Set<string>()

  for (const candidate of value.recipes) {
    const recipe = parseRecipe(candidate)
    if (recipe !== null && !recipeIds.has(recipe.id)) {
      recipes.push(recipe)
      recipeIds.add(recipe.id)
    }
  }

  const selections: Partial<Record<MealType, string>> = {}
  for (const mealType of MEAL_TYPES) {
    const recipeId = value.selections[mealType]
    if (typeof recipeId !== 'string') {
      continue
    }

    const recipe = recipes.find(({ id }) => id === recipeId)
    if (recipe?.mealTypes.includes(mealType)) {
      selections[mealType] = recipeId
    }
  }

  return { version: 1, recipes, selections }
}

export function getBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadMealblocksState(
  storage: Storage | null = getBrowserStorage(),
): MealblocksState {
  if (storage === null) {
    return createInitialMealblocksState()
  }

  let serialized: string | null
  try {
    serialized = storage.getItem(MEALBLOCKS_STORAGE_KEY)
  } catch {
    return createInitialMealblocksState()
  }

  if (serialized === null) {
    return createInitialMealblocksState()
  }

  try {
    return parseMealblocksState(JSON.parse(serialized)) ?? emptyState()
  } catch {
    return emptyState()
  }
}

export function saveMealblocksState(
  state: MealblocksState,
  storage: Storage | null = getBrowserStorage(),
): boolean {
  if (storage === null) {
    return false
  }

  try {
    storage.setItem(MEALBLOCKS_STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

