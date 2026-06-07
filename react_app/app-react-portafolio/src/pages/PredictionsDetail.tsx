import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth_context';

export const PredictionDetail = () => {
  const { id } = useParams<{ id: string }>(); // obtiene parametros de la url, espera que se le pase un parametro string, en este caso id
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { accessToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { // Usa id en la URL para obtener esa predicción específica
    const fetchPrediction = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/predictions/${id}/`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setPrediction(data);
      } catch (err) {
        setError('Error al cargar la predicción');
      } finally {
        setLoading(false);
      }
    };

    fetchPrediction();
  }, [id, accessToken]);

  if (loading) return <div className="p-8">Cargando detalles...</div>;
  if (error) return <div className="p-8 text-red-400">{error}</div>;
  if (!prediction) return <div className="p-8">Predicción no encontrada</div>;

  const isFutbol = prediction.model_type === 'futbol'; // variable booleana que verifica el tipo del modelo predictivo

  return (
    <div className="max-w-4xl mx-auto p-8">
      <button
        onClick={() => navigate('/historial')}
        className="mb-6 text-blue-400 hover:text-blue-300 flex items-center gap-2"
      >
        ← Volver al historial
      </button>

      <h1 className="text-4xl font-bold text-white mb-8">
        {isFutbol ? '⚽ Predicción de Fútbol' : '❤️ Análisis Emocional'}
      </h1>

      <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Información General</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-slate-400 text-sm">Fecha</p>
            <p className="text-white">{new Date(prediction.created_at).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Tipo de Modelo</p>
            <p className="text-white">{isFutbol ? 'Fútbol' : 'Diario Emocional'}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Tiempo de respuesta</p>
            <p className="text-white">{prediction.response_time_ms}ms</p>
          </div>
        </div>
      </div>

      {isFutbol ? (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Resultado Fútbol</h2>
          
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-slate-400 text-sm">Equipos</p>
              <p className="text-white text-lg">{prediction.input_data.home_team} vs {prediction.input_data.away_team}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Torneo</p>
              <p className="text-white">{prediction.input_data.tournament}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Sede</p>
              <p className="text-white">{prediction.input_data.sede}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Fecha del partido</p>
              <p className="text-white">{prediction.input_data.fecha}</p>
            </div>
          </div>

          <h3 className="text-xl font-bold text-white mb-4">Probabilidades</h3>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Gana Local</p>
              <p className="text-3xl font-bold text-blue-400">{prediction.result.probabilidades.home_win}%</p>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Empate</p>
              <p className="text-3xl font-bold text-yellow-400">{prediction.result.probabilidades.draw}%</p>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm">Gana Visitante</p>
              <p className="text-3xl font-bold text-red-400">{prediction.result.probabilidades.away_win}%</p>
            </div>
          </div>

          <h3 className="text-xl font-bold text-white mb-4">Goles Estimados</h3>
          <p className="text-white text-2xl">{prediction.result.goles_estimados.home} - {prediction.result.goles_estimados.away}</p>
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Análisis Emocional</h2>
          
          <div className="mb-6">
            <p className="text-slate-400 text-sm mb-2">Texto ingresado</p>
            <p className="text-white bg-slate-700 rounded p-4">"{prediction.input_data.texto}"</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-slate-400 text-sm">Emoción Detectada</p>
              <p className="text-white text-xl font-bold">{prediction.result.emocion}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Bienestar</p>
              <p className="text-white text-xl font-bold">{prediction.result.bienestar}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Ciudad</p>
              <p className="text-white">{prediction.result.ciudad}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Temperatura</p>
              <p className="text-white">{prediction.result.clima.temperature_max}°C</p>
            </div>
          </div>

          <h3 className="text-xl font-bold text-white mb-2">Frase Motivacional</h3>
          <p className="text-white italic bg-slate-700 rounded p-4">"{prediction.result.frase_motivacional}"</p>
        </div>
      )}
    </div>
  );
};