import { Pencil, Plus, Search, Trash2, Utensils } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader.tsx'
import { RecipeBadges } from '../components/RecipeBadges.tsx'
import {
  FOOD_TAG_LABELS,
  MEAL_TYPE_LABELS,
  type Recipe,
} from '../domain/index.ts'
import { useMealblocks } from '../state/index.ts'

export function RecipesPage() {
  const { recipes, deleteRecipe } = useMealblocks()
  const [query, setQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null)

  const visibleRecipes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('it')
    const sorted = [...recipes].sort((left, right) => left.name.localeCompare(right.name, 'it'))

    if (normalizedQuery.length === 0) {
      return sorted
    }

    return sorted.filter((recipe) => {
      const searchable = [
        recipe.name,
        recipe.description,
        ...recipe.mealTypes.map((mealType) => MEAL_TYPE_LABELS[mealType]),
        ...recipe.tags.map((tag) => FOOD_TAG_LABELS[tag]),
      ]
        .join(' ')
        .toLocaleLowerCase('it')
      return searchable.includes(normalizedQuery)
    })
  }, [query, recipes])

  const confirmDelete = () => {
    if (deleteTarget === null) {
      return
    }
    deleteRecipe(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="page recipes-page">
      <PageHeader
        title="Ricette"
        meta={`${recipes.length} ${recipes.length === 1 ? 'ricetta' : 'ricette'}`}
        actions={
          <Link className="button button--primary" to="/ricette/nuova">
            <Plus size={18} aria-hidden="true" />
            Aggiungi
          </Link>
        }
      />

      {recipes.length > 0 && (
        <label className="search-field">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">Cerca ricette</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cerca ricette"
          />
        </label>
      )}

      {visibleRecipes.length === 0 ? (
        <section className="empty-state">
          <Utensils size={30} aria-hidden="true" />
          <h2>{recipes.length === 0 ? 'Nessuna ricetta' : 'Nessun risultato'}</h2>
          {recipes.length === 0 ? (
            <Link className="button button--primary" to="/ricette/nuova">
              <Plus size={18} aria-hidden="true" />
              Aggiungi ricetta
            </Link>
          ) : (
            <button className="button button--secondary" type="button" onClick={() => setQuery('')}>
              Azzera ricerca
            </button>
          )}
        </section>
      ) : (
        <div className="recipe-library">
          {visibleRecipes.map((recipe) => (
            <article className="library-card" key={recipe.id}>
              <Link className="library-card__main" to={`/ricette/${recipe.id}`}>
                <h2>{recipe.name}</h2>
                {recipe.description.length > 0 && <p>{recipe.description}</p>}
                <RecipeBadges mealTypes={recipe.mealTypes} tags={recipe.tags} limit={5} />
              </Link>
              <div className="library-card__actions">
                <Link
                  className="icon-button"
                  to={`/ricette/${recipe.id}/modifica`}
                  aria-label={`Modifica ${recipe.name}`}
                  title="Modifica"
                >
                  <Pencil size={18} aria-hidden="true" />
                </Link>
                <button
                  className="icon-button icon-button--danger"
                  type="button"
                  onClick={() => setDeleteTarget(recipe)}
                  aria-label={`Elimina ${recipe.name}`}
                  title="Elimina"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {deleteTarget !== null && (
        <DeleteRecipeDialog
          recipe={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}

interface DeleteRecipeDialogProps {
  recipe: Recipe
  onCancel: () => void
  onConfirm: () => void
}

function DeleteRecipeDialog({ recipe, onCancel, onConfirm }: DeleteRecipeDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.currentTarget === event.target) {
        onCancel()
      }
    }}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <span className="confirm-dialog__icon" aria-hidden="true">
          <Trash2 size={22} />
        </span>
        <h2 id="delete-dialog-title">Eliminare la ricetta?</h2>
        <p id="delete-dialog-description">
          <strong>{recipe.name}</strong> verrà rimossa anche dai pasti in cui è stata scelta.
        </p>
        <div className="confirm-dialog__actions">
          <button ref={cancelButtonRef} className="button button--secondary" type="button" onClick={onCancel}>
            Annulla
          </button>
          <button className="button button--danger" type="button" onClick={onConfirm}>
            Elimina
          </button>
        </div>
      </section>
    </div>
  )
}
