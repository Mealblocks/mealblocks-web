export const MEAL_TYPES = ['breakfast', 'lunch', 'snack', 'dinner'] as const

export type MealType = (typeof MEAL_TYPES)[number]

export const FOOD_TAGS = [
  'meat',
  'fish',
  'pasta',
  'rice',
  'eggs',
  'vegetables',
  'legumes',
  'dairy',
  'bread',
] as const

export type FoodTag = (typeof FOOD_TAGS)[number]

export interface Recipe {
  id: string
  name: string
  mealTypes: MealType[]
  tags: FoodTag[]
  description: string
  ingredients: string[]
  steps: string[]
}

export type RecipeDraft = Omit<Recipe, 'id'>

export interface MealblocksState {
  version: 1
  recipes: Recipe[]
  selections: Partial<Record<MealType, string>>
}

export interface DisplayMetadata<T extends string> {
  value: T
  label: string
}

export const MEAL_TYPE_METADATA = [
  { value: 'breakfast', label: 'Colazione' },
  { value: 'lunch', label: 'Pranzo' },
  { value: 'snack', label: 'Spuntino' },
  { value: 'dinner', label: 'Cena' },
] as const satisfies readonly DisplayMetadata<MealType>[]

export const FOOD_TAG_METADATA = [
  { value: 'meat', label: 'Carne' },
  { value: 'fish', label: 'Pesce' },
  { value: 'pasta', label: 'Pasta' },
  { value: 'rice', label: 'Riso' },
  { value: 'eggs', label: 'Uova' },
  { value: 'vegetables', label: 'Verdure' },
  { value: 'legumes', label: 'Legumi' },
  { value: 'dairy', label: 'Latticini' },
  { value: 'bread', label: 'Pane' },
] as const satisfies readonly DisplayMetadata<FoodTag>[]

export const MEAL_TYPE_LABELS = Object.fromEntries(
  MEAL_TYPE_METADATA.map(({ value, label }) => [value, label]),
) as Record<MealType, string>

export const FOOD_TAG_LABELS = Object.fromEntries(
  FOOD_TAG_METADATA.map(({ value, label }) => [value, label]),
) as Record<FoodTag, string>

export function recipeMatchesFilters(
  recipe: Recipe,
  mealType: MealType,
  selectedTags: readonly FoodTag[],
): boolean {
  if (!recipe.mealTypes.includes(mealType)) {
    return false
  }

  return (
    selectedTags.length === 0 ||
    selectedTags.some((tag) => recipe.tags.includes(tag))
  )
}

