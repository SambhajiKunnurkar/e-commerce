import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import MainLayout from './layouts/MainLayout';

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
              <Route
                path="*"
                element={
                  <div className="max-w-7xl mx-auto px-6 py-24 text-center">
                    <h1 className="font-editorial text-5xl font-bold mb-4">KANSO Design System Ready</h1>
                    <p className="text-sm text-[#141311]/70">Layout, Navigation, Cart Drawer, and JWT Context initialized.</p>
                  </div>
                }
              />
            </Routes>
          </MainLayout>
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}