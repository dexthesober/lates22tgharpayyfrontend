import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Visits from './pages/Visits';
import Agents from './pages/Agents';
import LeadCapture from './pages/LeadCapture';
import './index.css';

function ProtectedRoute({ children }) {
  const { agent, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-bg flex items-center justify-center text-[#5c6275] text-sm">Loading...</div>;
  // Check if already on login page to prevent redirect loop
  if (!agent && window.location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }
  return agent ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#13161d', border: '1px solid #2a2f3f', color: '#e8eaf0', fontSize: '13px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#13161d' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#13161d' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="visits" element={<Visits />} />
          <Route path="agents" element={<Agents />} />
          <Route path="capture" element={<LeadCapture />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);
