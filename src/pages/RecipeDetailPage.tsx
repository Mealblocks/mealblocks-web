import { Pencil, SearchX } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader.tsx'
import { RecipeBadges } from '../components/RecipeBadges.tsx'
import { useMealblocks } from '../state/index.ts'

export function RecipeDetailPage() {
  const { recipeId } = useParams()
  const { recipes } = useMealblocks()
  const recipe = recipes.find(({ id }) => id === recipeId)

  if (recipe === undefined) {
    return (
      <section className="empty-state empty-state--page">
        <SearchX size={30} aria-hidden="true" />
        <h1>Ricetta non trovata</h1>
        <Link className="button button--primary" to="/ricette">
          Torna alle ricette
        </Link>
      </section>
    )
  }

  return (
    <article className="page recipe-detail">
      <PageHeader
        title={recipe.name}
        backTo="/ricette"
        backLabel="Torna alle ricette"
        actions={
          <Link className="button button--secondary" to={`/ricette/${recipe.id}/modifica`}>
            <Pencil size={17} aria-hidden="true" />
            Modifica
          </Link>
        }
      />

      <RecipeBadges mealTypes={recipe.mealTypes} tags={recipe.tags} />
      {recipe.description.length > 0 && <p className="recipe-detail__description">{recipe.description}</p>}

      <div className="recipe-detail__grid">
        <section className="detail-section">
          <h2>Ingredienti</h2>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={`${ingredient}-${index}`}>{ingredient}</li>
            ))}
          </ul>
        </section>

        <section className="detail-section">
          <h2>Preparazione</h2>
          {recipe.steps.length > 0 ? (
            <ol className="step-list">
              {recipe.steps.map((step, index) => (
                <li key={`${step}-${index}`}><span>{step}</span></li>
              ))}
            </ol>
          ) : (
            <p className="muted-text">Nessun passaggio salvato.</p>
          )}
        </section>
      </div>
    </article>
  )
}
