import { useState, useEffect } from "react";
import { useAuth } from "../context/auth_context";
import { useNavigate } from "react-router-dom";

export const Historial = () => {
  const [predictions, setPredictions] = useState<any[]>([]); // guarda la lista de predicciones para luego actualizarla con el set
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const { accessToken } = useAuth(); // token de usuario

  useEffect(() => { //  ejecuta código cuando el componente se monta o cuando accessToken cambia
    // funcion asincrona que hace GET a la url
    // django devuelve la lista de predicciones del usuario
    const fetchPredictions = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/predictions/', {
          headers: {
            'Authorization': `Bearer ${accessToken}`, // token en el header - bearer
          },
        });
        const data = await response.json();
        console.log('Prediction data:', data);
        setPredictions(data); // guarda las predicciones en estado
      } catch (err) {
        console.log('Error fetching:', err);
        setError('Error al cargar el historial');
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [accessToken]); // ejecuta si el accessToken cambio

  if (loading) return <div className="p-8">Cargando historial...</div>;
  if (error) return <div className="p-8 text-red-400">{error}</div>;
  
  /* 
  zona predictions.map:
    - .map() = itera cada prediccion y crea una fila <tr>
    - key={pred.id} = identifica cada fila
    en td: fecha(parseada) - tipo de modelo (futbol/sentimientos) - resultado (con los primeros 50 caracteres)
  */
  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold text-dark mb-8">Historial de Predicciones</h1>

      {predictions.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
          <p className="text-slate-400">No hay predicciones aún</p>
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-slate-300 font-semibold">Fecha</th>
                <th className="px-6 py-4 text-left text-slate-300 font-semibold">Tipo de Modelo</th>
                <th className="px-6 py-4 text-left text-slate-300 font-semibold">Detalle de la Predicción</th>
                <th className="px-6 py-4 text-left text-slate-300 font-semibold">Tiempo (ms)</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((pred: any) => (
                <tr
                  key={pred.id}
                  onClick={() => navigate(`/predictions/${pred.id}`)}
                  className="border-t border-slate-700 hover:bg-slate-700/50 transition cursor-pointer"
                >
                  <td className="px-6 py-4 text-slate-300">
                    {new Date(pred.created_at).toLocaleDateString()} {new Date(pred.created_at).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${pred.model_type === 'futbol' ? 'bg-blue-900 text-blue-300' : 'bg-purple-900 text-purple-300'}`}>
                      {pred.model_type === 'futbol' ? '⚽ Fútbol' : '❤️ Emocional'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-sm">
                    {JSON.stringify(pred.result).substring(0, 60)}...
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    {pred.response_time_ms}ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-slate-400 text-sm mt-6">
        Total de predicciones: <span className="font-bold text-slate-300">{predictions.length}</span>
      </p>
    </div>
  );
};