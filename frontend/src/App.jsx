import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import ApiKeys from './pages/ApiKeys';
import LogsExplorer from './pages/LogsExplorer';
import Playground from './pages/Playground';
import Billing from './pages/Billing';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/api-keys" element={<ApiKeys />} />
            <Route path="/logs" element={<LogsExplorer />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/billing" element={<Billing />} />
          </Route>
        </Routes>
        
        <ToastContainer 
          position="bottom-right"
          theme="dark"
          toastClassName="bg-slate-800 text-slate-100 border border-slate-700 shadow-xl"
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
