import {
  Coffee,
  Cookie,
  Plus,
  RefreshCw,
  Soup,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { RecipeBadges } from '../components/RecipeBadges.tsx'
import {
  MEAL_TYPE_METADATA,
  type MealType,
} from '../domain/index.ts'
import { useMealblocks } from '../state/index.ts'

const MEAL_ICONS: Record<MealType, LucideIcon> = {
  breakfast: Coffee,
  lunch: Utensils,
  snack: Cookie,
  dinner: Soup,
}

export function DashboardPage() {
  const { recipes, selections, clearSelection } = useMealblocks()
  const selectedCount = Object.values(selections).filter(Boolean).length

  return (
    <div className="page dashboard-page">
      <header className="dashboard-heading">
        <div>
          <p className="eyebrow">Oggi</p>
          <h1>I tuoi pasti</h1>
        </div>
        <p className="selection-progress" aria-label={`${selectedCount} pasti scelti su 4`}>
          <strong>{selectedCount}</strong> / 4
        </p>
      </header>

      <div className="meal-grid">
        {MEAL_TYPE_METADATA.map(({ value: mealType, label }) => {
          const Icon = MEAL_ICONS[mealType]
          const selectedRecipeId = selections[mealType]
          const recipe = recipes.find(({ id }) => id === selectedRecipeId)

          return (
            <section className={`meal-block meal-block--${mealType}`} key={mealType}>
              <header className="meal-block__header">
                <span className="meal-block__icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h2>{label}</h2>
              </header>

              {recipe === undefined ? (
                <Link
                  className="empty-meal"
                  to={`/scegli/${mealType}`}
                  aria-label={`Scegli una ricetta per ${label.toLowerCase()}`}
                >
                  <span className="empty-meal__plus" aria-hidden="true">
                    <Plus size={24} />
                  </span>
                  <span>Scegli un piatto</span>
                </Link>
              ) : (
                <div className="selected-meal">
                  <div className="selected-meal__content">
                    <Link className="selected-meal__title" to={`/ricette/${recipe.id}`}>
                      {recipe.name}
                    </Link>
                    {recipe.description.length > 0 && <p>{recipe.description}</p>}
                    <RecipeBadges tags={recipe.tags} limit={3} />
                  </div>
                  <div className="selected-meal__actions">
                    <Link className="button button--secondary" to={`/scegli/${mealType}`}>
                      <RefreshCw size={17} aria-hidden="true" />
                      Cambia
                    </Link>
                    <button
                      className="icon-button icon-button--danger"
                      type="button"
                      onClick={() => clearSelection(mealType)}
                      aria-label={`Rimuovi ${recipe.name} da ${label.toLowerCase()}`}
                      title="Rimuovi dal pasto"
                    >
                      <X size={19} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
