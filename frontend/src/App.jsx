import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141311',
                color: '#FAF8F5',
                borderRadius: '999px',
                fontSize: '13px',
                padding: '10px 18px',
              },
            }}
          />
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:slug" element={<ProductDetailsPage />} />
            </Routes>
          </MainLayout>
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}