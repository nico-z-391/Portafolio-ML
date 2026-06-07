import './App.css'
import {Routes, Route, Navigate} from 'react-router-dom'
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { FutbolPredict } from './pages/FutbolPredict';
import { SentimientosPredict } from './pages/SentimientosPredict';
import { Historial } from './pages/Historial';
import { Dashboard } from './pages/Dashboard';
import { PredictionDetail } from './pages/PredictionsDetail';

function App() {
  return(
    <>
    <Navbar/>
    <Routes>
      <Route path="/login" element={<Login />} /> // url con el cual se muestra el componente Login
      <Route path="/register" element={<Register />} /> // url con el cual se muestra el componente Register
      <Route path='/dashboard' element={
        <ProtectedRoute>
          <Dashboard/>
        </ProtectedRoute>
      } /> // url protegida y si no estas logueado ProtectedRoute te redirige a /login
      <Route path='/' element={<Navigate to="/dashboard" />} /> // url raiz, redirigue a dashboard
      <Route path='/futbol' element={
        <ProtectedRoute>
          <FutbolPredict/>
        </ProtectedRoute>
      } />
      <Route path='/sentimientos' element={
        <ProtectedRoute>
          <SentimientosPredict/>
        </ProtectedRoute>
      } />
      <Route
      path="/historial"
      element={
        <ProtectedRoute>
          <Historial />
        </ProtectedRoute>
      }/>
      <Route 
      path="/predictions/:id"
      element={
        <ProtectedRoute>
          <PredictionDetail/>
        </ProtectedRoute>
      }/>
    </Routes>
    </>
  );
};

export default App