import { tr } from "./utils/language.js";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Suspense, lazy } from "react";

const Home = lazy(() => import("./pages/Home"));
const BrandsPage = lazy(() => import("./pages/BrandsPage"));
const BrandPage = lazy(() => import("./pages/BrandPage"));

function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <Router basename={import.meta.env.BASE_URL}>
          <Suspense fallback={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh',
              color: 'var(--text-primary)',
              fontSize: '1.5rem',
              background: 'var(--bg-primary)'
            }}>
              {tr("Chargement...")}
            </div>
          }>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/brands/:brandSlug" element={<BrandPage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </Router>
      </UserProvider>
    </ThemeProvider>
  );
}

export default App;
