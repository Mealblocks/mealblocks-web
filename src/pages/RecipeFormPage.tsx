import { Check, Plus, Save, SearchX, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader.tsx'
import {
  FOOD_TAG_METADATA,
  MEAL_TYPES,
  MEAL_TYPE_METADATA,
  type FoodTag,
  type MealType,
  type RecipeDraft,
} from '../domain/index.ts'
import { useMealblocks } from '../state/index.ts'

interface RecipeFormPageProps {
  mode: 'create' | 'edit'
}

type FormErrors = Partial<Record<'name' | 'mealTypes' | 'tags' | 'ingredients', string>>

function isMealType(value: string | null): value is MealType {
  return value !== null && MEAL_TYPES.some((mealType) => mealType === value)
}

function emptyDraft(defaultMealType: MealType | null): RecipeDraft {
  return {
    name: '',
    mealTypes: defaultMealType === null ? [] : [defaultMealType],
    tags: [],
    description: '',
    ingredients: [''],
    steps: [],
  }
}

function copyDraft(draft: RecipeDraft): RecipeDraft {
  return {
    ...draft,
    mealTypes: [...draft.mealTypes],
    tags: [...draft.tags],
    ingredients: [...draft.ingredients],
    steps: [...draft.steps],
  }
}

export function RecipeFormPage({ mode }: RecipeFormPageProps) {
  const navigate = useNavigate()
  const { recipeId } = useParams()
  const [searchParams] = useSearchParams()
  const { recipes, createRecipe, updateRecipe } = useMealblocks()
  const existingRecipe = mode === 'edit' ? recipes.find(({ id }) => id === recipeId) : undefined
  const requestedMealType = searchParams.get('pasto')
  const defaultMealType = isMealType(requestedMealType) ? requestedMealType : null
  const [draft, setDraft] = useState<RecipeDraft>(() =>
    existingRecipe === undefined ? emptyDraft(defaultMealType) : copyDraft(existingRecipe),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  if (mode === 'edit' && existingRecipe === undefined) {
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

  const returnPath = existingRecipe === undefined ? '/ricette' : `/ricette/${existingRecipe.id}`

  const toggleMealType = (mealType: MealType) => {
    setDraft((current) => ({
      ...current,
      mealTypes: current.mealTypes.includes(mealType)
        ? current.mealTypes.filter((value) => value !== mealType)
        : [...current.mealTypes, mealType],
    }))
    setErrors((current) => ({ ...current, mealTypes: undefined }))
  }

  const toggleTag = (tag: FoodTag) => {
    setDraft((current) => ({
      ...current,
      tags: current.tags.includes(tag)
        ? current.tags.filter((value) => value !== tag)
        : [...current.tags, tag],
    }))
    setErrors((current) => ({ ...current, tags: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedDraft: RecipeDraft = {
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      ingredients: draft.ingredients.map((value) => value.trim()).filter(Boolean),
      steps: draft.steps.map((value) => value.trim()).filter(Boolean),
    }
    const nextErrors: FormErrors = {}

    if (normalizedDraft.name.length === 0) {
      nextErrors.name = 'Inserisci il nome della ricetta.'
    }
    if (normalizedDraft.mealTypes.length === 0) {
      nextErrors.mealTypes = 'Seleziona almeno un pasto.'
    }
    if (normalizedDraft.tags.length === 0) {
      nextErrors.tags = 'Seleziona almeno un contenuto.'
    }
    if (normalizedDraft.ingredients.length === 0) {
      nextErrors.ingredients = 'Inserisci almeno un ingrediente.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (mode === 'create') {
      const recipe = createRecipe(normalizedDraft)
      navigate(`/ricette/${recipe.id}`)
      return
    }

    if (existingRecipe !== undefined) {
      updateRecipe({ ...normalizedDraft, id: existingRecipe.id })
      navigate(`/ricette/${existingRecipe.id}`)
    }
  }

  return (
    <div className="page recipe-form-page">
      <PageHeader
        title={mode === 'create' ? 'Nuova ricetta' : 'Modifica ricetta'}
        backTo={returnPath}
      />

      <form className="recipe-form" onSubmit={handleSubmit} noValidate>
        <section className="form-section">
          <h2>Informazioni</h2>
          <div className="form-grid">
            <div className="field field--full">
              <label htmlFor="recipe-name">Nome</label>
              <input
                id="recipe-name"
                autoFocus
                type="text"
                value={draft.name}
                aria-invalid={errors.name !== undefined}
                aria-describedby={errors.name === undefined ? undefined : 'name-error'}
                onChange={(event) => {
                  setDraft((current) => ({ ...current, name: event.target.value }))
                  setErrors((current) => ({ ...current, name: undefined }))
                }}
              />
              {errors.name !== undefined && <span className="field-error" id="name-error">{errors.name}</span>}
            </div>

            <div className="field field--full">
              <label htmlFor="recipe-description">Descrizione <span className="field__optional" aria-hidden="true">Facoltativa</span></label>
              <textarea
                id="recipe-description"
                rows={3}
                value={draft.description}
                onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              />
            </div>
          </div>
        </section>

        <fieldset className="form-section option-fieldset" aria-describedby={errors.mealTypes === undefined ? undefined : 'meal-types-error'}>
          <legend>Pasti</legend>
          <div className="option-grid option-grid--meals">
            {MEAL_TYPE_METADATA.map(({ value, label }) => {
              const checked = draft.mealTypes.includes(value)
              return (
                <label className={`option-check${checked ? ' option-check--selected' : ''}`} key={value}>
                  <input type="checkbox" checked={checked} onChange={() => toggleMealType(value)} />
                  <span className="option-check__box" aria-hidden="true">
                    {checked && <Check size={15} />}
                  </span>
                  <span>{label}</span>
                </label>
              )
            })}
          </div>
          {errors.mealTypes !== undefined && <span className="field-error" id="meal-types-error">{errors.mealTypes}</span>}
        </fieldset>

        <fieldset className="form-section option-fieldset" aria-describedby={errors.tags === undefined ? undefined : 'tags-error'}>
          <legend>Contenuto</legend>
          <div className="option-grid">
            {FOOD_TAG_METADATA.map(({ value, label }) => {
              const checked = draft.tags.includes(value)
              return (
                <label className={`option-check${checked ? ' option-check--selected' : ''}`} key={value}>
                  <input type="checkbox" checked={checked} onChange={() => toggleTag(value)} />
                  <span className="option-check__box" aria-hidden="true">
                    {checked && <Check size={15} />}
                  </span>
                  <span>{label}</span>
                </label>
              )
            })}
          </div>
          {errors.tags !== undefined && <span className="field-error" id="tags-error">{errors.tags}</span>}
        </fieldset>

        <StringListEditor
          label="Ingredienti"
          itemLabel="Ingrediente"
          addLabel="Aggiungi ingrediente"
          values={draft.ingredients}
          error={errors.ingredients}
          keepOneRow
          onChange={(ingredients) => {
            setDraft((current) => ({ ...current, ingredients }))
            setErrors((current) => ({ ...current, ingredients: undefined }))
          }}
        />

        <StringListEditor
          label="Preparazione"
          itemLabel="Passaggio"
          addLabel="Aggiungi passaggio"
          values={draft.steps}
          onChange={(steps) => setDraft((current) => ({ ...current, steps }))}
        />

        <div className="form-actions">
          <Link
            className="button button--secondary"
            to={returnPath}
          >
            Annulla
          </Link>
          <button className="button button--primary" type="submit">
            <Save size={18} aria-hidden="true" />
            {mode === 'create' ? 'Crea ricetta' : 'Salva modifiche'}
          </button>
        </div>
      </form>
    </div>
  )
}

interface StringListEditorProps {
  label: string
  itemLabel: string
  addLabel: string
  values: string[]
  error?: string
  keepOneRow?: boolean
  onChange: (values: string[]) => void
}

function StringListEditor({
  label,
  itemLabel,
  addLabel,
  values,
  error,
  keepOneRow = false,
  onChange,
}: StringListEditorProps) {
  const updateValue = (index: number, value: string) => {
    onChange(values.map((current, currentIndex) => currentIndex === index ? value : current))
  }

  const removeValue = (index: number) => {
    const nextValues = values.filter((_, currentIndex) => currentIndex !== index)
    onChange(keepOneRow && nextValues.length === 0 ? [''] : nextValues)
  }

  return (
    <section className="form-section list-editor" aria-label={label}>
      <div className="section-heading">
        <h2>{label}</h2>
        <button className="button button--secondary button--small" type="button" onClick={() => onChange([...values, ''])}>
          <Plus size={16} aria-hidden="true" />
          {addLabel}
        </button>
      </div>
      <div className="list-editor__rows">
        {values.map((value, index) => (
          <div className="list-editor__row" key={index}>
            <label className="sr-only" htmlFor={`${itemLabel}-${index}`}>{itemLabel} {index + 1}</label>
            <input
              id={`${itemLabel}-${index}`}
              type="text"
              value={value}
              placeholder={`${itemLabel} ${index + 1}`}
              onChange={(event) => updateValue(index, event.target.value)}
            />
            <button
              className="icon-button icon-button--danger"
              type="button"
              onClick={() => removeValue(index)}
              aria-label={`Rimuovi ${itemLabel.toLowerCase()} ${index + 1}`}
              title="Rimuovi"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      {values.length === 0 && <p className="muted-text">Nessun passaggio.</p>}
      {error !== undefined && <span className="field-error">{error}</span>}
    </section>
  )
}
