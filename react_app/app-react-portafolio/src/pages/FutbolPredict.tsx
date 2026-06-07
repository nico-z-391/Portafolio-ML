import { useState } from "react";
import { useAuth } from "../context/auth_context";

export const FutbolPredict = () => {
    const [homeTeam, setHomeTeam] = useState('');
    const [awayTeam, setAwayTeam] = useState('');
    const [tournament, setTournament] = useState('');
    const [neutral, setNeutral] = useState(false);
    const [sede, setSede] = useState('Miami');
    const [fecha, setFecha] = useState('');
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
        const response = await fetch('http://127.0.0.1:8000/api/futbol/predecir/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`, // le dice a Django "aquí va mi token" - token en el header (como cuando usamos postman o thunder client para probar la api)
            },

            body: JSON.stringify({
                home_team: homeTeam,
                away_team: awayTeam,
                tournament,
                neutral,
                sede,
                fecha,
            }),
        });

        // devolvemos la pediccion completa
        // se guarda en result para mostrarlo
        const data = await response.json();
        setResult(data);
        // si hay error
        } catch (error) {
            setError('Error al realizar la predicción')
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-8">
            <h1 className="text-4xl font-bold text-dark mb-8">Predictor de Fútbol</h1>
            <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-lg p-8 mb-8">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <input type="text" placeholder="Equipo Local" 
                    value={homeTeam} onChange={(e) => setHomeTeam(e.target.value)} 
                    className="px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500"
                    required />
                    <input type="text" placeholder="Equipo Visitante" 
                    value={awayTeam} onChange={(e) => setAwayTeam(e.target.value)} 
                    className="px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500"
                    required />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <input type="text" placeholder="Torneo" 
                    value={tournament} onChange={(e) => setTournament(e.target.value)} 
                    className="px-4 py-2 bg-slate-700 text-white placeholder-slate-400 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500"
                    required />
                    <select value={sede} onChange={(e) => setSede(e.target.value)}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500">
                        <option value="Ciudad de Mexico">Ciudad de Mexico</option>
                        <option value="Monterrey">Monterrey</option>
                        <option value="Guadalajara">Guadalajara</option>
                        <option value="Toronto">Toronto</option>
                        <option value="Vancouver">Vancouver</option>
                        <option value="Atlanta">Atlanta</option>
                        <option value="Boston">Boston</option>
                        <option value="Dallas">Dallas</option>
                        <option value="Houston">Houston</option>
                        <option value="Kansas City">Kansas City</option>
                        <option value="Los Angeles">Los Angeles</option>
                        <option value="Miami">Miami</option>
                        <option value="Nueva York">Nueva York</option>
                        <option value="Filadelfia">Filadelfia</option>
                        <option value="San Francisco">San Francisco</option>
                        <option value="Seattle">Seattle</option>
                    </select>
                </div>
                <div className="mb-4">
                    <input type="date" value={fecha} 
                    onChange={(e) => setFecha(e.target.value)} 
                    className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500"
                    required/>
                </div>
                <label className="flex items-center gap-2 mb-6 text-slate-300">
                    <input type="checkbox" checked={neutral} 
                    onChange={(e) => setNeutral(e.target.checked)}
                    className="w-4 h-4 bg-slate-700 border border-slate-600 rounded" />
                    Cancha Neutral
                </label>
                <button type="submit" disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50">
                    {loading ? 'Prediciendo...' : 'Predecir'}
                </button>
            </form>
            {error && <p className="text-red-400 mb-4">{error}</p>}
            {result && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Resultado</h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-slate-400 text-sm">Probabilidad Local</p>
              <p className="text-3xl font-bold text-blue-400">{result.result.probabilidades.home_win}%</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Probabilidad Empate</p>
              <p className="text-3xl font-bold text-yellow-400">{result.result.probabilidades.draw}%</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Probabilidad Visitante</p>
              <p className="text-3xl font-bold text-red-400">{result.result.probabilidades.away_win}%</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Goles Estimados</p>
              <p className="text-xl font-bold text-white">{result.result.goles_estimados.home} - {result.result.goles_estimados.away}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};