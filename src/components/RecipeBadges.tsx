import {
  FOOD_TAG_LABELS,
  MEAL_TYPE_LABELS,
  type FoodTag,
  type MealType,
} from '../domain/index.ts'

interface RecipeBadgesProps {
  mealTypes?: readonly MealType[]
  tags?: readonly FoodTag[]
  limit?: number
}

export function RecipeBadges({ mealTypes = [], tags = [], limit }: RecipeBadgesProps) {
  const allBadges = [
    ...mealTypes.map((value) => ({ kind: 'meal', value, label: MEAL_TYPE_LABELS[value] })),
    ...tags.map((value) => ({ kind: 'tag', value, label: FOOD_TAG_LABELS[value] })),
  ]
  const visibleBadges = limit === undefined ? allBadges : allBadges.slice(0, limit)
  const hiddenCount = allBadges.length - visibleBadges.length

  return (
    <div className="badge-list" aria-label="Categorie della ricetta">
      {visibleBadges.map(({ kind, value, label }) => (
        <span className={`badge badge--${kind}`} key={`${kind}-${value}`}>
          {label}
        </span>
      ))}
      {hiddenCount > 0 && <span className="badge badge--more">+{hiddenCount}</span>}
    </div>
  )
}
