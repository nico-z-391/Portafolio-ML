import { useState } from "react";
import { useAuth } from "../context/auth_context";

export const SentimientosPredict = () => {
    const [texto, setTexto] = useState('');
    const [daysIndoors, setDays_indoors] = useState(0);
    const [growingStress, setGrowing_stress] = useState(0);
    const [moodSwings, setMood_swings] = useState(0);
    const [copingStruggles, setCoping_struggles] = useState(0);
    const [workInterest, setWork_interest] = useState(0);
    const [socialWeakness, setSocial_weakness] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<any>(null);

    const { accessToken } = useAuth(); // obtiene el token del contexto para autenticarse

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const response = await fetch('http://127.0.0.1:8000/api/sentimientos/predecir/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    texto: texto,
                    days_indoors: daysIndoors,
                    growing_stress: growingStress,
                    mood_swings: moodSwings,
                    coping_struggles: copingStruggles,
                    work_interest: workInterest,
                    social_weakness: socialWeakness
                })
            });

            // devolvemos la prediccion completa
            // se guarda en result para mostrarlo
            const data = await response.json();
            setResult(data);
        } catch (error) {
            setError('Error al realizar la predicción')
        } finally {
            setLoading(false);
        }
    };

    return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-bold text-dark mb-8">Predictor de Diario Emocional</h1>

      <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-lg p-8 mb-8">
        <div className="mb-6">
          <label className="block text-slate-300 font-semibold mb-2">¿Cómo te sientes?</label>
          <textarea
            placeholder="Describe brevemente tu estado emocional..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="w-full px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 h-24"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-slate-300 font-semibold mb-2">Días en casa</label>
            <select value={daysIndoors} onChange={(e) => setDays_indoors(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">0 días</option>
              <option value="1">1 - 14 días</option>
              <option value="2">15 - 30 días</option>
              <option value="3">31 - 60 días</option>
              <option value="4">+61 días</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-2">¿Qué tanto tu Nivel de Estrés ha aumentado?</label>
            <select value={growingStress} onChange={(e) => setGrowing_stress(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">Bajo</option>
              <option value="1">Medio</option>
              <option value="2">Alto</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-2">Cambios de humor</label>
            <select value={moodSwings} onChange={(e) => setMood_swings(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">Bajo</option>
              <option value="1">Medio</option>
              <option value="2">Alto</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-2">Dificultad para lidiar con problemas</label>
            <select value={copingStruggles} onChange={(e) => setCoping_struggles(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">No</option>
              <option value="1">Sí</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-2">Nivel de Interés en trabajo o estudio</label>
            <select value={workInterest} onChange={(e) => setWork_interest(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">Bajo</option>
              <option value="1">Medio</option>
              <option value="2">Alto</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-2">¿Dificultad para Socializar?</label>
            <select value={socialWeakness} onChange={(e) => setSocial_weakness(Number(e.target.value))} className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
              <option value="0">No</option>
              <option value="1">Tal vez</option>
              <option value="2">Sí</option>
            </select>
          </div>
        </div>

        {error && <p className="text-red-400 mt-6">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Analizando...' : 'Analizar'}
        </button>
      </form>
            {result && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Análisis Emocional</h2>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm">Ciudad</p>
              <p className="text-lg font-bold text-white">{result.result.ciudad}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Temperatura Actual</p>
              <p className="text-lg font-bold text-white">{result.result.clima.temperature_max}°C</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Emoción Detectada</p>
              <p className="text-lg font-bold text-blue-400">{result.result.emocion}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Nivel de Bienestar</p>
              <p className="text-lg font-bold text-green-400">{result.result.bienestar}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Frase Motivacional</p>
              <p className="text-white italic">"{result.result.frase_motivacional}"</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};