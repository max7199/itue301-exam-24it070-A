import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import { INITIAL_PARCELS } from './data/demoData';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);

  function handleBookParcel(newParcelData) {
    const nextNumber = 1001 + parcels.length;
    const newParcel = {
      trackingId: `SP-${nextNumber}`,
      ...newParcelData,
      status: 'booked',
    };
    setParcels((prev) => [newParcel, ...prev]);
  }

  function handleCancelParcel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage onBookParcel={handleBookParcel} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage
                  parcels={parcels}
                  onCancelParcel={handleCancelParcel}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={['agent']}>
                <Suspense fallback={<p className="container">Loading agent tools…</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
