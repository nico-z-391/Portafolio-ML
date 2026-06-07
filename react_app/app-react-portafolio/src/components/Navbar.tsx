import { useAuth } from "../context/auth_context";
import { useNavigate, Link } from "react-router-dom";

export const Navbar = () => {
  const { user, logout } = useAuth(); // obtiene user y logout del contexto
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login'); // redirige al login
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-blue-400">ML Portafolio</h2>
        
        <div className="flex gap-6 items-center">
          <Link to="/dashboard" className="text-slate-300 hover:text-white transition">Dashboard</Link>
          <Link to="/futbol" className="text-slate-300 hover:text-white transition">Fútbol</Link>
          <Link to="/sentimientos" className="text-slate-300 hover:text-white transition">Sentimientos</Link>
          <Link to="/historial" className="text-slate-300 hover:text-white transition">Historial</Link>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <span className="text-slate-300">{user.email}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};