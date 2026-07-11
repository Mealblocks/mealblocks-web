import { Check, Plus, SlidersHorizontal, Utensils, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader.tsx'
import { RecipeBadges } from '../components/RecipeBadges.tsx'
import {
  FOOD_TAG_METADATA,
  MEAL_TYPES,
  MEAL_TYPE_LABELS,
  recipeMatchesFilters,
  type FoodTag,
  type MealType,
} from '../domain/index.ts'
import { useMealblocks } from '../state/index.ts'

function isMealType(value: string | undefined): value is MealType {
  return value !== undefined && MEAL_TYPES.some((mealType) => mealType === value)
}

export function ChooserPage() {
  const { mealType: mealTypeParam } = useParams()

  if (!isMealType(mealTypeParam)) {
    return <Navigate to="/" replace />
  }

  return <ValidChooserPage mealType={mealTypeParam} />
}

function ValidChooserPage({ mealType }: { mealType: MealType }) {
  const navigate = useNavigate()
  const { recipes, selections, setSelection } = useMealblocks()
  const [selectedTags, setSelectedTags] = useState<FoodTag[]>([])
  const mealLabel = MEAL_TYPE_LABELS[mealType]

  const matchingRecipes = useMemo(
    () => recipes.filter((recipe) => recipeMatchesFilters(recipe, mealType, selectedTags)),
    [mealType, recipes, selectedTags],
  )

  const toggleTag = (tag: FoodTag) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((value) => value !== tag) : [...current, tag],
    )
  }

  const chooseRecipe = (recipeId: string) => {
    setSelection(mealType, recipeId)
    navigate('/')
  }

  return (
    <div className="page chooser-page">
      <PageHeader
        title={`Scegli per ${mealLabel.toLowerCase()}`}
        backTo="/"
        meta={`${matchingRecipes.length} ${matchingRecipes.length === 1 ? 'ricetta' : 'ricette'}`}
      />

      <section className="filter-panel" aria-labelledby="filter-title">
        <div className="section-heading section-heading--compact">
          <div>
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2 id="filter-title">Cosa contiene</h2>
          </div>
          {selectedTags.length > 0 && (
            <button className="text-button" type="button" onClick={() => setSelectedTags([])}>
              <X size={16} aria-hidden="true" />
              Azzera
            </button>
          )}
        </div>

        <div className="filter-chips" aria-label="Filtra per contenuto">
          {FOOD_TAG_METADATA.map(({ value, label }) => {
            const isSelected = selectedTags.includes(value)
            return (
              <button
                className={`filter-chip${isSelected ? ' filter-chip--selected' : ''}`}
                key={value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleTag(value)}
              >
                {isSelected && <Check size={15} aria-hidden="true" />}
                {label}
              </button>
            )
          })}
        </div>
      </section>

      {matchingRecipes.length === 0 ? (
        <section className="empty-state">
          <Utensils size={30} aria-hidden="true" />
          <h2>Nessuna ricetta trovata</h2>
          <div className="empty-state__actions">
            {selectedTags.length > 0 && (
              <button className="button button--secondary" type="button" onClick={() => setSelectedTags([])}>
                Rimuovi filtri
              </button>
            )}
            <Link className="button button--primary" to={`/ricette/nuova?pasto=${mealType}`}>
              <Plus size={18} aria-hidden="true" />
              Nuova ricetta
            </Link>
          </div>
        </section>
      ) : (
        <div className="chooser-list">
          {matchingRecipes.map((recipe) => {
            const isCurrent = selections[mealType] === recipe.id
            return (
              <article className={`chooser-card${isCurrent ? ' chooser-card--current' : ''}`} key={recipe.id}>
                <div className="chooser-card__content">
                  <div className="chooser-card__heading">
                    <h2>{recipe.name}</h2>
                    {isCurrent && (
                      <span className="current-label">
                        <Check size={14} aria-hidden="true" />
                        Scelta
                      </span>
                    )}
                  </div>
                  {recipe.description.length > 0 && <p>{recipe.description}</p>}
                  <RecipeBadges tags={recipe.tags} limit={4} />
                </div>
                <button
                  className={`button ${isCurrent ? 'button--secondary' : 'button--primary'}`}
                  type="button"
                  onClick={() => chooseRecipe(recipe.id)}
                >
                  {isCurrent ? 'Conferma' : 'Scegli'}
                </button>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
