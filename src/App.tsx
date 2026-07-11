import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell.tsx'
import { ChooserPage } from './pages/ChooserPage.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { RecipeDetailPage } from './pages/RecipeDetailPage.tsx'
import { RecipeFormPage } from './pages/RecipeFormPage.tsx'
import { RecipesPage } from './pages/RecipesPage.tsx'
import './App.css'

const App = () => (
  <Routes>
    <Route element={<AppShell />}>
      <Route index element={<DashboardPage />} />
      <Route path="scegli/:mealType" element={<ChooserPage />} />
      <Route path="ricette" element={<RecipesPage />} />
      <Route path="ricette/nuova" element={<RecipeFormPage mode="create" />} />
      <Route path="ricette/:recipeId" element={<RecipeDetailPage />} />
      <Route
        path="ricette/:recipeId/modifica"
        element={<RecipeFormPage mode="edit" />}
      />
      <Route path="home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
)

export default App
