import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/auth_context";

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false); // es true mientras se procesa el login, sirve para deshabilitar el botón y mostrar "Cargando..."

    const { login } = useAuth(); // obtiene la función login() del contexto
    const navigate = useNavigate(); // obtiene la funcion navigate() para cambiar de pagina

    const handleSubmit = async (e: any) => {
        e.preventDefault(); // evita que el formulario se envíe normalmente (recargando la página)
        setError(''); // limpia errores anteriores
        setLoading(true); // activa 'cargando' (el boton de login se deshabilita)

        try { // intenta hacer el login con los campos requeridos
            await login(email, password);
            navigate('/dashboard');
        } catch (error) { // si hay error mostramos mensaje
            setError('Email o contraseñas incorrectos');
        } finally { // siempre desactiva 'cargando'
            setLoading(false);
        }
    };

    /* explicacion de algunas cosas del formulario
    onChange() actualiza el estado con lo que se va escribiendo en los campos email y contraseña
    en cuanto al button:
        si esta cargando (loading === true): muestra "Cargando..." y dehabilita
        si no esta cargando: muestra "Login" y permite clickear
    */

    return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-lg shadow-2xl p-8 w-full max-w-md border border-slate-700">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">Login</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Cargando...' : 'Login'}
          </button>
        </form>

        <p className="text-slate-400 text-center mt-6">
          ¿No tienes cuenta? <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
};