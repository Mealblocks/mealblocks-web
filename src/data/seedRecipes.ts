import type { Recipe } from '../domain/mealblocks.ts'

export const SEED_RECIPES: readonly Recipe[] = [
  {
    id: 'seed-porridge-yogurt-frutta',
    name: 'Porridge con yogurt e frutta',
    mealTypes: ['breakfast', 'snack'],
    tags: ['dairy'],
    description: 'Fiocchi d\'avena cremosi con yogurt e frutta fresca.',
    ingredients: ['Fiocchi d\'avena', 'Latte', 'Yogurt bianco', 'Frutta fresca'],
    steps: [
      'Cuoci i fiocchi d\'avena nel latte fino a ottenere una crema.',
      'Completa con yogurt e frutta fresca.',
    ],
  },
  {
    id: 'seed-toast-ricotta-uova',
    name: 'Toast con ricotta e uova',
    mealTypes: ['breakfast', 'snack'],
    tags: ['bread', 'eggs', 'dairy'],
    description: 'Un toast saporito e proteico, pronto in pochi minuti.',
    ingredients: ['Pane integrale', 'Ricotta', 'Uova', 'Pepe'],
    steps: [
      'Tosta il pane e spalma la ricotta.',
      'Cuoci le uova e adagiale sul toast.',
    ],
  },
  {
    id: 'seed-hummus-toast',
    name: 'Toast con hummus e pomodori',
    mealTypes: ['breakfast', 'lunch', 'snack'],
    tags: ['bread', 'legumes', 'vegetables'],
    description: 'Pane croccante con hummus, pomodori e rucola.',
    ingredients: ['Pane', 'Hummus di ceci', 'Pomodori', 'Rucola'],
    steps: ['Tosta il pane.', 'Aggiungi hummus, pomodori e rucola.'],
  },
  {
    id: 'seed-pasta-ragu',
    name: 'Pasta al ragù',
    mealTypes: ['lunch', 'dinner'],
    tags: ['pasta', 'meat', 'vegetables'],
    description: 'Pasta con un ragù semplice di carne e pomodoro.',
    ingredients: ['Pasta', 'Carne macinata', 'Passata di pomodoro', 'Carota', 'Cipolla'],
    steps: [
      'Rosola carne e verdure, poi aggiungi la passata.',
      'Cuoci la pasta e condiscila con il ragù.',
    ],
  },
  {
    id: 'seed-risotto-verdure',
    name: 'Risotto alle verdure',
    mealTypes: ['lunch', 'dinner'],
    tags: ['rice', 'vegetables', 'dairy'],
    description: 'Risotto cremoso con verdure di stagione.',
    ingredients: ['Riso', 'Zucchine', 'Carote', 'Brodo vegetale', 'Parmigiano'],
    steps: [
      'Tosta il riso e portalo a cottura con il brodo.',
      'Unisci le verdure e manteca con il parmigiano.',
    ],
  },
  {
    id: 'seed-salmone-rice-bowl',
    name: 'Rice bowl al salmone',
    mealTypes: ['lunch', 'dinner'],
    tags: ['fish', 'rice', 'vegetables'],
    description: 'Riso, salmone e verdure in una ciotola completa.',
    ingredients: ['Riso', 'Salmone', 'Cetriolo', 'Carote', 'Salsa di soia'],
    steps: [
      'Cuoci il riso e il salmone.',
      'Componi la ciotola con le verdure e la salsa di soia.',
    ],
  },
  {
    id: 'seed-pollo-legumi',
    name: 'Pollo con ceci e spinaci',
    mealTypes: ['lunch', 'dinner'],
    tags: ['meat', 'legumes', 'vegetables'],
    description: 'Bocconcini di pollo con ceci e spinaci saltati.',
    ingredients: ['Petto di pollo', 'Ceci', 'Spinaci', 'Aglio'],
    steps: [
      'Rosola il pollo in padella.',
      'Aggiungi ceci e spinaci e termina la cottura.',
    ],
  },
  {
    id: 'seed-frittata-verdure',
    name: 'Frittata di verdure',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    tags: ['eggs', 'vegetables', 'dairy'],
    description: 'Frittata soffice con verdure e formaggio.',
    ingredients: ['Uova', 'Zucchine', 'Peperoni', 'Formaggio'],
    steps: [
      'Salta le verdure in padella.',
      'Versa le uova sbattute, aggiungi il formaggio e cuoci su entrambi i lati.',
    ],
  },
  {
    id: 'seed-yogurt-frutta',
    name: 'Yogurt con frutta e pane croccante',
    mealTypes: ['breakfast', 'snack'],
    tags: ['dairy', 'bread'],
    description: 'Una ciotola fresca accompagnata da pane croccante.',
    ingredients: ['Yogurt greco', 'Frutta fresca', 'Pane croccante'],
    steps: ['Versa lo yogurt in una ciotola.', 'Aggiungi la frutta e servi con il pane croccante.'],
  },
  {
    id: 'seed-merluzzo-forno',
    name: 'Merluzzo al forno con verdure',
    mealTypes: ['lunch', 'dinner'],
    tags: ['fish', 'vegetables'],
    description: 'Filetto di merluzzo leggero con verdure al forno.',
    ingredients: ['Filetti di merluzzo', 'Pomodorini', 'Zucchine', 'Limone'],
    steps: [
      'Disponi merluzzo e verdure in una teglia.',
      'Condisci con limone e cuoci in forno fino a doratura.',
    ],
  },
]

export function cloneSeedRecipes(): Recipe[] {
  return SEED_RECIPES.map((recipe) => ({
    ...recipe,
    mealTypes: [...recipe.mealTypes],
    tags: [...recipe.tags],
    ingredients: [...recipe.ingredients],
    steps: [...recipe.steps],
  }))
}

