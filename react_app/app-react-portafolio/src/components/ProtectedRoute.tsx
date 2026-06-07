import { Navigate } from "react-router-dom"; //  es un componente que redirige a otra ruta
import { useAuth } from "../context/auth_context";
import type { ProtectedRouteProps } from "../interfaces/protectedroutes";

// creamos un componente llamado ProtectedRoute y recibe children
// extrae isAuthenticated del hook useAuth() / tues si esta logeado, false si no lo esta
// si no esta autenticado redirige a login con navigate y replace no permite volver a atras en el historial
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};