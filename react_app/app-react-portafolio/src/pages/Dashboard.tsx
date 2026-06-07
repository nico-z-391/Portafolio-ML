import { useState, useEffect } from "react";
import { useAuth } from "../context/auth_context";
import { Link } from "react-router-dom";

export const Dashboard = () => {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { accessToken } = useAuth();

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/predictions/', {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();
        setPredictions(data);
      } catch (err) {
        console.error('Error');
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [accessToken]);

  if (loading) return <div>Cargando...</div>;

  // ← AGREGAR CONTADORES
  const futbolCount = predictions.filter(p => p.model_type === 'futbol').length;
  const emocionalCount = predictions.filter(p => p.model_type === 'sentimientos').length;

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-4xl font-bold text-dark mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 gap-6 mb-12">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-slate-400 text-sm font-semibold mb-2">Predicciones Fútbol</h3>
          <p className="text-4xl font-bold text-blue-400">{futbolCount}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-slate-400 text-sm font-semibold mb-2">Predicciones Diario Emocional</h3>
          <p className="text-4xl font-bold text-blue-400">{emocionalCount}</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-white mb-4">Últimas Predicciones</h2>
      {predictions.length === 0 ? (
        <p className="text-slate-400">No hay predicciones aún. <Link to="/futbol" className="text-blue-400 hover:text-blue-300">Haz una</Link></p>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-slate-300">Fecha</th>
                <th className="px-6 py-3 text-left text-slate-300">Tipo</th>
                <th className="px-6 py-3 text-left text-slate-300">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {predictions.slice(0, 5).map((pred: any) => (
                <tr key={pred.id} className="border-t border-slate-700 hover:bg-slate-700">
                  <td className="px-6 py-3 text-slate-300">{new Date(pred.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-3 text-slate-300">{pred.model_type}</td>
                  <td className="px-6 py-3 text-slate-400 text-sm">{JSON.stringify(pred.result).substring(0, 50)}...</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Link to="/historial" className="inline-block mt-6 text-blue-400 hover:text-blue-300">Ver todo el historial →</Link>
    </div>
  );
};