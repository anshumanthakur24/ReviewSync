import { Routes, Route } from "react-router-dom"
import Navbar from "./components/navbar"
import HomePage from "./pages/home"
import RegisterPage from "./pages/register"
import LoginPage from "./pages/login"
import ProductPage from "./pages/product"
import DashboardPage from "./pages/dashboard"
import AnalysisPage from "./pages/analysis"
import ProfilePage  from "./pages/profile"

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/product" element={<ProductPage />} />
          <Route path="/profile" element={<ProfilePage />} /> {/* Properly closed */}
          <Route path="/analysis/:productId" element={<AnalysisPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
